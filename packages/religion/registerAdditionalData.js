"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = exports.getAdditionalData = exports.cityReligion = exports.unitReligion = exports.unitSpreads = void 0;
const AdditionalDataRegistry_1 = require("@civ-clone/core-data-object/AdditionalDataRegistry");
const AdditionalData_1 = __importDefault(require("@civ-clone/core-data-object/AdditionalData"));
const City_1 = __importDefault(require("@civ-clone/core-city/City"));
const Missionary_1 = __importDefault(require("./Missionary"));
const Player_1 = __importDefault(require("@civ-clone/core-player/Player"));
const MissionarySpreads_1 = require("./MissionarySpreads");
const numbers_1 = require("./numbers");
const CityMajority_1 = require("@civ-clone/core-religion/CityMajority");
const CityPressure_1 = require("@civ-clone/core-religion/CityPressure");
const defaultGame_1 = require("@civ-clone/core-game/defaultGame");
const followers_1 = require("@civ-clone/core-religion/followers");
const HeldBelief_1 = require("@civ-clone/core-religion/HeldBelief");
const Pantheon_1 = require("@civ-clone/core-religion/Pantheon");
const report_1 = __importDefault(require("./lib/report"));
const state_1 = require("./lib/state");
const SpreadReligion_1 = __importDefault(require("@civ-clone/core-religion/SpreadReligion"));
const EnhanceReligion_1 = __importDefault(require("@civ-clone/core-religion/EnhanceReligion"));
const ExtinguishReligion_1 = __importDefault(require("./ExtinguishReligion"));
const Inquisitor_1 = __importDefault(require("./Inquisitor"));
const RemoveHeresy_1 = __importDefault(require("./RemoveHeresy"));
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
/** How many times a Missionary or a Great Prophet can still spread its religion, of how many it could. */
const unitSpreads = (unit, game = defaultGame_1.defaultGame) => {
    var _a, _b;
    const state = (0, state_1.stateOf)(game);
    if (state === null) {
        return null;
    }
    const of = state.spreadsOf(unit), used = (_b = (_a = game
        .extension(MissionarySpreads_1.missionarySpreads)
        .entries()
        .find((spreads) => spreads.unit() === unit)) === null || _a === void 0 ? void 0 : _a.used()) !== null && _b !== void 0 ? _b : 0;
    return { left: Math.max(of - used, 0), of };
};
exports.unitSpreads = unitSpreads;
/** The religion a Missionary, a Great Prophet or an Inquisitor carries, by its class's name: null for one with none, or another unit. */
const unitReligion = (unit, game = defaultGame_1.defaultGame) => {
    var _a, _b;
    const religion = unit instanceof Missionary_1.default || unit instanceof Inquisitor_1.default
        ? (_b = (_a = (0, state_1.stateOf)(game)) === null || _a === void 0 ? void 0 : _a.religionOfUnit(unit)) !== null && _b !== void 0 ? _b : null
        : null;
    return religion === null ? null : (0, DataObject_1.typeNameOf)(religion.religion());
};
exports.unitReligion = unitReligion;
/** `city`'s religion, as plain data a client can be sent: its own player's, or another's, as last seen. */
const cityReligion = (city, game = defaultGame_1.defaultGame) => {
    var _a, _b;
    const follows = game.extension(CityMajority_1.cityMajorities).forCity(city), [holy] = (_b = (_a = (0, state_1.stateOf)(game)) === null || _a === void 0 ? void 0 : _a.holyTo(city)) !== null && _b !== void 0 ? _b : [];
    return {
        follows: follows === null ? null : (0, DataObject_1.typeNameOf)(follows.religion()),
        beliefs: follows === null
            ? []
            : game
                .extension(HeldBelief_1.heldBeliefs)
                .byReligion(follows)
                .map((belief) => (0, DataObject_1.typeNameOf)(belief)),
        holyCityOf: holy === undefined ? null : (0, DataObject_1.typeNameOf)(holy.religion()),
        followers: (0, followers_1.followers)(game.extension(CityPressure_1.cityPressures).forCity(city), game.cityGrowth.getByCity(city).size(), numbers_1.PRESSURE_PER_CITIZEN).map(({ religion, followers }) => ({
            religion: (0, DataObject_1.typeNameOf)(religion.religion()),
            count: followers,
        })),
    };
};
exports.cityReligion = cityReligion;
/** Each city's religion, as `religion`: as the engine's own packages give a city's citizens; what it can buy with
 *  faith, as `faithPurchases`, each with its offer's id; how many times each Missionary and Great Prophet can still spread its religion,
 *  as `spreads`, and the religion it carries, as `religion`, which the orders to spread and enhance one say too; each player's pantheon, as `pantheon`, the belief it holds by its class's name, or null; and what their Religion report shows, as `religionReport`. */
const getAdditionalData = (game = defaultGame_1.defaultGame) => [
    new AdditionalData_1.default(City_1.default, 'religion', (city) => (0, exports.cityReligion)(city, game)),
    // Everything the city can buy with faith, each by the id its `BuyWithFaith` is named by.
    new AdditionalData_1.default(City_1.default, 'faithPurchases', (city) => {
        var _a, _b;
        return ((_b = (_a = (0, state_1.stateOf)(game)) === null || _a === void 0 ? void 0 : _a.purchasesIn(city)) !== null && _b !== void 0 ? _b : []).map((purchase) => ({
            id: purchase.id(),
            item: (0, DataObject_1.typeNameOf)(purchase.item()),
            cost: purchase.cost(),
        }));
    }),
    // A Great Prophet's too, which is a Missionary.
    new AdditionalData_1.default(Missionary_1.default, 'spreads', (unit) => (0, exports.unitSpreads)(unit, game)),
    // The religion it carries, which another player who sees it is sent too, by the renderer's half.
    ...[Missionary_1.default, Inquisitor_1.default].map((Carrier) => new AdditionalData_1.default(Carrier, 'religion', (unit) => (0, exports.unitReligion)(unit, game))),
    // The religions an Inquisitor would remove from the city its order is for, those anyone there follows.
    new AdditionalData_1.default(RemoveHeresy_1.default, 'removes', (order) => {
        var _a, _b;
        return ((_b = (_a = (0, state_1.stateOf)(game)) === null || _a === void 0 ? void 0 : _a.otherReligions(order.city(), order.religion())) !== null && _b !== void 0 ? _b : []).map((religion) => (0, DataObject_1.typeNameOf)(religion.religion()));
    }),
    // Which religion an order is for, by its class's name alone, so its button can say.
    ...[SpreadReligion_1.default, EnhanceReligion_1.default, RemoveHeresy_1.default, ExtinguishReligion_1.default].map((Order) => new AdditionalData_1.default(Order, 'religion', (order) => (0, DataObject_1.typeNameOf)(order.religion().religion()))),
    new AdditionalData_1.default(Player_1.default, 'pantheon', (player) => {
        const belief = game.extension(Pantheon_1.pantheons).beliefOf(player);
        return belief === null ? null : (0, DataObject_1.typeNameOf)(belief);
    }),
    new AdditionalData_1.default(Player_1.default, 'religionReport', (player) => {
        const state = (0, state_1.stateOf)(game);
        return state === null ? null : (0, report_1.default)(player, state, game);
    }),
];
exports.getAdditionalData = getAdditionalData;
const register = (game = defaultGame_1.defaultGame, additionalDataRegistry = AdditionalDataRegistry_1.instance) => additionalDataRegistry.register(...(0, exports.getAdditionalData)(game));
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)();
exports.default = exports.register;
//# sourceMappingURL=registerAdditionalData.js.map