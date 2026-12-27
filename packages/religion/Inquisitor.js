"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Inquisitor = void 0;
const Land_1 = __importDefault(require("@civ-clone/base-unit-type-land/Land"));
/**
 * A unit that removes other religions than the one it carries (`UnitReligion`) from its player's cities, and keeps
 *  other religions' Missionaries and Great Prophets from spreading theirs in one it stands in or beside. No Missionary:
 *  it spreads nothing.
 */
class Inquisitor extends Land_1.default {
}
exports.Inquisitor = Inquisitor;
exports.default = Inquisitor;
//# sourceMappingURL=Inquisitor.js.map