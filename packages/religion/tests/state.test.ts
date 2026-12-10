import {
  GREAT_PROPHET_PRESSURE,
  GREAT_PROPHET_SPREADS,
  MISSIONARY_FAITH_COST,
  MISSIONARY_PRESSURE,
  MISSIONARY_SPREADS,
  PRESSURE_PER_CITIZEN,
} from '../numbers';
import City from '@civ-clone/core-city/City';
import CityGrowth from '@civ-clone/core-city-growth/CityGrowth';
import FoundedReligion from '@civ-clone/core-religion/FoundedReligion';
import Game from '@civ-clone/core-game/Game';
import GreatProphet from '../GreatProphet';
import Missionary from '../Missionary';
import Player from '@civ-clone/core-player/Player';
import Religion from '@civ-clone/core-religion/Religion';
import ReligionState from '../lib/state';
import Pantheon from '@civ-clone/core-religion/Pantheon';
import { WANDERING_TEACHERS_SPREADS } from '../numbers';
import { WanderingTeachers } from '@civ-clone/base-pantheon-beliefs/Beliefs';
import { expect } from 'chai';
import { foundedReligions } from '@civ-clone/core-religion/FoundedReligion';
import { pantheonBeliefs } from '@civ-clone/core-religion/BeliefRegistry';
import { religions } from '@civ-clone/core-religion/ReligionRegistry';
import { FIRST_PANTHEON_COST, maxReligions } from '../numbers';

class OtherReligion extends Religion {}

class TestReligion extends Religion {}

let ids = 0;

// Stand-ins for what the state reads of a city and its size: enough for the registries, which check their type.
const cityOf = (
  player: Player,
  size = 3,
  destroyed = false
): [City, CityGrowth] => {
  const id = ++ids,
    city = Object.assign(Object.create(City.prototype), {
      destroyed: (): boolean => destroyed,
      id: (): string => `City-${id}`,
      player: (): Player => player,
      tile: (): object => ({}),
    }) as City,
    growth = Object.assign(Object.create(CityGrowth.prototype), {
      city: (): City => city,
      destroyed: (): boolean => false,
      id: (): string => `CityGrowth-${id}`,
      size: (): number => size,
    }) as CityGrowth;

  return [city, growth];
};

// A game with one player who founded a religion whose holy city is their city, which follows it, and has `faith`.
const setUp = (faith: number) => {
  const game = new Game(),
    state = new ReligionState(game, () => 1),
    player = new Player(game.rules),
    [city, growth] = cityOf(player),
    founded = game.extension(foundedReligions),
    religion = new FoundedReligion(TestReligion, player, city, 1, founded);

  game.cities.register(city);
  game.cityGrowth.register(growth);
  founded.register(religion);
  // Far more than no religion's, which is as much for each citizen: its citizens all follow it.
  state.pressures().add(city, religion, 100 * PRESSURE_PER_CITIZEN);
  state.store(player).add(faith);

  return { city, game, player, religion, state };
};

