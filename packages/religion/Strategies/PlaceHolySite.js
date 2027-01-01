"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlaceHolySite = void 0;
const ActiveUnit_1 = __importDefault(require("@civ-clone/base-player-action-active-unit/ActiveUnit"));
const BuildHolySite_1 = __importDefault(require("../BuildHolySite"));
const GreatProphet_1 = __importDefault(require("../GreatProphet"));
const Move_1 = __importDefault(require("@civ-clone/base-unit-action-move/Move"));
const Path_1 = __importDefault(require("@civ-clone/core-world-path/Path"));
const Strategy_1 = __importDefault(require("@civ-clone/core-strategy/Strategy"));
// How many squares it looks for a path to, best first.
const PATHS_TRIED = 3;
// The most steps it takes in a turn: on railroads a move may cost nothing, and a turn must still end.
const STEPS_A_TURN = 30;
/**
 * A computer player's Great Prophet that the Missionary's strategy has nothing for builds a Holy Site: where it stands,
 *  if it may, or else on a tile it can walk to. Of those, it prefers one a city of its player's already works, where the
 *  faith comes at once, then one with no Mine or Irrigation to lose, and then the nearest. While it has cities enough to
 *  spread its religion to, and a way there, `UseMissionary` has it spread, as a Great Prophet's first use is its
 *  religion; whether it has is asked of that strategy itself (`spreads`), so a prophet whose only cities are out of
 *  reach, or blocked for now, builds rather than idles. One that has spread can't build, so this has nothing for it.
 *
 * What it does is found once for each square it stands on with the moves it has there, as asking whether this handles
 *  a unit, then acting on it, would find it twice. A move that doesn't happen has it build where it stands, or leaves it
 *  to the set's strategies for the rest of the turn there. It keeps to the tile it set out for while it may still have
 *  one there and get there: the nearest of several changes as it walks, and it could go back and forth between them.
 */
class PlaceHolySite extends Strategy_1.default {
    constructor(ruleRegistry, landMasses, pathFinders, turn, workedTiles, state, allowed, spreads, losesNothing) {
        super(ruleRegistry);
        this._plans = new WeakMap();
        this._setOutFor = new WeakMap();
        this._allowed = allowed;
        this._landMasses = landMasses;
        this._losesNothing = losesNothing;
        this._pathFinders = pathFinders;
        this._spreads = spreads;
        this._state = state;
        this._turn = turn;
        this._workedTiles = workedTiles;
    }
    handles(action) {
        if (!(action instanceof ActiveUnit_1.default && action.value() instanceof GreatProphet_1.default)) {
            return false;
        }
        const unit = action.value();
        return !this._spreads(unit) && this.couldBuild(unit);
    }
    /** Whether `unit` has a square to build on, here or a step towards one, whatever else it could do. */
    couldBuild(unit) {
        const plan = this.plan(unit);
        return plan.build !== null || plan.move !== null;
    }
    attempt(action) {
        const unit = action.value(), plan = this.plan(unit);
        if (plan.build !== null) {
            unit.action(plan.build);
            return true;
        }
        if (plan.move === null) {
            return false;
        }
        const from = unit.tile(), moves = unit.moves().value();
        unit.action(plan.move);
        // A move that took it nowhere and cost nothing didn't happen: it builds here if it may, and is otherwise left to the
        //  set's strategies here.
        if (!unit.destroyed() &&
            unit.tile() === from &&
            unit.moves().value() >= moves) {
            plan.move = null;
            plan.build = plan.here;
            if (plan.build === null) {
                return false;
            }
            unit.action(plan.build);
            return true;
        }
        plan.taken++;
        return true;
    }
    // What it does where it stands, found once for each square and the moves it has there.
    plan(unit) {
        var _a;
        const turn = this._turn.value(), moves = unit.moves().value(), known = this._plans.get(unit), taken = (known === null || known === void 0 ? void 0 : known.turn) === turn ? known.taken : 0;
        if (known !== undefined &&
            known.turn === turn &&
            known.tile === unit.tile() &&
            known.moves === moves) {
            return known;
        }
        const plan = {
            build: null,
            here: null,
            move: null,
            moves,
            taken,
            tile: unit.tile(),
            turn,
        };
        this._plans.set(unit, plan);
        // One that has spread can't build.
        if (this._state.unspent(unit)) {
            const here = (_a = unit
                .actions(unit.tile())
                .find((action) => action instanceof BuildHolySite_1.default)) !== null && _a !== void 0 ? _a : null;
            plan.here = here;
            // Allowed here, it walks only to a tile that is better than this one.
            if (taken < STEPS_A_TURN) {
                plan.move = this.step(unit, here === null ? -1 : this.worth(unit, unit.tile()));
            }
            // Nowhere better that it can get to: build here.
            if (plan.move === null) {
                plan.build = here;
            }
        }
        return plan;
    }
    // Whether one of the unit's player's cities works `tile`.
    worked(unit, tile) {
        var _a;
        return ((_a = this._workedTiles.getByTile(tile)) === null || _a === void 0 ? void 0 : _a.city().player()) === unit.player();
    }
    // How good a tile is for one: best where a city works it, and then where there's no Mine or Irrigation to lose.
    worth(unit, tile) {
        return ((this.worked(unit, tile) ? 2 : 0) + (this._losesNothing(tile) ? 1 : 0));
    }
    // The tiles on its land its player may have a Holy Site on, but where it stands: the best first (`worth`), each
    //  nearest first.
    sites(unit) {
        const land = this._landMasses.getByTile(unit.tile());
        if (land === null) {
            return [];
        }
        const player = unit.player();
        return [
            ...new Set(this._state.cities(player).flatMap((city) => city.tiles().entries())),
        ]
            .filter((tile) => tile !== unit.tile() &&
            this._landMasses.getByTile(tile) === land &&
            this._allowed(player, tile))
            .map((tile) => [
            tile,
            this.worth(unit, tile),
            tile.distanceFrom(unit.tile()),
        ])
            .sort(([, aWorth, a], [, bWorth, b]) => bWorth - aWorth || a - b)
            .map(([tile]) => tile);
    }
    // The first step towards the best tile it can reach that is worth more than `least`, or null.
    step(unit, least) {
        const sites = this.sites(unit).filter((site) => this.worth(unit, site) > least), setOutFor = this._setOutFor.get(unit);
        for (const site of [
            ...sites.filter((site) => site === setOutFor),
            ...sites.filter((site) => site !== setOutFor).slice(0, PATHS_TRIED),
        ]) {
            const move = this.towards(unit, site);
            if (move !== null) {
                this._setOutFor.set(unit, site);
                return move;
            }
        }
        return null;
    }
    // The first step on a path to `site`.
    towards(unit, site) {
        var _a;
        const path = Path_1.default.for(unit, unit.tile(), site, this._pathFinders);
        if (!path) {
            return null;
        }
        const [next] = path.entries().filter((tile) => tile !== unit.tile());
        if (next === undefined || !next.isNeighbourOf(unit.tile())) {
            return null;
        }
        return ((_a = unit.actions(next).find((action) => action.constructor === Move_1.default)) !== null && _a !== void 0 ? _a : null);
    }
}
exports.PlaceHolySite = PlaceHolySite;
exports.default = PlaceHolySite;
//# sourceMappingURL=PlaceHolySite.js.map