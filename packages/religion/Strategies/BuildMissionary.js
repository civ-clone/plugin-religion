"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BuildMissionary = exports.MISSIONARIES_AT_ONCE = void 0;
const CityBuild_1 = __importDefault(require("@civ-clone/core-city-build/CityBuild"));
const Missionary_1 = __importDefault(require("../Missionary"));
const Strategy_1 = __importDefault(require("@civ-clone/core-strategy/Strategy"));
const targets_1 = require("../lib/targets");
// How many Missionaries a computer player keeps, built and building.
exports.MISSIONARIES_AT_ONCE = 2;
/**
 * A computer player who has founded a religion keeps two Missionaries of it: a city following it, with a unit in it, builds one when the
 *  player has fewer, counting those being built, and there's a city on its land for it to go to. The cheap checks come
 *  first, and what the city can build, which asks the rules, last.
 */
class BuildMissionary extends Strategy_1.default {
    constructor(ruleRegistry, cities, landMasses, units, state) {
        super(ruleRegistry);
        this._cities = cities;
        this._landMasses = landMasses;
        this._state = state;
        this._units = units;
    }
    handles(action) {
        if (!(action.value() instanceof CityBuild_1.default)) {
            return false;
        }
        const player = action.player(), cityBuild = action.value(), religion = this._state.founded().byFounder(player);
        return (religion !== null &&
            // One carries what its city follows: another's religion they leave to its founder.
            this._state.majority(cityBuild.city()) === religion &&
            this._units.getByTile(cityBuild.city().tile()).length > 0 &&
            this._state.missionariesOf(player, religion) < exports.MISSIONARIES_AT_ONCE &&
            (0, targets_1.missionaryTargets)(cityBuild.city().tile(), religion, this._cities, this._landMasses, this._state, player).length > 0 &&
            cityBuild.available().some((item) => item.item() === Missionary_1.default));
    }
    attempt(action) {
        if (!this.handles(action)) {
            return false;
        }
        action.value().build(Missionary_1.default);
        return true;
    }
}
exports.BuildMissionary = BuildMissionary;
exports.default = BuildMissionary;
//# sourceMappingURL=BuildMissionary.js.map