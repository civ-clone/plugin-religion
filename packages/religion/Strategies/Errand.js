"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Errand = void 0;
const ActiveUnit_1 = __importDefault(require("@civ-clone/base-player-action-active-unit/ActiveUnit"));
const Strategy_1 = __importDefault(require("@civ-clone/core-strategy/Strategy"));
const stepTowards_1 = __importDefault(require("../lib/stepTowards"));
// The most steps it takes in a turn: on railroads a move may cost nothing, and a turn must still end.
const STEPS_A_TURN = 30;
// How many places a path is looked for to, nearest first, before giving up for where it stands.
const PATHS_TRIED = 4;
/**
 * A computer player's unit with something to do in or beside a city: it does it there (`act`), or walks to the nearest
 *  place it has a path to (`places`), or stays where it is (`stays`), and is otherwise left to the other strategies.
 *  What it does is found once for each square it stands on with the moves it has there.
 */
class Errand extends Strategy_1.default {
    constructor(ruleRegistry, pathFinders, turn) {
        super(ruleRegistry);
        this._plans = new WeakMap();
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
            // It took it nowhere and cost nothing, so it didn't happen: it isn't tried again here this turn.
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
    move(unit, places) {
        for (const place of places.slice(0, PATHS_TRIED)) {
            // The best place left is where it is.
            if (place === unit.tile()) {
                return null;
            }
            const move = (0, stepTowards_1.default)(unit, place, this._pathFinders);
            if (move !== null) {
                return move;
            }
        }
        return null;
    }
}
exports.Errand = Errand;
exports.default = Errand;
//# sourceMappingURL=Errand.js.map