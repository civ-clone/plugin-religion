"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UseInquisitor = void 0;
const Errand_1 = __importDefault(require("./Errand"));
const Inquisitor_1 = __importDefault(require("../Inquisitor"));
const RemoveHeresy_1 = __importDefault(require("../RemoveHeresy"));
/**
 * A computer player's Inquisitor removes other religions from the nearest of their cities on its land that is worth it
 *  (`ReligionState#worthCleansing`), and with none that is, or that it can reach, stands guard: in their holy city, or else in the nearest of their
 *  cities following its religion, that no other Inquisitor of theirs guards. One of another's religion than the one they
 *  founded, which would remove their own, is left to the set's strategies.
 */
class UseInquisitor extends Errand_1.default {
    constructor(ruleRegistry, landMasses, pathFinders, turn, state) {
        super(ruleRegistry, pathFinders, turn);
        this._landMasses = landMasses;
        this._state = state;
    }
    runs(unit) {
        if (!(unit instanceof Inquisitor_1.default)) {
            return false;
        }
        const religion = this._state.religionOfUnit(unit), own = this._state.religionOf(unit.player());
        return religion !== null && (own === null || own === religion);
    }
    act(unit) {
        const religion = this._state.religionOfUnit(unit);
        for (const city of this.cities(unit)) {
            const tile = city.tile();
            if ((tile === unit.tile() || tile.isNeighbourOf(unit.tile())) &&
                this._state.worthCleansing(city, religion)) {
                const action = unit
                    .actions(tile)
                    .find((action) => action instanceof RemoveHeresy_1.default);
                if (action !== undefined) {
                    return action;
                }
            }
        }
        return null;
    }
    places(unit) {
        const religion = this._state.religionOfUnit(unit), holyCity = this._state.holyCityOf(religion), cities = this.cities(unit), posts = this.posts(unit, religion, cities);
        return [
            cities.filter((city) => this._state.worthCleansing(city, religion)),
            posts.filter((city) => city === holyCity),
            posts,
        ].map((kind) => kind.map((city) => city.tile()));
    }
    stays(unit) {
        return this.cities(unit).some((city) => city.tile() === unit.tile());
    }
    // Where it would stand guard, nearest first.
    posts(unit, religion, cities) {
        const holyCity = this._state.holyCityOf(religion);
        return cities.filter((city) => (city === holyCity || this._state.majority(city) === religion) &&
            !this._state
                .guards(city)
                .some((guard) => guard !== unit && this._state.religionOfUnit(guard) === religion));
    }
    // Its player's cities on its land, nearest first.
    cities(unit) {
        const land = this._landMasses.getByTile(unit.tile());
        return land === null
            ? []
            : this._state
                .cities(unit.player())
                .filter((city) => this._landMasses.getByTile(city.tile()) === land)
                .sort((a, b) => a.tile().distanceFrom(unit.tile()) -
                b.tile().distanceFrom(unit.tile()));
    }
}
exports.UseInquisitor = UseInquisitor;
exports.default = UseInquisitor;
//# sourceMappingURL=UseInquisitor.js.map