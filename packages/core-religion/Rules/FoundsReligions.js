"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FoundsReligions = void 0;
const Rule_1 = __importDefault(require("@civ-clone/core-rule/Rule"));
/**
 * Whether a player is one of those who found the world's pantheons and religions: they do unless a rule says otherwise,
 *  as an add-on's may of a player that is no civilization of its own. One who doesn't founds neither, and doesn't count
 *  towards how many religions the world can have.
 */
class FoundsReligions extends Rule_1.default {
}
exports.FoundsReligions = FoundsReligions;
exports.default = FoundsReligions;
//# sourceMappingURL=FoundsReligions.js.map