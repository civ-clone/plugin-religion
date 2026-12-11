"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EnhanceReligion = void 0;
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const Action_1 = __importDefault(require("@civ-clone/core-unit/Action"));
const EnhancementSought_1 = __importDefault(require("./Rules/EnhancementSought"));
/**
 * A unit sets out to enhance its player's religion, as a Great Prophet does in Civilization V. What that does (asking
 *  which beliefs, and using the unit up once answered) is the rules package's, as `EnhancementSought` rules. It takes
 *  none of the unit's moves.
 */
class EnhanceReligion extends Action_1.default {
    constructor(from, to, unit, religion, ruleRegistry = RuleRegistry_1.instance) {
        super(from, to, unit, ruleRegistry);
        this._religion = religion;
    }
    // As `SpreadReligion`'s: `Action.forUnit` would put the `RuleRegistry` where the religion goes.
    forUnit(unit) {
        return new EnhanceReligion(this.from(), this.to(), unit, this._religion, this.ruleRegistry());
    }
    perform() {
        this.ruleRegistry().process(EnhancementSought_1.default, this.unit(), this._religion);
    }
    religion() {
        return this._religion;
    }
}
exports.EnhanceReligion = EnhanceReligion;
exports.default = EnhanceReligion;
//# sourceMappingURL=EnhanceReligion.js.map