"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FoundReligionNow = void 0;
const BeforeTurn_1 = __importDefault(require("@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn"));
const Strategy_1 = __importDefault(require("@civ-clone/core-strategy/Strategy"));
/**
 * A computer player founds a religion as soon as they can: the first of those left, in the order the game has them, so a
 *  game plays out the same each time, with the beliefs it wants most of those left. Founding is a standing offer, which a
 *  computer player isn't asked about, so this looks for it before each turn: in the religion's own state, not among the
 *  player's actions, which would make every one of them to find it.
 */
class FoundReligionNow extends Strategy_1.default {
    constructor(ruleRegistry, state) {
        super(ruleRegistry);
        this._state = state;
    }
    handles(action) {
        return (action instanceof BeforeTurn_1.default &&
            this._state.offerFor(action.player()) !== null);
    }
    attempt(action) {
        if (!(action instanceof BeforeTurn_1.default)) {
            return false;
        }
        const religion = this._state.offerFor(action.player()), beliefs = this._state.foundingChoice(action.player());
        return (religion !== null &&
            this._state.found(action.player(), religion, beliefs) !== null);
    }
}
exports.FoundReligionNow = FoundReligionNow;
exports.default = FoundReligionNow;
//# sourceMappingURL=FoundReligionNow.js.map