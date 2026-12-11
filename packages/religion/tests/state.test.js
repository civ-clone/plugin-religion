"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const numbers_1 = require("../numbers");
const City_1 = __importDefault(require("@civ-clone/core-city/City"));
const CityGrowth_1 = __importDefault(require("@civ-clone/core-city-growth/CityGrowth"));
const FoundedReligion_1 = __importDefault(require("@civ-clone/core-religion/FoundedReligion"));
const Game_1 = __importDefault(require("@civ-clone/core-game/Game"));
const GreatProphet_1 = __importDefault(require("../GreatProphet"));
const Missionary_1 = __importDefault(require("../Missionary"));
const Player_1 = __importDefault(require("@civ-clone/core-player/Player"));
const Religion_1 = __importDefault(require("@civ-clone/core-religion/Religion"));
const state_1 = __importDefault(require("../lib/state"));
const Pantheon_1 = __importDefault(require("@civ-clone/core-religion/Pantheon"));
const numbers_2 = require("../numbers");
const Beliefs_1 = require("@civ-clone/base-pantheon-beliefs/Beliefs");
const chai_1 = require("chai");
const FoundedReligion_2 = require("@civ-clone/core-religion/FoundedReligion");
const BeliefRegistry_1 = require("@civ-clone/core-religion/BeliefRegistry");
const ReligionRegistry_1 = require("@civ-clone/core-religion/ReligionRegistry");
const numbers_3 = require("../numbers");
class OtherReligion extends Religion_1.default {
}
class TestReligion extends Religion_1.default {
}
let ids = 0;
// Stand-ins for what the state reads of a city and its size: enough for the registries, which check their type.
const cityOf = (player, size = 3, destroyed = false) => {
    const id = ++ids, city = Object.assign(Object.create(City_1.default.prototype), {
        destroyed: () => destroyed,
        id: () => `City-${id}`,
        player: () => player,
        tile: () => ({}),
    }), growth = Object.assign(Object.create(CityGrowth_1.default.prototype), {
        city: () => city,
        destroyed: () => false,
        id: () => `CityGrowth-${id}`,
        size: () => size,
    });
    return [city, growth];
};
// A game with one player who founded a religion whose holy city is their city, which follows it, and has `faith`.
const setUp = (faith) => {
    const game = new Game_1.default(), state = new state_1.default(game, () => 1), player = new Player_1.default(game.rules), [city, growth] = cityOf(player), founded = game.extension(FoundedReligion_2.foundedReligions), religion = new FoundedReligion_1.default(TestReligion, player, city, 1, founded);
    game.cities.register(city);
    game.cityGrowth.register(growth);
    founded.register(religion);
    // Far more than no religion's, which is as much for each citizen: its citizens all follow it.
    state.pressures().add(city, religion, 100 * numbers_1.PRESSURE_PER_CITIZEN);
    state.store(player).add(faith);
    return { city, game, player, religion, state };
};
describe('ReligionState', () => {
    describe('purchase', () => {
        it('should offer a Missionary in a city following its player’s religion, the same offer while it stands', () => {
            const { city, state } = setUp(numbers_1.MISSIONARY_FAITH_COST), purchase = state.purchase(city);
            (0, chai_1.expect)(purchase === null || purchase === void 0 ? void 0 : purchase.item()).to.equal(Missionary_1.default);
            (0, chai_1.expect)(purchase === null || purchase === void 0 ? void 0 : purchase.cost()).to.equal(numbers_1.MISSIONARY_FAITH_COST);
            (0, chai_1.expect)(state.purchase(city)).to.equal(purchase);
        });
        it('should offer nothing without the faith', () => {
            const { city, state } = setUp(numbers_1.MISSIONARY_FAITH_COST - 1);
            (0, chai_1.expect)(state.purchase(city)).to.equal(null);
        });
        it('should offer nothing in a city following no religion', () => {
            const { game, player, state } = setUp(numbers_1.MISSIONARY_FAITH_COST), [other, growth] = cityOf(player, 1);
            game.cities.register(other);
            game.cityGrowth.register(growth);
            (0, chai_1.expect)(state.purchase(other)).to.equal(null);
        });
        it('should offer nothing in a destroyed city', () => {
            const { player, religion, state } = setUp(numbers_1.MISSIONARY_FAITH_COST), [ruin] = cityOf(player, 3, true);
            state.pressures().add(ruin, religion, 100 * numbers_1.PRESSURE_PER_CITIZEN);
            (0, chai_1.expect)(state.purchase(ruin)).to.equal(null);
        });
        it('should list the offers of a player’s cities, and only those with one', () => {
            const { city, game, player, state } = setUp(numbers_1.MISSIONARY_FAITH_COST), [other, growth] = cityOf(player, 1);
            game.cities.register(other);
            game.cityGrowth.register(growth);
            (0, chai_1.expect)(state.purchases(player).map((purchase) => purchase.city())).to.eql([city]);
        });
        it('should offer nothing to a player who founded no religion', () => {
            const { game, state } = setUp(numbers_1.MISSIONARY_FAITH_COST), stranger = new Player_1.default(game.rules), [theirs, growth] = cityOf(stranger);
            game.cities.register(theirs);
            game.cityGrowth.register(growth);
            state.store(stranger).add(numbers_1.MISSIONARY_FAITH_COST);
            (0, chai_1.expect)(state.purchase(theirs)).to.equal(null);
        });
    });
    describe('buy', () => {
        it('should refuse an offer that has since changed, and spend nothing', () => {
            const { city, player, state } = setUp(numbers_1.MISSIONARY_FAITH_COST), stale = state.purchase(city);
            // The faith drops below the cost and comes back: a new offer.
            state.store(player).spend(1);
            (0, chai_1.expect)(state.purchase(city)).to.equal(null);
            state.store(player).add(1);
            (0, chai_1.expect)(state.buy(player, stale)).to.equal(null);
            (0, chai_1.expect)(state.store(player).value()).to.equal(numbers_1.MISSIONARY_FAITH_COST);
            (0, chai_1.expect)(state.purchase(city)).to.not.equal(stale);
        });
        it('should refuse another player, and spend nothing', () => {
            const { city, game, player, state } = setUp(numbers_1.MISSIONARY_FAITH_COST), purchase = state.purchase(city), stranger = new Player_1.default(game.rules);
            (0, chai_1.expect)(state.buy(stranger, purchase)).to.equal(null);
            (0, chai_1.expect)(state.store(player).value()).to.equal(numbers_1.MISSIONARY_FAITH_COST);
        });
    });
    describe('buy, when it goes through', () => {
        const build = Missionary_1.default.build, built = [];
        beforeEach(() => {
            built.length = 0;
            // Only where it is made: making a unit needs a world.
            Missionary_1.default.build = ((city) => {
                built.push(city);
                return { made: city };
            });
        });
        afterEach(() => {
            // Its own stub gone, it builds as `Unit` does again.
            delete Missionary_1.default.build;
            (0, chai_1.expect)(Missionary_1.default.build).to.equal(build);
        });
        it('should spend the cost, make the item in the city, and offer it afresh', () => {
            var _a;
            const { city, player, state } = setUp(numbers_1.MISSIONARY_FAITH_COST * 2 + 1), purchase = state.purchase(city), made = state.buy(player, purchase);
            (0, chai_1.expect)(made).to.eql({ made: city });
            (0, chai_1.expect)(built.map((where) => where.id())).to.eql([city.id()]);
            (0, chai_1.expect)(state.store(player).value()).to.equal(numbers_1.MISSIONARY_FAITH_COST + 1);
            // Bought once: the same offer can't be bought again, but the city is offered another, with the faith left.
            (0, chai_1.expect)(state.buy(player, purchase)).to.equal(null);
            (0, chai_1.expect)(state.store(player).value()).to.equal(numbers_1.MISSIONARY_FAITH_COST + 1);
            (0, chai_1.expect)(state.purchase(city)).to.not.equal(purchase);
            (0, chai_1.expect)((_a = state.purchase(city)) === null || _a === void 0 ? void 0 : _a.item()).to.equal(Missionary_1.default);
        });
    });
    describe('spreadsOf and pressureOf', () => {
        it('should give a Missionary its player’s spreads, with their pantheon’s, and a Great Prophet its own, each its own pressure', () => {
            const { player, state } = setUp(0), missionary = Object.assign(Object.create(Missionary_1.default.prototype), {
                player: () => player,
            }), prophet = Object.assign(Object.create(GreatProphet_1.default.prototype), {
                player: () => player,
            });
            (0, chai_1.expect)(state.spreadsOf(missionary)).to.equal(numbers_1.MISSIONARY_SPREADS);
            (0, chai_1.expect)(state.pressureOf(missionary)).to.equal(numbers_1.MISSIONARY_PRESSURE);
            (0, chai_1.expect)(state.spreadsOf(prophet)).to.equal(numbers_1.GREAT_PROPHET_SPREADS);
            // Wandering Teachers gives a Missionary more, and a Great Prophet none.
            state
                .pantheons()
                .register(new Pantheon_1.default(player, Beliefs_1.WanderingTeachers, 1, state.pantheons()));
            (0, chai_1.expect)(state.spreadsOf(missionary)).to.equal(numbers_1.MISSIONARY_SPREADS + numbers_2.WANDERING_TEACHERS_SPREADS);
            (0, chai_1.expect)(state.spreadsOf(prophet)).to.equal(numbers_1.GREAT_PROPHET_SPREADS);
            (0, chai_1.expect)(state.pressureOf(prophet)).to.equal(numbers_1.GREAT_PROPHET_PRESSURE);
        });
    });
    describe('pantheonRefusal and foundingRefusal', () => {
        // Another player, with a city, the faith they're given, and the beliefs and religions the game offers.
        const other = (faith) => {
            const context = setUp(0), { game, state } = context, player = new Player_1.default(game.rules), [city, growth] = cityOf(player);
            // Counted among the players holding a city, for how many religions the world can have.
            game.players.register(context.player, player);
            game.cities.register(city);
            game.cityGrowth.register(growth);
            game.extension(BeliefRegistry_1.pantheonBeliefs).register(Beliefs_1.WanderingTeachers);
            game.extension(ReligionRegistry_1.religions).register(TestReligion, OtherReligion);
            state.store(player).add(faith);
            return { ...context, other: player };
        };
        it('should say why a player can found neither yet: the faith', () => {
            const { other: player, state } = other(0);
            (0, chai_1.expect)(state.pantheonRefusal(player)).to.equal('faith');
            (0, chai_1.expect)(state.foundingRefusal(player)).to.equal('faith');
        });
        it('should say nothing stands in the way of a player who can found both', () => {
            const { other: player, state } = other(10000);
            (0, chai_1.expect)(state.pantheonRefusal(player)).to.equal(null);
            (0, chai_1.expect)(state.foundingRefusal(player)).to.equal(null);
            (0, chai_1.expect)(state.pantheonBeliefsFor(player)).not.to.equal(null);
            (0, chai_1.expect)(state.offerFor(player)).to.equal(OtherReligion);
        });
        it('should say a pantheon’s beliefs are all taken, and that the founder of a religion has one', () => {
            const { other: player, player: founder, state } = other(10000);
            state.store(founder).add(numbers_3.FIRST_PANTHEON_COST);
            state.foundPantheon(founder, Beliefs_1.WanderingTeachers);
            (0, chai_1.expect)(state.pantheonRefusal(player)).to.equal('none-left');
            (0, chai_1.expect)(state.pantheonRefusal(founder)).to.equal('founded');
            (0, chai_1.expect)(state.foundingRefusal(founder)).to.equal('founded');
        });
        it('should say the world has all the religions it can have', () => {
            const { game, other: player, state } = other(10000);
            // Two players with cities can have two religions, as three can: one more founded leaves none.
            (0, chai_1.expect)(state.religionsAllowed()).to.equal((0, numbers_3.maxReligions)(2));
            const third = new Player_1.default(game.rules), [city, growth] = cityOf(third);
            game.players.register(third);
            game.cities.register(city);
            game.cityGrowth.register(growth);
            state.store(third).add(10000);
            (0, chai_1.expect)((0, numbers_3.maxReligions)(3)).to.equal(2);
            state.found(third, OtherReligion, null);
            (0, chai_1.expect)(state.foundingRefusal(player)).to.equal('none-left');
            (0, chai_1.expect)(state.offerFor(player)).to.equal(null);
        });
    });
});
//# sourceMappingURL=state.test.js.map