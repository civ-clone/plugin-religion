"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExtinguishReligion = void 0;
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const Action_1 = __importDefault(require("@civ-clone/core-unit/Action"));
const HolyCityExtinguished_1 = __importDefault(require("./Rules/HolyCityExtinguished"));
/**
 * A Great Prophet ends the city at `to`, which its player has taken, being the holy city of another religion, as
 *  `HolyCityExtinguished` rules have it.
 */
class ExtinguishReligion extends Action_1.default {
    constructor(from, to, unit, city, religion, ruleRegistry = RuleRegistry_1.instance) {
        super(from, to, unit, ruleRegistry);
        this._city = city;
        this._religion = religion;
    }
    city() {
        return this._city;
    }
    // As `SpreadReligion`'s: `Action.forUnit` would put the `RuleRegistry` where the city goes.
    forUnit(unit) {
        return new ExtinguishReligion(this.from(), this.to(), unit, this._city, this._religion, this.ruleRegistry());
    }
    perform() {
        this.ruleRegistry().process(HolyCityExtinguished_1.default, this.unit(), this._city, this._religion);
    }
    /** The religion whose holy city it is until then. */
    religion() {
        return this._religion;
    }
}
exports.ExtinguishReligion = ExtinguishReligion;
exports.default = ExtinguishReligion;
//# sourceMappingURL=ExtinguishReligion.js.map