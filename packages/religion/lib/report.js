"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.religionReport = void 0;
const Faith_1 = __importDefault(require("@civ-clone/base-yield-faith/Faith"));
const RelationRecord_1 = __importDefault(require("@civ-clone/core-diplomacy/Records/RelationRecord"));
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
// The civilization of `player`, by its class's name, as the page names one.
const civilizationOf = (player) => {
    var _a, _b;
    const civilization = player.civilization();
    return (0, DataObject_1.typeNameOf)(((_b = (_a = civilization.sourceClass) === null || _a === void 0 ? void 0 : _a.call(civilization)) !== null && _b !== void 0 ? _b : civilization.constructor));
};
/**
 * `player`'s Religion report. Another player is named only once `player` has met them, as the renderer names no
 *  civilization the player hasn't (#59): any dealings between them, or a city of theirs, held or founded, the player
 *  has seen. Nor is another's holy city named unless its square has been seen.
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
        game.cities
            .entries()
            .some((city) => (city.player() === other || city.originalPlayer() === other) &&
            seen(city)), following = (city) => state.majority(city);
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
        pantheonCost: state.pantheonCost(),
        pantheons: state.pantheons().length,
        foundingRefusal: state.foundingRefusal(player),
        foundingCost: state.foundingCost(),
        religionsAllowed: state.religionsAllowed(),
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
                holyCity: seen(holy) ? holy.name() : null,
            };
        }),
        citiesWithoutReligion: ownCities.filter((city) => following(city) === null)
            .length,
    };
};
exports.religionReport = religionReport;
exports.default = exports.religionReport;
//# sourceMappingURL=report.js.map