"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GreatProphetPrice = void 0;
const Rule_1 = __importDefault(require("@civ-clone/core-rule/Rule"));
/**
 * The listed price of `player`'s next Great Prophet, in faith, when they have had `had` born of their faith already, as
 *  the first rule whose criteria hold says it (`ReligionState#greatProphetFaith`). The add-on's own comes last
 *  (`religion:great-prophet/price`), so another's is taken before it.
 */
class GreatProphetPrice extends Rule_1.default {
}
exports.GreatProphetPrice = GreatProphetPrice;
exports.default = GreatProphetPrice;
//# sourceMappingURL=GreatProphetPrice.js.map