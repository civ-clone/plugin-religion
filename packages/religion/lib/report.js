"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.religionReport = exports.setAlsoMet = exports.setSeenCityMeets = void 0;
const CityMajority_1 = require("@civ-clone/core-religion/CityMajority");
const Faith_1 = __importDefault(require("@civ-clone/base-yield-faith/Faith"));
const RelationRecord_1 = __importDefault(require("@civ-clone/core-diplomacy/Records/RelationRecord"));
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
// Whether having seen a city a player holds or founded is meeting them: as the rule set says, which only the renderer
//  knows (Civ2's says not, #1067). Set by the renderer's half of the add-on.
let seenCityMeets = () => true;
const setSeenCityMeets = (check) => {
    seenCityMeets = check;
};
exports.setSeenCityMeets = setSeenCityMeets;
// What else meets a player with another: as the renderer counts it, an embassy one of the rules gives (Marco Polo's).
//  Set by the renderer's half of the add-on.
let alsoMet = () => false;
const setAlsoMet = (check) => {
    alsoMet = check;
};
exports.setAlsoMet = setAlsoMet;
// The civilization of `player`, by its class's name, as the page names one.
const civilizationOf = (player) => {
    var _a, _b;
    const civilization = player.civilization();
    return (0, DataObject_1.typeNameOf)(((_b = (_a = civilization.sourceClass) === null || _a === void 0 ? void 0 : _a.call(civilization)) !== null && _b !== void 0 ? _b : civilization.constructor));
};
/**
 * `player`'s Religion report. Another player is named only once `player` has met them, as the renderer names no
 *  civilization the player hasn't (#59): any dealings between them, or, under rules where it counts, a city of theirs,
 *  held or founded, the player has seen. Another's holy city isn't sent.
 */
const religionReport = (player, state, game) => {
    const ownCities = state.cities(player), playerWorld = (() => {
        var _a;
        try {
            return (_a = game.playerWorlds.getByPlayer(player)) !== null && _a !== void 0 ? _a : null;
        }
        catch (_b) {
            // A player with no world of their own has seen nothing.
            return null;
        }
    })(), seen = (city) => city.player() === player ||
        (playerWorld !== null && playerWorld.getByTile(city.tile()) !== null), 
    // Every city standing, for what each religion is followed by.
    cities = game.cities.entries().filter((city) => !city.destroyed()), met = (other) => other === player ||
        // Any dealings between them, but not the records the rules keep of a pair before they've met.
        game.interactions
            .getByPlayers(player, other)
            .some((interaction) => !(interaction instanceof RelationRecord_1.default)) ||
        alsoMet(player, other, game) ||
        // A city they founded counts, though it's gone, as a defeated player holds none.
        (seenCityMeets() &&
            game.cities
                .entries()
                .some((city) => (city.player() === other || city.originalPlayer() === other) &&
                seen(city))), 
    // What each city follows, as recorded, which the city screen shows too.
    majorities = new Map(game
        .extension(CityMajority_1.cityMajorities)
        .entries()
        .map((majority) => [majority.city(), majority.religion()])), following = (city) => { var _a; return (_a = majorities.get(city)) !== null && _a !== void 0 ? _a : null; };
    return {
        faith: state.store(player).value(),
        faithPerTurn: ownCities.reduce((total, city) => total +
            city
                .yields()
                .filter((cityYield) => cityYield instanceof Faith_1.default)
                .reduce((sum, cityYield) => sum + cityYield.value(), 0), 0),
        pantheon: (() => {
            const belief = state.belief(player);
            return belief === null ? null : (0, DataObject_1.typeNameOf)(belief);
        })(),
        pantheonRefusal: state.pantheonRefusal(player),
        pantheonCost: state.pantheonCost(player),
        pantheons: state.pantheons().length,
        foundingRefusal: state.foundingRefusal(player),
        foundingCost: state.foundingCost(player),
        religionsAllowed: state.religionsAllowed(),
        religionsLeft: state.religionsLeft(),
        religions: state
            .founded()
            .entries()
            .map((founded) => {
            const followers = cities.filter((city) => following(city) === founded), holy = founded.holyCity();
            return {
                religion: (0, DataObject_1.typeNameOf)(founded.religion()),
                founder: met(founded.founder())
                    ? civilizationOf(founded.founder())
                    : null,
                own: founded.founder() === player,
                beliefs: state
                    .heldBeliefs()
                    .byReligion(founded)
                    .map((belief) => (0, DataObject_1.typeNameOf)(belief)),
                turn: founded.turn(),
                cities: followers.length,
                ownCities: followers.filter((city) => city.player() === player)
                    .length,
                holyCity: 
                // None once it's extinguished.
                founded.founder() === player && state.holyCityOf(founded) !== null
                    ? {
                        name: holy.name(),
                        civilization: civilizationOf(holy.originalPlayer()),
                    }
                    : null,
            };
        }),
        citiesWithoutReligion: ownCities.filter((city) => following(city) === null)
            .length,
    };
};
exports.religionReport = religionReport;
exports.default = exports.religionReport;
//# sourceMappingURL=report.js.map