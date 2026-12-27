"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BuildMissionary = exports.MISSIONARIES_AT_ONCE = void 0;
const CityBuild_1 = __importDefault(require("@civ-clone/core-city-build/CityBuild"));
const GreatProphet_1 = __importDefault(require("../GreatProphet"));
const Missionary_1 = __importDefault(require("../Missionary"));
const Strategy_1 = __importDefault(require("@civ-clone/core-strategy/Strategy"));
const targets_1 = require("../lib/targets");
// How many Missionaries a computer player keeps, built and building.
exports.MISSIONARIES_AT_ONCE = 2;
/**
 * A computer player who has founded a religion keeps two Missionaries: a city following it, with a unit in it, builds one when the
 *  player has fewer, counting those being built, and there's a city on its land for it to go to. The cheap checks come
 *  first, and what the city can build, which asks the rules, last.
 */
class BuildMissionary extends Strategy_1.default {
    constructor(ruleRegistry, cities, landMasses, cityBuilds, units, state) {
        super(ruleRegistry);
        this._cities = cities;
        this._cityBuilds = cityBuilds;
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
            this._units.getByPlayer(player).filter(
            // A Great Prophet comes besides them.
            (unit) => unit instanceof Missionary_1.default &&
                !(unit instanceof GreatProphet_1.default) &&
                !unit.destroyed()).length +
                this._state
                    .cities(player)
                    .filter((city) => { var _a; return ((_a = this._cityBuilds.getByCity(city).building()) === null || _a === void 0 ? void 0 : _a.item()) === Missionary_1.default; }).length <
                exports.MISSIONARIES_AT_ONCE &&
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