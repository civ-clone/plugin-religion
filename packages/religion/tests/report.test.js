"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const report_1 = __importStar(require("../lib/report"));
const City_1 = __importDefault(require("@civ-clone/core-city/City"));
const FoundedReligion_1 = __importStar(require("@civ-clone/core-religion/FoundedReligion"));
const Game_1 = __importDefault(require("@civ-clone/core-game/Game"));
const Interaction_1 = __importDefault(require("@civ-clone/core-diplomacy/Interaction"));
const Player_1 = __importDefault(require("@civ-clone/core-player/Player"));
const RelationRecord_1 = __importDefault(require("@civ-clone/core-diplomacy/Records/RelationRecord"));
const Religion_1 = __importDefault(require("@civ-clone/core-religion/Religion"));
const state_1 = __importDefault(require("../lib/state"));
const CityMajority_1 = require("@civ-clone/core-religion/CityMajority");
const chai_1 = require("chai");
const ReligionRegistry_1 = require("@civ-clone/core-religion/ReligionRegistry");
class Ours extends Religion_1.default {
}
class Theirs extends Religion_1.default {
}
class Spare extends Religion_1.default {
}
class Fondness extends RelationRecord_1.default {
    value() {
        return 1;
    }
}
class OurCivilization {
}
class TheirCivilization {
}
let ids = 0;
// A city of `player`'s, on a square of its own, named for its id.
const cityOf = (player, original = player) => {
    const id = ++ids, tile = {};
    return Object.assign(Object.create(City_1.default.prototype), {
        destroyed: () => false,
        id: () => `City-${id}`,
        name: () => `City ${id}`,
        originalPlayer: () => original,
        player: () => player,
        tile: () => tile,
        yields: () => [],
    });
};
// Two players, each with a city and a religion it follows; `us` has seen their own squares, and theirs if `seeTheirs`.
const setUp = (seeTheirs = false) => {
    const game = new Game_1.default(), state = new state_1.default(game, () => 1), us = new Player_1.default(game.rules), them = new Player_1.default(game.rules), ourCity = cityOf(us), ourOtherCity = cityOf(us), theirCity = cityOf(them), founded = game.extension(FoundedReligion_1.foundedReligions), ours = new FoundedReligion_1.default(Ours, us, ourCity, 3, founded), theirs = new FoundedReligion_1.default(Theirs, them, theirCity, 5, founded), seenTiles = () => [ourCity, ourOtherCity, ...(seeTheirs ? [theirCity] : [])].map((city) => city.tile());
    // Their civilizations, which the report names them by.
    Object.assign(us, { civilization: () => new OurCivilization() });
    Object.assign(them, { civilization: () => new TheirCivilization() });
    game.players.register(us, them);
    game.cities.register(ourCity, ourOtherCity, theirCity);
    game.extension(ReligionRegistry_1.religions).register(Ours, Theirs, Spare);
    founded.register(ours, theirs);
    game.extension(CityMajority_1.cityMajorities).record(ourCity, ours);
    game.extension(CityMajority_1.cityMajorities).record(theirCity, theirs);
    // `us`'s world: the squares they've seen.
    game.playerWorlds.getByPlayer = (player) => player === us
        ? {
            getByTile: (tile) => seenTiles().includes(tile) ? tile : null,
        }
        : null;
    return { game, ourCity, ourOtherCity, state, them, theirCity, us };
};
describe('religionReport', () => {
    afterEach(() => {
        (0, report_1.setSeenCityMeets)(() => true);
        (0, report_1.setAlsoMet)(() => false);
    });
    it("should count the player's cities following their religion and none, and name only their own holy city", () => {
        const { game, ourCity, state, us } = setUp(), report = (0, report_1.default)(us, state, game), [ours, theirs] = report.religions;
        (0, chai_1.expect)(ours).to.deep.include({
            religion: 'Ours',
            founder: 'OurCivilization',
            own: true,
            turn: 3,
            cities: 1,
            ownCities: 1,
            holyCity: { name: ourCity.name(), civilization: 'OurCivilization' },
        });
        (0, chai_1.expect)(theirs).to.include({
            religion: 'Theirs',
            own: false,
            cities: 1,
            ownCities: 0,
            holyCity: null,
        });
        (0, chai_1.expect)(report.citiesWithoutReligion).to.equal(1);
        // Two players holding cities can have two religions: both are founded.
        (0, chai_1.expect)(report.religionsAllowed).to.equal(2);
        (0, chai_1.expect)(report.religionsLeft).to.equal(0);
        (0, chai_1.expect)(report.foundingRefusal).to.equal('founded');
    });
    it("shouldn't name a founder the player hasn't met", () => {
        const { game, state, us } = setUp();
        (0, chai_1.expect)((0, report_1.default)(us, state, game).religions[1].founder).to.equal(null);
    });
    it("shouldn't count the records the rules keep of a pair as meeting", () => {
        const { game, state, them, us } = setUp();
        game.interactions.register(new Fondness(us, them));
        (0, chai_1.expect)((0, report_1.default)(us, state, game).religions[1].founder).to.equal(null);
    });
    it('should name a founder the player has dealt with', () => {
        const { game, state, them, us } = setUp();
        game.interactions.register(new Interaction_1.default(us, them));
        (0, chai_1.expect)((0, report_1.default)(us, state, game).religions[1].founder).to.equal('TheirCivilization');
    });
    it("should name a founder whose city the player has seen, only under rules where that's meeting them", () => {
        const { game, state, us } = setUp(true);
        (0, chai_1.expect)((0, report_1.default)(us, state, game).religions[1].founder).not.to.equal(null);
        (0, report_1.setSeenCityMeets)(() => false);
        (0, chai_1.expect)((0, report_1.default)(us, state, game).religions[1].founder).to.equal(null);
    });
    it("shouldn't name a rival's holy city, though its square is seen", () => {
        const { game, state, us } = setUp(true);
        (0, chai_1.expect)((0, report_1.default)(us, state, game).religions[1].holyCity).to.equal(null);
    });
    it('should name a founder whose city, founded but now held by another, the player has seen', () => {
        const { game, state, them, us } = setUp(), lost = cityOf(us, them);
        game.cities.register(lost);
        (0, chai_1.expect)((0, report_1.default)(us, state, game).religions[1].founder).to.equal('TheirCivilization');
    });
    it('should name a founder the renderer counts as met by other means, as by an embassy the rules give', () => {
        const { game, state, them, us } = setUp();
        (0, report_1.setAlsoMet)((player, other) => player === us && other === them);
        (0, chai_1.expect)((0, report_1.default)(us, state, game).religions[1].founder).to.equal('TheirCivilization');
    });
    it("shouldn't count a destroyed city as following a religion", () => {
        const { game, state, theirCity, us } = setUp();
        Object.assign(theirCity, { destroyed: () => true });
        (0, chai_1.expect)((0, report_1.default)(us, state, game).religions[1].cities).to.equal(0);
    });
    it('should leave no more religions to found than there are left unfounded', () => {
        const { game, state, us } = setUp();
        // Six players holding cities can have four religions: two are founded, and only one is left unfounded.
        for (let i = 0; i < 4; i++) {
            const player = new Player_1.default(game.rules);
            game.players.register(player);
            game.cities.register(cityOf(player));
        }
        const report = (0, report_1.default)(us, state, game);
        (0, chai_1.expect)(report.religionsAllowed).to.equal(4);
        (0, chai_1.expect)(report.religionsLeft).to.equal(1);
    });
});
//# sourceMappingURL=report.test.js.map