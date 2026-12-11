"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const Action_1 = require("@civ-clone/core-unit/Rules/Action");
const ActiveUnit_1 = __importDefault(require("@civ-clone/base-player-action-active-unit/ActiveUnit"));
const BuildHolySite_1 = __importDefault(require("../BuildHolySite"));
const Built_1 = __importDefault(require("@civ-clone/core-tile-improvement/Rules/Built"));
const City_1 = __importDefault(require("@civ-clone/core-city/City"));
const CityGrowth_1 = __importDefault(require("@civ-clone/core-city-growth/CityGrowth"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const Faith_1 = __importDefault(require("@civ-clone/base-yield-faith/Faith"));
const FoundedReligion_1 = __importDefault(require("@civ-clone/core-religion/FoundedReligion"));
const Game_1 = __importDefault(require("@civ-clone/core-game/Game"));
const GreatProphet_1 = __importDefault(require("../GreatProphet"));
const numbers_1 = require("../numbers");
const HolySite_1 = __importDefault(require("../HolySite"));
const Types_1 = require("@civ-clone/core-terrain/Types");
const LandMass_1 = __importDefault(require("@civ-clone/core-world/LandMass"));
const Missionary_1 = __importDefault(require("../Missionary"));
const PlaceHolySite_1 = __importDefault(require("../Strategies/PlaceHolySite"));
const Player_1 = __importDefault(require("@civ-clone/core-player/Player"));
const Religion_1 = __importDefault(require("@civ-clone/core-religion/Religion"));
const Tile_1 = __importDefault(require("@civ-clone/core-world/Tile"));
const Yield_1 = __importDefault(require("@civ-clone/core-world/Rules/Yield"));
const chai_1 = require("chai");
const FoundedReligion_2 = require("@civ-clone/core-religion/FoundedReligion");
const registerRules_1 = __importDefault(require("../registerRules"));
const state_1 = require("../lib/state");
class TestReligion extends Religion_1.default {
}
let ids = 0;
// Stand-ins for the squares the rules read: whether it's land, its neighbours, and its yields' cache.
const tileOf = (land = true) => {
    const id = ++ids, neighbours = [], tile = Object.assign(Object.create(Tile_1.default.prototype), {
        clearYieldCache: () => { },
        distanceFrom: (other) => other === tile ? 0 : neighbours.includes(other) ? 1 : 2,
        getNeighbours: () => neighbours,
        id: () => `Tile-${id}`,
        isLand: () => land,
        isNeighbourOf: (other) => neighbours.includes(other),
        isWater: () => !land,
        neighbours,
    });
    return tile;
};
const neighbour = (a, b) => {
    a.neighbours.push(b);
    b.neighbours.push(a);
};
// A city on `tile`, which can work `tiles` besides.
const cityOf = (player, tile, tiles) => {
    const id = ++ids, all = [tile, ...tiles], city = Object.assign(Object.create(City_1.default.prototype), {
        destroyed: () => false,
        id: () => `City-${id}`,
        player: () => player,
        tile: () => tile,
        tiles: () => ({
            entries: () => all,
            includes: (other) => all.includes(other),
        }),
    });
    return city;
};
// Registers `city`, with its size, which what it follows is worked out from.
const addCity = (game, city, size = 3) => {
    game.cities.register(city);
    game.cityGrowth.register(Object.assign(Object.create(CityGrowth_1.default.prototype), {
        city: () => city,
        destroyed: () => false,
        id: () => `CityGrowth-${city.id()}`,
        size: () => size,
    }));
};
// A Great Prophet, or a Missionary, standing on `tile`, with a move left, asking the game's rules what it can do.
const unitOf = (game, player, tile, Type = GreatProphet_1.default) => {
    const id = ++ids, state = { destroyed: false, moves: 1, tile }, unit = Object.assign(Object.create(Type.prototype), {
        action: (action) => action.perform(),
        actions: (to = state.tile) => game.rules.process(Action_1.Action, unit, to, state.tile),
        destroy: () => {
            state.destroyed = true;
        },
        destroyed: () => state.destroyed,
        id: () => `Unit-${id}`,
        moves: () => ({ value: () => state.moves }),
        player: () => player,
        stand: (to) => {
            state.tile = to;
        },
        tile: () => state.tile,
    });
    return unit;
};
// A game whose player founded a religion in their city, which follows it, on a square beside a land square and a sea
//  square it can work, and a land square beyond, which it can't. The rule set's `Built` rule puts a tile improvement on
//  its square, as each rule set's does.
const setUp = () => {
    const game = new Game_1.default();
    (0, registerRules_1.default)(game);
    game.rules.register(new Built_1.default(new Effect_1.default((tile, improvement) => game.tileImprovements.register(improvement))));
    const state = (0, state_1.stateOf)(game), player = new Player_1.default(game.rules), centre = tileOf(), land = tileOf(), sea = tileOf(false), beyond = tileOf(), city = cityOf(player, centre, [land, sea]), religion = new FoundedReligion_1.default(TestReligion, player, city, 1, game.extension(FoundedReligion_2.foundedReligions)), rule = (Type, id) => game.rules.get(Type).find((rule) => rule.id() === id);
    neighbour(centre, land);
    neighbour(centre, sea);
    neighbour(land, beyond);
    addCity(game, city);
    game.extension(FoundedReligion_2.foundedReligions).register(religion);
    game.landMasses.register(new LandMass_1.default([centre, land, beyond]));
    state.pressures().add(city, religion, 1000000);
    return {
        beyond,
        centre,
        city,
        game,
        land,
        player,
        religion,
        rule,
        sea,
        state,
        strategy: game.strategies
            .entries()
            .find((strategy) => strategy instanceof PlaceHolySite_1.default),
    };
};
const buildFor = (unit) => unit
    .actions(unit.tile())
    .find((action) => action instanceof BuildHolySite_1.default);
describe('the Holy Site', () => {
    it('should be offered to a Great Prophet only on a land square its cities can work, without one', () => {
        const { beyond, centre, game, land, player, sea } = setUp(), on = (tile, Type) => buildFor(unitOf(game, player, tile, Type)) !== undefined;
        (0, chai_1.expect)(on(land)).to.equal(true);
        // Not the city's own square, the sea, or a square none of its cities can work.
        (0, chai_1.expect)(on(centre)).to.equal(false);
        (0, chai_1.expect)(on(sea)).to.equal(false);
        (0, chai_1.expect)(on(beyond)).to.equal(false);
        // Not to a Missionary, nor another player's Great Prophet.
        (0, chai_1.expect)(on(land, Missionary_1.default)).to.equal(false);
        (0, chai_1.expect)(buildFor(unitOf(game, new Player_1.default(game.rules), land)) !== undefined).to.equal(false);
        new HolySite_1.default(land, game.rules);
        (0, chai_1.expect)(on(land)).to.equal(false);
    });
    it('should be offered only for the square the Great Prophet stands on', () => {
        const { centre, game, land, player } = setUp(), prophet = unitOf(game, player, centre);
        (0, chai_1.expect)(prophet.actions(land).some((action) => action instanceof BuildHolySite_1.default)).to.equal(false);
    });
    it('should be built at once, using the Great Prophet up', () => {
        const { game, land, player } = setUp(), prophet = unitOf(game, player, land);
        buildFor(prophet).perform();
        (0, chai_1.expect)(prophet.destroyed()).to.equal(true);
        (0, chai_1.expect)(game.tileImprovements
            .getByTile(land)
            .map((improvement) => improvement.constructor)).to.eql([HolySite_1.default]);
    });
    it('should gather faith on its square, for the city working it, and say so', () => {
        const { game, land, player, rule } = setUp(), faith = rule(Yield_1.default, 'religion:tile/yield/holy-site');
        (0, chai_1.expect)(faith.validate(land, player)).to.equal(false);
        new HolySite_1.default(land, game.rules);
        (0, chai_1.expect)(faith.validate(land, player)).to.equal(true);
        const yielded = faith.process(land, player);
        (0, chai_1.expect)(yielded).to.be.instanceOf(Faith_1.default);
        (0, chai_1.expect)(yielded.value()).to.equal(numbers_1.HOLY_SITE_FAITH);
        (0, chai_1.expect)(faith.descriptions()).to.deep.equal([
            {
                type: 'improvement_yield',
                subject: Types_1.Land,
                yield: Faith_1.default,
                value: numbers_1.HOLY_SITE_FAITH,
                improvement: HolySite_1.default,
            },
        ]);
    });
    it('should be named for saves and the Civilopedia', () => {
        const { game } = setUp();
        (0, chai_1.expect)(game.classes.get('HolySite')).to.equal(HolySite_1.default);
        (0, chai_1.expect)(game.availableTileImprovements.entries()).to.include(HolySite_1.default);
    });
    describe('a computer player’s Great Prophet', () => {
        it('should build one where it stands, with no city left to spread its religion to', () => {
            const { game, land, player, strategy } = setUp(), prophet = unitOf(game, player, land), action = new ActiveUnit_1.default(player, prophet);
            (0, chai_1.expect)(strategy.handles(action)).to.equal(true);
            (0, chai_1.expect)(strategy.attempt(action)).to.equal(true);
            (0, chai_1.expect)(prophet.destroyed()).to.equal(true);
            (0, chai_1.expect)(game.tileImprovements
                .getByTile(land)
                .some((improvement) => improvement instanceof HolySite_1.default)).to.equal(true);
        });
        it('should spread its religion instead, while a city on its land doesn’t follow it', () => {
            const { beyond, game, land, player, strategy } = setUp(), other = cityOf(new Player_1.default(game.rules), beyond, []), prophet = unitOf(game, player, land);
            addCity(game, other);
            (0, chai_1.expect)(strategy.handles(new ActiveUnit_1.default(player, prophet))).to.equal(false);
            (0, chai_1.expect)(prophet.destroyed()).to.equal(false);
        });
        it('should leave a Missionary alone, were it offered one', () => {
            const { game, land, player, strategy } = setUp(), missionary = unitOf(game, player, land, Missionary_1.default);
            Object.assign(missionary, {
                actions: () => [
                    new BuildHolySite_1.default(land, land, missionary, game.rules),
                ],
            });
            (0, chai_1.expect)(strategy.handles(new ActiveUnit_1.default(player, missionary))).to.equal(false);
        });
    });
});
//# sourceMappingURL=holySite.test.js.map