"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Errand = void 0;
const ActiveUnit_1 = __importDefault(require("@civ-clone/base-player-action-active-unit/ActiveUnit"));
const Move_1 = __importDefault(require("@civ-clone/base-unit-action-move/Move"));
const Path_1 = __importDefault(require("@civ-clone/core-world-path/Path"));
const Strategy_1 = __importDefault(require("@civ-clone/core-strategy/Strategy"));
// The most steps it takes in a turn: on railroads a move may cost nothing, and a turn must still end.
const STEPS_A_TURN = 30;
// How many places a path is looked for to, nearest first, before giving up for where it stands.
const PATHS_TRIED = 4;
// How many turns it leaves a place alone after finding no path to it, or after a move towards it couldn't be made: the
//  path finder may allow what the rules don't, such as a square another player's unit holds.
const BLOCKED_TURNS = 5;
/**
 * A computer player's unit with something to do in or beside a city: it does it there (`act`), or walks to the first
 *  place it has a path to (`places`), or stays where it is (`stays`), and is otherwise left to the other strategies.
 *  What it does is found once for each square it stands on with the moves it has there.
 *
 * It keeps to the place it chose, and the path it found, until it's there, the place is no longer one it would go to, or
 *  one of a better kind is: choosing again at each square could turn it back and forth between two places whose paths
 *  bend round a bay (as `UseMissionary` has it).
 */
class Errand extends Strategy_1.default {
    constructor(ruleRegistry, pathFinders, turn) {
        super(ruleRegistry);
        // The places each unit leaves alone, with the turn it may try them again from.
        this._blocked = new WeakMap();
        this._plans = new WeakMap();
        // Where each unit is going, and the path it found there.
        this._routes = new WeakMap();
        this._pathFinders = pathFinders;
        this._turn = turn;
    }
    /** Whether `unit`, with nothing to do and nowhere to go, stays where it is. */
    stays(unit) {
        return false;
    }
    handles(action) {
        if (!(action instanceof ActiveUnit_1.default)) {
            return false;
        }
        const unit = action.value();
        if (!this.runs(unit)) {
            return false;
        }
        const plan = this.plan(unit);
        return plan.act !== null || plan.move !== null || plan.stay;
    }
    attempt(action) {
        var _a;
        const unit = action.value(), plan = this.plan(unit), todo = (_a = plan.act) !== null && _a !== void 0 ? _a : plan.move;
        if (todo !== null) {
            const from = unit.tile(), moves = unit.moves().value();
            unit.action(todo);
            if (unit.destroyed() ||
                unit.tile() !== from ||
                unit.moves().value() < moves) {
                plan.taken++;
                return true;
            }
            // It took it nowhere and cost nothing, so it didn't happen: it isn't tried again here this turn, nor its way there
            //  for a few.
            if (todo === plan.move) {
                const route = this._routes.get(unit);
                if (route !== undefined) {
                    this.block(unit, route.place);
                }
            }
            plan.act = plan.move = null;
        }
        if (!plan.stay) {
            return false;
        }
        // No orders, as a unit is given to pass its turn.
        unit.moves().set(0);
        return true;
    }
    plan(unit) {
        const turn = this._turn.value(), tile = unit.tile(), moves = unit.moves().value(), known = this._plans.get(unit), taken = (known === null || known === void 0 ? void 0 : known.turn) === turn ? known.taken : 0;
        if (known !== undefined &&
            known.turn === turn &&
            known.tile === tile &&
            known.moves === moves) {
            return known;
        }
        const act = this.act(unit), plan = {
            act,
            move: act === null && taken < STEPS_A_TURN
                ? this.move(unit, this.places(unit))
                : null,
            moves,
            stay: this.stays(unit),
            taken,
            tile,
            turn,
        };
        this._plans.set(unit, plan);
        return plan;
    }
    move(unit, kinds) {
        const route = this._routes.get(unit), blocked = this.blocked(unit);
        let tried = 0;
        for (const places of kinds) {
            if (route !== undefined &&
                route.place !== unit.tile() &&
                places.includes(route.place) &&
                !blocked.has(route.place)) {
                const move = this.along(unit, route.path);
                if (move !== null) {
                    return move;
                }
            }
            for (const place of places) {
                // The best place left is where it is.
                if (place === unit.tile()) {
                    this._routes.delete(unit);
                    return null;
                }
                if (blocked.has(place)) {
                    continue;
                }
                if (tried++ >= PATHS_TRIED) {
                    return null;
                }
                const move = this.towards(unit, place);
                if (move !== null) {
                    return move;
                }
                this.block(unit, place);
            }
        }
        return null;
    }
    // Finds a path to `place`, keeps it, and gives the first step on it.
    towards(unit, place) {
        const found = Path_1.default.for(unit, unit.tile(), place, this._pathFinders);
        if (!found) {
            return null;
        }
        const path = [
            unit.tile(),
            ...found.entries().filter((tile) => tile !== unit.tile()),
        ];
        this._routes.set(unit, { path, place });
        return this.along(unit, path);
    }
    // The next step on a path already found, from where `unit` stands on it.
    along(unit, path) {
        var _a;
        const here = path.indexOf(unit.tile()), next = path[here + 1];
        if (here === -1 || next === undefined || !next.isNeighbourOf(unit.tile())) {
            return null;
        }
        return ((_a = unit.actions(next).find((action) => action.constructor === Move_1.default)) !== null && _a !== void 0 ? _a : null);
    }
    block(unit, place) {
        this._routes.delete(unit);
        this.blocked(unit).set(place, this._turn.value() + BLOCKED_TURNS);
    }
    // The places `unit` leaves alone for now, forgetting those it may try again.
    blocked(unit) {
        var _a;
        const blocked = (_a = this._blocked.get(unit)) !== null && _a !== void 0 ? _a : new Map(), turn = this._turn.value();
        blocked.forEach((until, place) => {
            if (until <= turn) {
                blocked.delete(place);
            }
        });
        this._blocked.set(unit, blocked);
        return blocked;
    }
}
exports.Errand = Errand;
exports.default = Errand;
//# sourceMappingURL=Errand.js.map