"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExtinguishHolyCity = void 0;
const Errand_1 = __importDefault(require("./Errand"));
const ExtinguishReligion_1 = __importDefault(require("../ExtinguishReligion"));
const GreatProphet_1 = __importDefault(require("../GreatProphet"));
/**
 * A computer player's Great Prophet that hasn't spread its religion goes to a holy city of another's that its player has
 *  taken, on its land, and extinguishes it: after enhancing its own religion, and before spreading it, which would leave
 *  it unable to. So it waits a while where its way is blocked.
 */
class ExtinguishHolyCity extends Errand_1.default {
    constructor(ruleRegistry, landMasses, pathFinders, turn, state) {
        super(ruleRegistry, pathFinders, turn);
        this._landMasses = landMasses;
        this._state = state;
    }
    runs(unit) {
        return (unit instanceof GreatProphet_1.default &&
            this._state.extinguishable(unit.player()).length > 0 &&
            this._state.unspent(unit));
    }
    act(unit) {
        for (const city of this._state.extinguishable(unit.player())) {
            const tile = city.tile();
            if (tile === unit.tile() || tile.isNeighbourOf(unit.tile())) {
                const action = unit
                    .actions(tile)
                    .find((action) => action instanceof ExtinguishReligion_1.default);
                if (action !== undefined) {
                    return action;
                }
            }
        }
        return null;
    }
    waits() {
        return true;
    }
    places(unit) {
        const land = this._landMasses.getByTile(unit.tile());
        return [
            this._state
                .extinguishable(unit.player())
                .map((city) => city.tile())
                .filter((tile) => land !== null && this._landMasses.getByTile(tile) === land)
                .sort((a, b) => a.distanceFrom(unit.tile()) - b.distanceFrom(unit.tile())),
        ];
    }
}
exports.ExtinguishHolyCity = ExtinguishHolyCity;
exports.default = ExtinguishHolyCity;
//# sourceMappingURL=ExtinguishHolyCity.js.map