"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BuildShrine = exports.SHRINE_FROM_SIZE = void 0;
const numbers_1 = require("../numbers");
Object.defineProperty(exports, "SHRINE_FROM_SIZE", { enumerable: true, get: function () { return numbers_1.SHRINE_FROM_SIZE; } });
const CityBuild_1 = __importDefault(require("@civ-clone/core-city-build/CityBuild"));
const Shrine_1 = __importDefault(require("../Shrine"));
const Strategy_1 = __importDefault(require("@civ-clone/core-strategy/Strategy"));
/**
 * A computer player builds a Shrine in each city of theirs once it has grown to `SHRINE_FROM_SIZE`,
 *  when it next chooses what to build, while a unit stands in it: one with none builds its defender first, as the
 *  computer players' own choice has it. One who founds nothing (`foundsReligions`) builds none, with little to spend
 *  faith on. The cheap checks come first, and what the city can build, which asks the
 *  rules, last.
 */
class BuildShrine extends Strategy_1.default {
    constructor(ruleRegistry, cityGrowths, cityImprovements, units, state) {
        super(ruleRegistry);
        this._cityGrowths = cityGrowths;
        this._cityImprovements = cityImprovements;
        this._state = state;
        this._units = units;
    }
    handles(action) {
        if (!(action.value() instanceof CityBuild_1.default)) {
            return false;
        }
        const cityBuild = action.value(), city = cityBuild.city();
        return (this._cityGrowths.getByCity(city).size() >= numbers_1.SHRINE_FROM_SIZE &&
            this._units.getByTile(city.tile()).length > 0 &&
            this._state.foundsReligions(city.player()) &&
            !this._cityImprovements
                .getByCity(city)
                .some((improvement) => improvement instanceof Shrine_1.default) &&
            cityBuild.available().some((item) => item.item() === Shrine_1.default));
    }
    attempt(action) {
        if (!this.handles(action)) {
            return false;
        }
        action.value().build(Shrine_1.default);
        return true;
    }
}
exports.BuildShrine = BuildShrine;
exports.default = BuildShrine;
//# sourceMappingURL=BuildShrine.js.map