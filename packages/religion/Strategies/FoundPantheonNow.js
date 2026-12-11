"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FoundPantheonNow = void 0;
const BeforeTurn_1 = __importDefault(require("@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn"));
const Strategy_1 = __importDefault(require("@civ-clone/core-strategy/Strategy"));
/**
 * A computer player founds a pantheon as soon as they can, on the belief it wants most of those left to it
 *  (`ReligionState#chooseBeliefs`), the first offered of two it wants as much. As founding a religion is, a pantheon is a standing offer, which this looks for before each turn, in
 *  the religion's own state.
 */
class FoundPantheonNow extends Strategy_1.default {
    constructor(ruleRegistry, state) {
        super(ruleRegistry);
        this._state = state;
    }
    handles(action) {
        return (action instanceof BeforeTurn_1.default &&
            this._state.pantheonBeliefsFor(action.player()) !== null);
    }
    attempt(action) {
        var _a;
        if (!(action instanceof BeforeTurn_1.default)) {
            return false;
        }
        const [belief] = this._state.chooseBeliefs([null], (_a = this._state.pantheonBeliefsFor(action.player())) !== null && _a !== void 0 ? _a : [], action.player());
        return (belief !== undefined &&
            this._state.foundPantheon(action.player(), belief) !== null);
    }
}
exports.FoundPantheonNow = FoundPantheonNow;
exports.default = FoundPantheonNow;
//# sourceMappingURL=FoundPantheonNow.js.map