"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FoundReligionNow = void 0;
const BeforeTurn_1 = __importDefault(require("@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn"));
const FoundReligion_1 = __importDefault(require("@civ-clone/core-religion/FoundReligion"));
const Strategy_1 = __importDefault(require("@civ-clone/core-strategy/Strategy"));
const offerFor = (action) => {
    var _a;
    return (_a = action
        .player()
        .actions()
        .find((candidate) => candidate instanceof FoundReligion_1.default)) !== null && _a !== void 0 ? _a : null;
};
/**
 * A computer player founds a religion as soon as they can. Founding is a standing offer, which a computer player isn't
 *  asked about, so this looks for it before each turn.
 */
class FoundReligionNow extends Strategy_1.default {
    handles(action) {
        return action instanceof BeforeTurn_1.default && offerFor(action) !== null;
    }
    attempt(action) {
        const offer = action instanceof BeforeTurn_1.default ? offerFor(action) : null;
        if (offer === null) {
            return false;
        }
        offer.perform();
        return true;
    }
}
exports.FoundReligionNow = FoundReligionNow;
exports.default = FoundReligionNow;
//# sourceMappingURL=FoundReligionNow.js.map