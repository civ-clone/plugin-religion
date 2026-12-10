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
// A spread from where it stands, to its own tile's city or one beside it.
const spreadFor = (unit) => {
    var _a;
    return (_a = [unit.tile(), ...unit.tile().getNeighbours()]
        .flatMap((tile) => unit.actions(tile))
        .find((action) => action instanceof SpreadReligion_1.default)) !== null && _a !== void 0 ? _a : null;
};
/**
 * A computer player's Missionary spreads their religion where it stands, if it can, and otherwise sets off for the
 *  nearest city on its own land that doesn't follow it, a step at a time, to stand beside it or in it. With nowhere to
 *  go it is left to the set's strategies.
 *
 * The step is found once for each square it stands on in a turn: asking whether this handles a unit, then acting on it,
 *  would find it twice.
 */
class UseMissionary extends Strategy_1.default {
    constructor(ruleRegistry, cities, landMasses, pathFinders, turn, state) {
        super(ruleRegistry);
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
        return spreadFor(unit) !== null || this.step(unit) !== null;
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
        const turn = this._turn.value(), known = this._steps.get(unit);
        if (known !== undefined &&
            known.tile === unit.tile() &&
            known.turn === turn) {
            return known.move;
        }
        const move = this.findStep(unit);
        this._steps.set(unit, { move, tile: unit.tile(), turn });
        return move;
    }
    findStep(unit) {
        const religion = this._state.founded().byFounder(unit.player());
        if (religion === null) {
            return null;
        }
        const targets = (0, targets_1.missionaryTargets)(unit.tile(), religion, this._cities, this._landMasses, this._state).slice(0, PATHS_TRIED);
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