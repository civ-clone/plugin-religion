"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExtraSpreads = void 0;
const Rule_1 = __importDefault(require("@civ-clone/core-rule/Rule"));
/**
 * How many more times a Missionary or Great Prophet can spread its religion than it otherwise could: each rule whose
 *  criteria hold for the unit adds what it returns (`ReligionState#spreadsOf`).
 */
class ExtraSpreads extends Rule_1.default {
}
exports.ExtraSpreads = ExtraSpreads;
exports.default = ExtraSpreads;
//# sourceMappingURL=ExtraSpreads.js.map