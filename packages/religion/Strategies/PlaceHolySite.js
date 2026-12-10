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
const SpreadReligion_1 = __importDefault(require("@civ-clone/core-religion/SpreadReligion"));
const Strategy_1 = __importDefault(require("@civ-clone/core-strategy/Strategy"));
const targets_1 = require("../lib/targets");
// How many of the nearest squares it looks for a path to.
const PATHS_TRIED = 3;
// The most steps it takes in a turn: on railroads a move may cost nothing, and a turn must still end.
const STEPS_A_TURN = 30;
/**
 * A computer player's Great Prophet with no city on its land left to spread its religion to builds a Holy Site: where
 *  it stands, if it may, or else on the nearest square one of its player's cities can work that it can walk to. While
 *  it has a city to spread to, `UseMissionary` has it spread, as a Great Prophet's first use is its religion.
 *
 * What it does is found once for each square it stands on with the moves it has there, as asking whether this handles
 *  a unit, then acting on it, would find it twice. A move that doesn't happen leaves it to the set's strategies for
 *  the rest of the turn there.
 */
class PlaceHolySite extends Strategy_1.default {
    constructor(ruleRegistry, cities, landMasses, pathFinders, turn, state, allowed) {
        super(ruleRegistry);
        this._plans = new WeakMap();
        this._allowed = allowed;
        this._cities = cities;
        this._landMasses = landMasses;
        this._pathFinders = pathFinders;
        this._state = state;
        this._turn = turn;
    }
    handles(action) {
        if (!(action instanceof ActiveUnit_1.default && action.value() instanceof GreatProphet_1.default)) {
            return false;
        }
        const plan = this.plan(action.value());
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
        // A move that took it nowhere and cost nothing didn't happen: it's left to the set's strategies here.
        if (!unit.destroyed() &&
            unit.tile() === from &&
            unit.moves().value() >= moves) {
            plan.move = null;
            return false;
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
            move: null,
            moves,
            taken,
            tile: unit.tile(),
            turn,
        };
        if (!this.hasTargets(unit)) {
            plan.build =
                (_a = unit
                    .actions(unit.tile())
                    .find((action) => action instanceof BuildHolySite_1.default)) !== null && _a !== void 0 ? _a : null;
            if (plan.build === null && taken < STEPS_A_TURN) {
                plan.move = this.step(unit);
            }
        }
        this._plans.set(unit, plan);
        return plan;
    }
    // Whether it could spread its religion where it stands, or has a city on its land to walk to and spread it in.
    hasTargets(unit) {
        const religion = this._state.founded().byFounder(unit.player());
        if (religion === null) {
            return false;
        }
        return ([unit.tile(), ...unit.tile().getNeighbours()].some((tile) => unit.actions(tile).some((action) => action instanceof SpreadReligion_1.default)) ||
            (0, targets_1.missionaryTargets)(unit.tile(), religion, this._cities, this._landMasses, this._state).length > 0);
    }
    // The first step towards the nearest square on its land its player may have a Holy Site on, or null.
    step(unit) {
        const land = this._landMasses.getByTile(unit.tile());
        if (land === null) {
            return null;
        }
        const player = unit.player(), sites = [
            ...new Set(this._state.cities(player).flatMap((city) => city.tiles().entries())),
        ]
            .filter((tile) => this._landMasses.getByTile(tile) === land &&
            this._allowed(player, tile))
            .sort((a, b) => a.distanceFrom(unit.tile()) - b.distanceFrom(unit.tile()))
            .slice(0, PATHS_TRIED);
        for (const site of sites) {
            const move = this.towards(unit, site);
            if (move !== null) {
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