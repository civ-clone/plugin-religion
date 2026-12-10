"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BuildHolySite = void 0;
const Action_1 = __importDefault(require("@civ-clone/core-unit/Action"));
const HolySite_1 = __importDefault(require("./HolySite"));
/**
 * A Great Prophet builds a Holy Site on the square it stands on, at once, and is used up, as Civilization V's does.
 *  The improvement is built as any other: the rule set's `Built` rules put it on the square.
 */
class BuildHolySite extends Action_1.default {
    perform() {
        new HolySite_1.default(this.from(), this.ruleRegistry());
        this.unit().destroy();
    }
}
exports.BuildHolySite = BuildHolySite;
exports.default = BuildHolySite;
//# sourceMappingURL=BuildHolySite.js.map