describe('ReligionState', (): void => {
  describe('purchase', (): void => {
    it('should offer a Missionary in a city following its player’s religion, the same offer while it stands', (): void => {
      const { city, state } = setUp(MISSIONARY_FAITH_COST),
        purchase = state.purchase(city);

      expect(purchase?.item()).to.equal(Missionary);
      expect(purchase?.cost()).to.equal(MISSIONARY_FAITH_COST);
      expect(state.purchase(city)).to.equal(purchase);
    });

    it('should offer nothing without the faith', (): void => {
      const { city, state } = setUp(MISSIONARY_FAITH_COST - 1);

      expect(state.purchase(city)).to.equal(null);
    });

    it('should offer nothing in a city following no religion', (): void => {
      const { game, player, state } = setUp(MISSIONARY_FAITH_COST),
        [other, growth] = cityOf(player, 1);

      game.cities.register(other);
      game.cityGrowth.register(growth);

      expect(state.purchase(other)).to.equal(null);
    });

    it('should offer nothing in a destroyed city', (): void => {
      const { player, religion, state } = setUp(MISSIONARY_FAITH_COST),
        [ruin] = cityOf(player, 3, true);

      state.pressures().add(ruin, religion, 100 * PRESSURE_PER_CITIZEN);

      expect(state.purchase(ruin)).to.equal(null);
    });

    it('should list the offers of a player’s cities, and only those with one', (): void => {
      const { city, game, player, state } = setUp(MISSIONARY_FAITH_COST),
        [other, growth] = cityOf(player, 1);

      game.cities.register(other);
      game.cityGrowth.register(growth);

      expect(state.purchases(player).map((purchase) => purchase.city())).to.eql(
        [city]
      );
    });

    it('should offer nothing to a player who founded no religion', (): void => {
      const { game, state } = setUp(MISSIONARY_FAITH_COST),
        stranger = new Player(game.rules),
        [theirs, growth] = cityOf(stranger);

      game.cities.register(theirs);
      game.cityGrowth.register(growth);
      state.store(stranger).add(MISSIONARY_FAITH_COST);

      expect(state.purchase(theirs)).to.equal(null);
    });
  });

  describe('buy', (): void => {
    it('should refuse an offer that has since changed, and spend nothing', (): void => {
      const { city, player, state } = setUp(MISSIONARY_FAITH_COST),
        stale = state.purchase(city)!;

      // The faith drops below the cost and comes back: a new offer.
      state.store(player).spend(1);
      expect(state.purchase(city)).to.equal(null);
      state.store(player).add(1);

      expect(state.buy(player, stale)).to.equal(null);
      expect(state.store(player).value()).to.equal(MISSIONARY_FAITH_COST);
      expect(state.purchase(city)).to.not.equal(stale);
    });

    it('should refuse another player, and spend nothing', (): void => {
      const { city, game, player, state } = setUp(MISSIONARY_FAITH_COST),
        purchase = state.purchase(city)!,
        stranger = new Player(game.rules);

      expect(state.buy(stranger, purchase)).to.equal(null);
      expect(state.store(player).value()).to.equal(MISSIONARY_FAITH_COST);
    });
  });

  describe('buy, when it goes through', (): void => {
    const build = Missionary.build,
      built: City[] = [];

    beforeEach((): void => {
      built.length = 0;
      // Only where it is made: making a unit needs a world.
      Missionary.build = ((city: City) => {
        built.push(city);

        return { made: city };
      }) as unknown as typeof Missionary.build;
    });

    afterEach((): void => {
      // Its own stub gone, it builds as `Unit` does again.
      delete (Missionary as { build?: unknown }).build;
      expect(Missionary.build).to.equal(build);
    });

    it('should spend the cost, make the item in the city, and offer it afresh', (): void => {
      const { city, player, state } = setUp(MISSIONARY_FAITH_COST * 2 + 1),
        purchase = state.purchase(city)!,
        made = state.buy(player, purchase);

      expect(made).to.eql({ made: city });
      expect(built.map((where) => where.id())).to.eql([city.id()]);
      expect(state.store(player).value()).to.equal(MISSIONARY_FAITH_COST + 1);

      // Bought once: the same offer can't be bought again, but the city is offered another, with the faith left.
      expect(state.buy(player, purchase)).to.equal(null);
      expect(state.store(player).value()).to.equal(MISSIONARY_FAITH_COST + 1);
      expect(state.purchase(city)).to.not.equal(purchase);
      expect(state.purchase(city)?.item()).to.equal(Missionary);
    });
  });

  describe('spreadsOf and pressureOf', (): void => {
    it('should give a Missionary its player’s spreads, with their pantheon’s, and a Great Prophet its own, each its own pressure', (): void => {
      const { player, state } = setUp(0),
        missionary = Object.assign(Object.create(Missionary.prototype), {
          player: (): Player => player,
        }) as Missionary,
        prophet = Object.assign(Object.create(GreatProphet.prototype), {
          player: (): Player => player,
        }) as GreatProphet;

      expect(state.spreadsOf(missionary)).to.equal(MISSIONARY_SPREADS);
      expect(state.pressureOf(missionary)).to.equal(MISSIONARY_PRESSURE);
      expect(state.spreadsOf(prophet)).to.equal(GREAT_PROPHET_SPREADS);

      // Wandering Teachers gives a Missionary more, and a Great Prophet none.
      state
        .pantheons()
        .register(
          new Pantheon(player, WanderingTeachers, 1, state.pantheons())
        );

      expect(state.spreadsOf(missionary)).to.equal(
        MISSIONARY_SPREADS + WANDERING_TEACHERS_SPREADS
      );
      expect(state.spreadsOf(prophet)).to.equal(GREAT_PROPHET_SPREADS);
      expect(state.pressureOf(prophet)).to.equal(GREAT_PROPHET_PRESSURE);
    });
  });

  describe('pantheonRefusal and foundingRefusal', (): void => {
    // Another player, with a city, the faith they're given, and the beliefs and religions the game offers.
    const other = (faith: number) => {
      const context = setUp(0),
        { game, state } = context,
        player = new Player(game.rules),
        [city, growth] = cityOf(player);

      // Counted among the players holding a city, for how many religions the world can have.
      game.players.register(context.player, player);
      game.cities.register(city);
      game.cityGrowth.register(growth);
      game.extension(pantheonBeliefs).register(WanderingTeachers);
      game.extension(religions).register(TestReligion, OtherReligion);
      state.store(player).add(faith);

      return { ...context, other: player };
    };

    it('should say why a player can found neither yet: the faith', (): void => {
      const { other: player, state } = other(0);

      expect(state.pantheonRefusal(player)).to.equal('faith');
      expect(state.foundingRefusal(player)).to.equal('faith');
    });

    it('should say nothing stands in the way of a player who can found both', (): void => {
      const { other: player, state } = other(10_000);

      expect(state.pantheonRefusal(player)).to.equal(null);
      expect(state.foundingRefusal(player)).to.equal(null);
      expect(state.pantheonBeliefsFor(player)).not.to.equal(null);
      expect(state.offerFor(player)).to.equal(OtherReligion);
    });

    it('should say a pantheon’s beliefs are all taken, and that the founder of a religion has one', (): void => {
      const { other: player, player: founder, state } = other(10_000);

      state.store(founder).add(FIRST_PANTHEON_COST);
      state.foundPantheon(founder, WanderingTeachers);

      expect(state.pantheonRefusal(player)).to.equal('none-left');
      expect(state.pantheonRefusal(founder)).to.equal('founded');
      expect(state.foundingRefusal(founder)).to.equal('founded');
    });

    it('should say the world has all the religions it can have', (): void => {
      const { game, other: player, state } = other(10_000);

      // Two players with cities can have two religions, as three can: one more founded leaves none.
      expect(state.religionsAllowed()).to.equal(maxReligions(2));

      const third = new Player(game.rules),
        [city, growth] = cityOf(third);

      game.players.register(third);
      game.cities.register(city);
      game.cityGrowth.register(growth);
      state.store(third).add(10_000);
      expect(maxReligions(3)).to.equal(2);
      state.found(third, OtherReligion, null);

      expect(state.foundingRefusal(player)).to.equal('none-left');
      expect(state.offerFor(player)).to.equal(null);
    });
  });
});
