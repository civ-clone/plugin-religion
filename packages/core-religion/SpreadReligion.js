"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SpreadReligion = void 0;
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const Action_1 = __importDefault(require("@civ-clone/core-unit/Action"));
const Moved_1 = __importDefault(require("@civ-clone/core-unit/Rules/Moved"));
const Spread_1 = __importDefault(require("./Rules/Spread"));
/**
 * A unit spreads a religion, `religion`, to a city, `city`: which it carries, and where it may, is the rules package's. What that does (how much pressure, and whether the
 *  unit is used up) is the rules package's, as `Spread` rules.
 */
class SpreadReligion extends Action_1.default {
    constructor(from, to, unit, city, religion, ruleRegistry = RuleRegistry_1.instance) {
        super(from, to, unit, ruleRegistry);
        this._city = city;
        this._religion = religion;
    }
    city() {
        return this._city;
    }
    // `Action.forUnit` rebuilds an action from `(from, to, unit, ruleRegistry)`, which would put the `RuleRegistry` where
    //  the `City` goes.
    forUnit(unit) {
        return new SpreadReligion(this.from(), this.to(), unit, this._city, this._religion, this.ruleRegistry());
    }
    perform() {
        this.ruleRegistry().process(Spread_1.default, this.unit(), this._city, this._religion);
        // Unless spreading used it up.
        if (!this.unit().destroyed()) {
            this.ruleRegistry().process(Moved_1.default, this.unit(), this);
        }
    }
    religion() {
        return this._religion;
    }
}
exports.SpreadReligion = SpreadReligion;
exports.default = SpreadReligion;
//# sourceMappingURL=SpreadReligion.js.map