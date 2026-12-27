"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RemoveHeresy = void 0;
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const Action_1 = __importDefault(require("@civ-clone/core-unit/Action"));
const HeresyRemoved_1 = __importDefault(require("./Rules/HeresyRemoved"));
/**
 * An Inquisitor removes every religion but the one it carries from the city at `to`, its player's own, as
 *  `HeresyRemoved` rules have it.
 */
class RemoveHeresy extends Action_1.default {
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
        return new RemoveHeresy(this.from(), this.to(), unit, this._city, this._religion, this.ruleRegistry());
    }
    perform() {
        this.ruleRegistry().process(HeresyRemoved_1.default, this.unit(), this._city, this._religion);
    }
    /** The religion it leaves there: the one the unit carries. */
    religion() {
        return this._religion;
    }
}
exports.RemoveHeresy = RemoveHeresy;
exports.default = RemoveHeresy;
//# sourceMappingURL=RemoveHeresy.js.map