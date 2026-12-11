"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnswerFoundingQuestion = void 0;
const PantheonOffered_1 = __importDefault(require("@civ-clone/core-religion/PantheonOffered"));
const ReligionOffered_1 = __importDefault(require("@civ-clone/core-religion/ReligionOffered"));
const Strategy_1 = __importDefault(require("@civ-clone/core-strategy/Strategy"));
/**
 * A computer player asked whether to found a pantheon or a religion founds it, on the first belief offered, and the
 *  first religion, as `FoundPantheonNow` and `FoundReligionNow` do before each turn; or, if it can't, says not now. Either way the
 *  question is answered: a computer player's turn ends at the first one no strategy answers.
 */
class AnswerFoundingQuestion extends Strategy_1.default {
    constructor(ruleRegistry, state) {
        super(ruleRegistry);
        this._state = state;
    }
    handles(action) {
        return (action instanceof PantheonOffered_1.default || action instanceof ReligionOffered_1.default);
    }
    attempt(action) {
        if (action instanceof PantheonOffered_1.default) {
            const [belief] = action.beliefs();
            if (belief === undefined || !action.choose(belief)) {
                action.decline();
            }
            return true;
        }
        if (action instanceof ReligionOffered_1.default) {
            const [belief = null] = action.beliefs(), [religion] = action.religions();
            if (religion === undefined || !action.choose(belief, religion)) {
                action.decline();
            }
            return true;
        }
        return false;
    }
}
exports.AnswerFoundingQuestion = AnswerFoundingQuestion;
exports.default = AnswerFoundingQuestion;
//# sourceMappingURL=AnswerFoundingQuestion.js.map