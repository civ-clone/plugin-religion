"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FaithPrice = void 0;
const Rule_1 = __importDefault(require("@civ-clone/core-rule/Rule"));
/**
 * What `player` pays in faith for `item` (a unit or a building's class, or `Pantheon`, `FoundedReligion` or
 *  `GreatProphet`), as a multiple of its listed price: each rule whose criteria hold multiplies it, and with none it is
 *  the listed price (`ReligionState#price`). A rule set makes its computer players pay by the difficulty level so.
 */
class FaithPrice extends Rule_1.default {
}
exports.FaithPrice = FaithPrice;
exports.default = FaithPrice;
//# sourceMappingURL=FaithPrice.js.map