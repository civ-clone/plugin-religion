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
// How far a Missionary looks for a city.
const SEARCH_DISTANCE = 30;
// A spread from where it stands, to its own tile's city or one beside it.
const spreadFor = (unit) => {
    var _a;
    return (_a = [unit.tile(), ...unit.tile().getNeighbours()]
        .flatMap((tile) => unit.actions(tile))
        .find((action) => action instanceof SpreadReligion_1.default)) !== null && _a !== void 0 ? _a : null;
};
/**
 * A computer player's Missionary spreads their religion where it stands, if it can, and otherwise sets off for the
 *  nearest city that doesn't follow it, a step at a time, to stand beside it or in it. With nowhere to go it is left to
 *  the set's strategies.
 */
class UseMissionary extends Strategy_1.default {
    constructor(ruleRegistry, cities, pathFinders, state) {
        super(ruleRegistry);
        this._cities = cities;
        this._pathFinders = pathFinders;
        this._state = state;
    }
    handles(action) {
        return (action instanceof ActiveUnit_1.default &&
            action.value() instanceof Missionary_1.default &&
            (spreadFor(action.value()) !== null || this.step(action.value()) !== null));
    }
    attempt(action) {
        const unit = action.value(), spread = spreadFor(unit);
        if (spread !== null) {
            unit.action(spread);
            return true;
        }
        const step = this.step(unit);
        if (step === null) {
            return false;
        }
        unit.action(step);
        return true;
    }
    // The move towards the nearest city it could spread its religion to, or null.
    step(unit) {
        const religion = this._state.founded().byFounder(unit.player());
        if (religion === null) {
            return null;
        }
        const targets = this._cities
            .entries()
            .filter((city) => !city.destroyed() &&
            this._state.majority(city) !== religion &&
            city.tile().distanceFrom(unit.tile()) <= SEARCH_DISTANCE)
            .sort((a, b) => a.tile().distanceFrom(unit.tile()) -
            b.tile().distanceFrom(unit.tile()))
            // A path is costly to find: the nearest few are enough.
            .slice(0, 3);
        for (const city of targets) {
            const path = Path_1.default.for(unit, unit.tile(), city.tile(), this._pathFinders);
            if (!path) {
                continue;
            }
            const next = path
                .entries()
                .find((tile) => tile !== unit.tile() && tile.isNeighbourOf(unit.tile()));
            const move = next === undefined
                ? undefined
                : unit
                    .actions(next)
                    .find((action) => action.constructor === Move_1.default);
            if (move !== undefined) {
                return move;
            }
        }
        return null;
    }
}
exports.UseMissionary = UseMissionary;
exports.default = UseMissionary;
//# sourceMappingURL=UseMissionary.js.map