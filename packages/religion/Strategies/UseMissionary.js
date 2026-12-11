"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UseMissionary = void 0;
const ActiveUnit_1 = __importDefault(require("@civ-clone/base-player-action-active-unit/ActiveUnit"));
const Missionary_1 = __importDefault(require("../Missionary"));
const Move_1 = __importDefault(require("@civ-clone/base-unit-action-move/Move"));
const Path_1 = __importDefault(require("@civ-clone/core-world-path/Path"));
const SpreadReligion_1 = __importDefault(require("@civ-clone/core-religion/SpreadReligion"));
const Strategy_1 = __importDefault(require("@civ-clone/core-strategy/Strategy"));
const targets_1 = require("../lib/targets");
// How many of the nearest cities a Missionary looks for a path to.
const PATHS_TRIED = 3;
// How many turns a Missionary leaves a city alone after a move towards it couldn't be made: the path finder may allow
//  what the rules don't, such as a square another player's unit holds, and the same path would be found again.
const BLOCKED_TURNS = 5;
// The most steps it takes in a turn: on railroads a move may cost nothing, and a turn must still end.
const STEPS_A_TURN = 30;
// A spread from where it stands, to its own tile's city or one beside it, that doesn't follow its religion yet: a
//  person may spread to the last few citizens of a city that does, but a computer player's spreads are better spent
//  winning cities over.
const spreadFor = (unit, state) => {
    var _a;
    return (_a = [unit.tile(), ...unit.tile().getNeighbours()]
        .flatMap((tile) => unit.actions(tile))
        .find((action) => action instanceof SpreadReligion_1.default &&
        state.majority(action.city()) !==
            state.founded().byFounder(unit.player()))) !== null && _a !== void 0 ? _a : null;
};
/**
 * A computer player's Missionary spreads their religion where it stands, if it can, and otherwise sets off for the
 *  nearest city on its own land that doesn't follow it, to stand beside it or in it. With nowhere to go it is left to
 *  the set's strategies.
 *
 * It keeps to the city it chose, and the path it found, until it gets there, the city follows its religion or is gone,
 *  or the path is blocked: choosing again at each square could turn it back and forth between two cities whose paths
 *  bend round a bay. Each step, and each spread, is found once for each square it stands on in a turn, as asking
 *  whether this handles a unit, then acting on it, would find it twice. A move that doesn't happen isn't counted as
 *  done, and the city it was going to is left alone for a few turns, as the same path would be found again.
 */
class UseMissionary extends Strategy_1.default {
    constructor(ruleRegistry, cities, landMasses, pathFinders, turn, state) {
        super(ruleRegistry);
        // The cities each Missionary leaves alone, with the turn it may try them again from.
        this._blocked = new WeakMap();
        this._routes = new WeakMap();
        // The spread found where the unit stands, with the moves it had: `handles` finds it, and `attempt` uses it.
        this._spreads = new WeakMap();
        this._steps = new WeakMap();
        this._cities = cities;
        this._landMasses = landMasses;
        this._pathFinders = pathFinders;
        this._state = state;
        this._turn = turn;
    }
    handles(action) {
        if (!(action instanceof ActiveUnit_1.default && action.value() instanceof Missionary_1.default)) {
            return false;
        }
        const unit = action.value();
        return this.spread(unit) !== null || this.step(unit) !== null;
    }
    // A spread from where it stands, found once for each square and the moves it has there.
    spread(unit) {
        const turn = this._turn.value(), moves = unit.moves().value(), known = this._spreads.get(unit);
        if (known !== undefined &&
            known.turn === turn &&
            known.tile === unit.tile() &&
            known.moves === moves &&
            // Not to a city gone, or won over by another spread, since it was found.
            (known.spread === null ||
                (!known.spread.city().destroyed() &&
                    this._state.majority(known.spread.city()) !==
                        this._state.founded().byFounder(unit.player())))) {
            return known.spread;
        }
        const spread = spreadFor(unit, this._state);
        this._spreads.set(unit, { moves, spread, tile: unit.tile(), turn });
        return spread;
    }
    attempt(action) {
        var _a, _b;
        const unit = action.value(), spread = this.spread(unit);
        if (spread !== null) {
            const moves = unit.moves().value();
            this._routes.delete(unit);
            unit.action(spread);
            // A spread is the unit's turn, or its last: one that left it its moves didn't happen, and isn't tried again on
            //  this square this turn.
            if (!unit.destroyed() && unit.moves().value() >= moves) {
                const known = this._spreads.get(unit);
                if (known !== undefined) {
                    known.spread = null;
                }
                return false;
            }
            return true;
        }
        const step = this.step(unit);
        if (step === null) {
            return false;
        }
        const known = this._steps.get(unit), from = unit.tile(), moves = unit.moves().value();
        const going = (_b = (_a = this._routes.get(unit)) === null || _a === void 0 ? void 0 : _a.city) !== null && _b !== void 0 ? _b : null;
        unit.action(step);
        // A move that took it nowhere and cost nothing didn't happen: its route is dropped, and it's left to the set's
        //  strategies this turn on this square, rather than being asked to make the same move again.
        if (!unit.destroyed() &&
            unit.tile() === from &&
            unit.moves().value() >= moves) {
            this._routes.delete(unit);
            if (going !== null) {
                this.blocked(unit).set(going, this._turn.value() + BLOCKED_TURNS);
            }
            if (known !== undefined) {
                known.move = null;
            }
            return false;
        }
        if (known !== undefined) {
            known.taken++;
        }
        return true;
    }
    // The cities `unit` leaves alone for now, forgetting those it may try again.
    blocked(unit) {
        var _a;
        const blocked = (_a = this._blocked.get(unit)) !== null && _a !== void 0 ? _a : new Map(), turn = this._turn.value();
        blocked.forEach((until, city) => {
            if (until <= turn) {
                blocked.delete(city);
            }
        });
        this._blocked.set(unit, blocked);
        return blocked;
    }
    // The move towards the city it is going to, or null.
    step(unit) {
        const turn = this._turn.value(), known = this._steps.get(unit), taken = (known === null || known === void 0 ? void 0 : known.turn) === turn ? known.taken : 0;
        if ((known === null || known === void 0 ? void 0 : known.turn) === turn && known.tile === unit.tile()) {
            return known.move;
        }
        const move = taken >= STEPS_A_TURN ? null : this.findStep(unit);
        this._steps.set(unit, { move, tile: unit.tile(), turn, taken });
        return move;
    }
    findStep(unit) {
        var _a;
        const religion = this._state.founded().byFounder(unit.player());
        if (religion === null) {
            this._routes.delete(unit);
            return null;
        }
        const route = this._routes.get(unit), blocked = this.blocked(unit);
        let tried = null;
        if (route !== undefined &&
            !blocked.has(route.city) &&
            !route.city.destroyed() &&
            this._state.majority(route.city) !== religion) {
            const move = (_a = this.along(unit, route.path)) !== null && _a !== void 0 ? _a : this.towards(unit, route.city);
            if (move !== null) {
                return move;
            }
            // Its city has no path now: not searched again below.
            tried = route.city;
        }
        this._routes.delete(unit);
        const targets = (0, targets_1.missionaryTargets)(unit.tile(), religion, this._cities, this._landMasses, this._state)
            .filter((city) => city !== tried && !blocked.has(city))
            .slice(0, PATHS_TRIED);
        for (const city of targets) {
            const move = this.towards(unit, city);
            if (move !== null) {
                return move;
            }
        }
        return null;
    }
    // The next step on a path already found, from where the unit stands on it.
    along(unit, path) {
        const here = path.indexOf(unit.tile());
        if (here === -1 || here === path.length - 1) {
            return null;
        }
        return this.moveTo(unit, path[here + 1]);
    }
    // Finds a path to the city, keeps it, and gives the first step on it.
    towards(unit, city) {
        const path = Path_1.default.for(unit, unit.tile(), city.tile(), this._pathFinders);
        if (!path) {
            return null;
        }
        const tiles = [
            unit.tile(),
            ...path.entries().filter((tile) => tile !== unit.tile()),
        ];
        this._routes.set(unit, { city, path: tiles });
        return this.along(unit, tiles);
    }
    moveTo(unit, tile) {
        var _a;
        if (!tile.isNeighbourOf(unit.tile())) {
            return null;
        }
        return ((_a = unit.actions(tile).find((action) => action.constructor === Move_1.default)) !== null && _a !== void 0 ? _a : null);
    }
}
exports.UseMissionary = UseMissionary;
exports.default = UseMissionary;
//# sourceMappingURL=UseMissionary.js.map