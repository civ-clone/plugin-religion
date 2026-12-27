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
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import FoundedReligion from '@civ-clone/core-religion/FoundedReligion';
import FaithPrice from '../Rules/FaithPrice';
import FoundsReligions from '@civ-clone/core-religion/Rules/FoundsReligions';
import Game from '@civ-clone/core-game/Game';
import GreatProphet from '../GreatProphet';
import Missionary from '../Missionary';
import Player from '@civ-clone/core-player/Player';
import Religion from '@civ-clone/core-religion/Religion';
import ReligionState from '../lib/state';
import Pantheon from '@civ-clone/core-religion/Pantheon';
import { WANDERING_TEACHERS_SPREADS } from '../numbers';
import { WanderingTeachersBelief } from '@civ-clone/base-pantheon-beliefs/Beliefs';
import { expect } from 'chai';
import { foundedReligions } from '@civ-clone/core-religion/FoundedReligion';
import { pantheonBeliefs } from '@civ-clone/core-religion/BeliefRegistry';
import { religions } from '@civ-clone/core-religion/ReligionRegistry';
import {
  FIRST_FOUNDING_COST,
  NEXT_FOUNDING_COST,
  FIRST_PANTHEON_COST,
  NEXT_PANTHEON_COST,
  maxReligions,
} from '../numbers';
import Barbarian from '@civ-clone/base-civilization-barbarian/Barbarian';
import HeldBelief, {
  heldBeliefs as heldBeliefsOf,
} from '@civ-clone/core-religion/HeldBelief';
import { HearthSpiritsBelief } from '@civ-clone/base-pantheon-beliefs/Beliefs';
import {
  DevotionBelief,
  FervourBelief,
  PilgrimRoadsBelief,
  SanctuaryBelief,
} from '@civ-clone/base-religion-beliefs/Beliefs';
import { keysChanged } from '@civ-clone/core-registry/keysChanged';
import { religionBeliefs } from '@civ-clone/core-religion/BeliefRegistry';

class OtherReligion extends Religion {}

class TestReligion extends Religion {}

class ThirdReligion extends Religion {}

class FourthReligion extends Religion {}

let ids = 0;

// Stand-ins for what the state reads of a city and its size: enough for the registries, which check their type.
const cityOf = (
  player: Player,
  size = 3,
  destroyed = false
): [City & { take(by: Player): void }, CityGrowth] => {
  const id = ++ids,
    owner = { player },
    city = Object.assign(Object.create(City.prototype), {
      destroyed: (): boolean => destroyed,
      id: (): string => `City-${id}`,
      player: (): Player => owner.player,
      // As a capture does: the registries index cities by owner.
      take: (by: Player): void => {
        owner.player = by;
        keysChanged(city);
      },
      tile: (): object => ({}),
    }) as City & { take(by: Player): void },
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
  describe('price', (): void => {
    // One player pays `ratio` of every price, as a computer player does by the difficulty.
    const pays = (game: Game, payer: Player, ratio: number): void =>
      game.rules.register(
        new FaithPrice(
          `test:faith-price/${++ids}`,
          new Criterion(
            (_: number, player: Player): boolean => player === payer
          ),
          new Effect((): number => ratio)
        )
      );

    it('should be what’s listed with no rule, and for a player none is for', (): void => {
      const { game, player, state } = setUp(0),
        other = new Player(game.rules);

      expect(state.price(player, Missionary, 60)).to.equal(60);

      pays(game, other, 1.6);

      expect(state.price(player, Missionary, 60)).to.equal(60);
      expect(state.price(other, Missionary, 60)).to.equal(96);
    });

    it('should multiply by every rule’s, rounded to whole faith', (): void => {
      const { game, player, state } = setUp(0);

      pays(game, player, 1.4);
      pays(game, player, 0.5);

      expect(state.price(player, Missionary, 15)).to.equal(11);
    });

    it('should be every faith price’s, for that player alone', (): void => {
      const { game, player, state } = setUp(0),
        other = new Player(game.rules);

      pays(game, player, 0.8);

      expect([
        state.pantheonCost(player),
        state.foundingCost(player),
        state.missionaryFaithCost(player),
        state.greatProphetFaith(player),
      ]).to.eql([8, 200, 48, 160]);
      expect([
        state.pantheonCost(other),
        state.foundingCost(other),
        state.missionaryFaithCost(other),
        state.greatProphetFaith(other),
      ]).to.eql([10, 250, 60, 200]);
      // What a goody hut gives, whoever finds it.
      expect(state.listedPantheonCost()).to.equal(10);
    });

    it('should offer, and charge, what a player can only afford at their own price', (): void => {
      const { city, game, player, state } = setUp(48);

      expect(state.purchase(city)).to.equal(null);

      pays(game, player, 0.8);

      const purchase = state.purchase(city);

      expect(purchase?.cost()).to.equal(48);

      Missionary.build = (() => ({})) as unknown as typeof Missionary.build;

      try {
        expect(state.buy(player, purchase!)).not.to.equal(null);
      } finally {
        delete (Missionary as { build?: unknown }).build;
      }

      expect(state.store(player).value()).to.equal(0);
    });

    it('should not offer what a player can only afford at the listed price', (): void => {
      const { city, game, player, state } = setUp(MISSIONARY_FAITH_COST);

      pays(game, player, 1.6);

      expect(state.purchase(city)).to.equal(null);
    });
  });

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

      // With the faith: refused for not holding the city alone.
      state.store(stranger).add(MISSIONARY_FAITH_COST);

      expect(state.buy(stranger, purchase)).to.equal(null);
      expect(state.store(player).value()).to.equal(MISSIONARY_FAITH_COST);
      expect(state.store(stranger).value()).to.equal(MISSIONARY_FAITH_COST);
      expect(state.purchase(city)).to.equal(purchase);
    });

    it('should refuse a city taken since, to its old player and its new, and spend nothing', (): void => {
      const { city, game, player, state } = setUp(MISSIONARY_FAITH_COST),
        purchase = state.purchase(city)!,
        taker = new Player(game.rules);

      state.store(taker).add(MISSIONARY_FAITH_COST);
      city.take(taker);

      expect(state.buy(player, purchase)).to.equal(null);
      expect(state.buy(taker, purchase)).to.equal(null);
      expect(state.store(player).value()).to.equal(MISSIONARY_FAITH_COST);
      expect(state.store(taker).value()).to.equal(MISSIONARY_FAITH_COST);
    });

    it('should refuse a city that no longer follows the religion, and spend nothing', (): void => {
      const { city, game, player, state } = setUp(MISSIONARY_FAITH_COST),
        purchase = state.purchase(city)!,
        rival = new FoundedReligion(
          OtherReligion,
          new Player(game.rules),
          cityOf(player)[0],
          1,
          game.extension(foundedReligions)
        );

      // Far more of another's than of its own: it follows the other now.
      state.pressures().add(city, rival, 10_000 * PRESSURE_PER_CITIZEN);

      expect(state.majority(city)).to.equal(rival);
      expect(state.buy(player, purchase)).to.equal(null);
      expect(state.store(player).value()).to.equal(MISSIONARY_FAITH_COST);
    });

    it('should refuse an offer once the faith has run short, and spend nothing', (): void => {
      const { city, player, state } = setUp(MISSIONARY_FAITH_COST),
        purchase = state.purchase(city)!;

      state.store(player).spend(1);

      expect(state.buy(player, purchase)).to.equal(null);
      expect(state.store(player).value()).to.equal(MISSIONARY_FAITH_COST - 1);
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
          new Pantheon(player, WanderingTeachersBelief, 1, state.pantheons())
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
      game.extension(pantheonBeliefs).register(WanderingTeachersBelief);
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
      state.foundPantheon(founder, WanderingTeachersBelief);

      expect(state.pantheonRefusal(player)).to.equal('none-left');
      expect(state.pantheonRefusal(founder)).to.equal('founded');
      expect(state.foundingRefusal(founder)).to.equal('founded');
    });

    it('should say the world has all the religions it can have', (): void => {
      const { game, other: player, state } = other(10_000);

      // Two players with cities can have two religions, and four can have three: with two more players, two more
      //  founded leave none, though a religion is left unfounded.
      expect(state.religionsAllowed()).to.equal(maxReligions(2));

      const third = new Player(game.rules),
        fourth = new Player(game.rules);

      [third, fourth].forEach((another) => {
        const [city, growth] = cityOf(another);

        game.players.register(another);
        game.cities.register(city);
        game.cityGrowth.register(growth);
        state.store(another).add(10_000);
      });
      game.extension(religions).register(ThirdReligion, FourthReligion);
      expect(state.religionsAllowed()).to.equal(maxReligions(4));
      expect(maxReligions(4)).to.equal(3);
      expect(state.found(third, OtherReligion, null)).not.to.equal(null);
      expect(state.found(fourth, ThirdReligion, null)).not.to.equal(null);

      expect(state.founded().byReligion(FourthReligion)).to.equal(null);
      expect(state.foundingRefusal(player)).to.equal('none-left');
      expect(state.offerFor(player)).to.equal(null);
    });
  });
  describe('pantheons', (): void => {
    // Two players with a city each, one with `faith` and the other with plenty, and two pantheon beliefs to found on.
    const pantheonsFor = (faith: number) => {
      const context = setUp(0),
        { game, player, state } = context,
        other = new Player(game.rules),
        [city, growth] = cityOf(other);

      game.cities.register(city);
      game.cityGrowth.register(growth);
      game
        .extension(pantheonBeliefs)
        .register(WanderingTeachersBelief, HearthSpiritsBelief);
      state.store(player).add(faith);
      state.store(other).add(10_000);

      return { ...context, other };
    };

    it('should cost more for each pantheon founded in the world', (): void => {
      const { other, player, state } = pantheonsFor(10_000);

      expect(state.pantheonCost(player)).to.equal(FIRST_PANTHEON_COST);

      state.foundPantheon(player, WanderingTeachersBelief);

      expect(state.pantheonCost(player)).to.equal(
        FIRST_PANTHEON_COST + NEXT_PANTHEON_COST
      );

      state.foundPantheon(other, HearthSpiritsBelief);

      expect(state.pantheonCost(player)).to.equal(
        FIRST_PANTHEON_COST + 2 * NEXT_PANTHEON_COST
      );
    });

    it('should spend the cost, and refuse a second pantheon', (): void => {
      const { player, state } = pantheonsFor(FIRST_PANTHEON_COST * 3);

      expect(state.foundPantheon(player, WanderingTeachersBelief)).not.to.equal(
        null
      );
      expect(state.belief(player)).to.equal(WanderingTeachersBelief);
      expect(state.store(player).value()).to.equal(FIRST_PANTHEON_COST * 2);
      expect(state.foundPantheon(player, HearthSpiritsBelief)).to.equal(null);
      expect(state.belief(player)).to.equal(WanderingTeachersBelief);
      expect(state.store(player).value()).to.equal(FIRST_PANTHEON_COST * 2);
    });

    it('should offer no belief another player’s pantheon holds, and refuse it', (): void => {
      const { other, player, state } = pantheonsFor(10_000);

      state.foundPantheon(other, WanderingTeachersBelief);

      expect(state.pantheonBeliefsFor(player)).to.eql([HearthSpiritsBelief]);
      expect(state.foundPantheon(player, WanderingTeachersBelief)).to.equal(
        null
      );
      expect(state.store(player).value()).to.equal(10_000);
      expect(
        state.pantheons().byBelief(WanderingTeachersBelief).length
      ).to.equal(1);
    });

    it('should refuse a pantheon without the faith, and spend nothing', (): void => {
      const { player, state } = pantheonsFor(FIRST_PANTHEON_COST - 1);

      expect(state.pantheonBeliefsFor(player)).to.equal(null);
      expect(state.pantheonOffer(player)).to.equal(null);
      expect(state.foundPantheon(player, WanderingTeachersBelief)).to.equal(
        null
      );
      expect(state.store(player).value()).to.equal(FIRST_PANTHEON_COST - 1);
      expect(state.pantheons().length).to.equal(0);
    });

    it('should keep the same offer while its beliefs and cost stay, and make another once they change', (): void => {
      const { other, player, state } = pantheonsFor(10_000),
        offer = state.pantheonOffer(player)!;

      expect(offer.beliefs()).to.eql([
        WanderingTeachersBelief,
        HearthSpiritsBelief,
      ]);
      expect(offer.cost()).to.equal(FIRST_PANTHEON_COST);
      expect(state.pantheonOffer(player)).to.equal(offer);

      state.foundPantheon(other, WanderingTeachersBelief);

      const changed = state.pantheonOffer(player)!;

      expect(changed).not.to.equal(offer);
      expect(changed.beliefs()).to.eql([HearthSpiritsBelief]);
      expect(changed.cost()).to.equal(FIRST_PANTHEON_COST + NEXT_PANTHEON_COST);
      expect(state.pantheonOffer(player)).to.equal(changed);
    });
  });

  describe('found', (): void => {
    // Another player, with a city and the faith to found, and two religion beliefs to found with.
    const founding = () => {
      const context = setUp(0),
        { game, state } = context,
        other = new Player(game.rules),
        [city, growth] = cityOf(other);

      game.players.register(context.player, other);
      game.cities.register(city);
      game.cityGrowth.register(growth);
      game.extension(religions).register(TestReligion, OtherReligion);
      game
        .extension(religionBeliefs)
        .register(DevotionBelief, PilgrimRoadsBelief, FervourBelief);
      state.store(other).add(FIRST_FOUNDING_COST * 10);

      return { ...context, holyCity: city, other };
    };

    it('should found with a founder and a follower belief left, holding them, spending the cost and converting the holy city', (): void => {
      const { holyCity, other, state } = founding(),
        cost = state.foundingCost(other),
        founded = state.found(other, OtherReligion, [
          PilgrimRoadsBelief,
          DevotionBelief,
        ])!;

      expect(founded.religion()).to.equal(OtherReligion);
      expect(founded.holyCity()).to.equal(holyCity);
      expect(state.holds(founded, PilgrimRoadsBelief)).to.equal(true);
      expect(state.holds(founded, DevotionBelief)).to.equal(true);
      // The enhancer is left for enhancing: founding is never offered it.
      expect(state.religionBeliefsLeft()).to.eql([FervourBelief]);
      expect(state.foundingBeliefsLeft()).to.eql([]);
      expect(state.store(other).value()).to.equal(
        FIRST_FOUNDING_COST * 10 - cost
      );
      expect(state.majority(holyCity)).to.equal(founded);
    });

    it('should found any religion not yet founded, not only the first', (): void => {
      const { game, other, state } = founding();

      game.extension(religions).register(ThirdReligion);

      expect(state.religionsFor(other)).to.eql([OtherReligion, ThirdReligion]);
      expect(state.offerFor(other)).to.equal(OtherReligion);

      const founded = state.found(other, ThirdReligion, [
        DevotionBelief,
        PilgrimRoadsBelief,
      ])!;

      expect(founded.religion()).to.equal(ThirdReligion);
      expect(state.founded().byReligion(OtherReligion)).to.equal(null);
    });

    it('should refuse no belief while beliefs are left, one kind alone, a belief not offered, an enhancer, a religion founded and one the game hasn’t', (): void => {
      const { other, state } = founding(),
        both = [PilgrimRoadsBelief, DevotionBelief];

      expect(state.found(other, OtherReligion, null)).to.equal(null);
      expect(state.found(other, OtherReligion, DevotionBelief)).to.equal(null);
      expect(
        state.found(other, OtherReligion, [PilgrimRoadsBelief, SanctuaryBelief])
      ).to.equal(null);
      expect(
        state.found(other, OtherReligion, [...both, FervourBelief])
      ).to.equal(null);
      // Founded already, by the first player.
      expect(state.found(other, TestReligion, both)).to.equal(null);
      // Not among the game's religions.
      expect(state.found(other, ThirdReligion, both)).to.equal(null);
      expect(state.founded().byFounder(other)).to.equal(null);
      expect(state.store(other).value()).to.equal(FIRST_FOUNDING_COST * 10);
    });

    it('should refuse a belief another religion holds', (): void => {
      const { other, religion, state } = founding(),
        held = state.heldBeliefs();

      held.register(new HeldBelief(religion, DevotionBelief, held));

      expect(state.foundingBeliefsLeft()).to.eql([PilgrimRoadsBelief]);
      expect(
        state.found(other, OtherReligion, [PilgrimRoadsBelief, DevotionBelief])
      ).to.equal(null);
      expect(state.store(other).value()).to.equal(FIRST_FOUNDING_COST * 10);
    });

    it('should found with no belief once none is left to found with, and refuse one then', (): void => {
      const { game, other, religion, state } = founding(),
        held = state.heldBeliefs();

      held.register(
        new HeldBelief(religion, DevotionBelief, held),
        new HeldBelief(religion, PilgrimRoadsBelief, held)
      );

      expect(state.foundingBeliefsLeft()).to.eql([]);
      expect(state.found(other, OtherReligion, DevotionBelief)).to.equal(null);
      expect(state.found(other, OtherReligion, null)).not.to.equal(null);
      expect(
        game
          .extension(heldBeliefsOf)
          .byReligion(state.founded().byFounder(other)!)
      ).to.eql([]);
    });
  });

  describe('offer', (): void => {
    // Four players holding a city, the first of whom founded TestReligion: room for two more religions, with three left
    //  to found and two religion beliefs to found with.
    const offering = () => {
      const context = setUp(0),
        { game, state } = context,
        [other, third, fourth] = [
          new Player(game.rules),
          new Player(game.rules),
          new Player(game.rules),
        ];

      [other, third, fourth].forEach((player) => {
        const [city, growth] = cityOf(player);

        game.cities.register(city);
        game.cityGrowth.register(growth);
        state.store(player).add(FIRST_FOUNDING_COST * 10);
      });
      game.players.register(context.player, other, third, fourth);
      game
        .extension(religions)
        .register(TestReligion, OtherReligion, ThirdReligion, FourthReligion);
      game
        .extension(religionBeliefs)
        .register(DevotionBelief, PilgrimRoadsBelief, FervourBelief);

      return { ...context, other, third };
    };

    it('should offer every religion not yet founded, in the game’s order, at the cost, with the beliefs left', (): void => {
      const { other, state } = offering(),
        offer = state.offer(other)!;

      expect(offer.religions()).to.eql([
        OtherReligion,
        ThirdReligion,
        FourthReligion,
      ]);
      expect(offer.religion()).to.equal(OtherReligion);
      expect(offer.religionNamed('FourthReligion')).to.equal(FourthReligion);
      expect(offer.religionNamed('TestReligion')).to.equal(null);
      expect(offer.cost()).to.equal(state.foundingCost(other));
      // Not the enhancer, which comes with enhancing: a founder and a follower, one of each.
      expect(offer.beliefs()).to.eql([DevotionBelief, PilgrimRoadsBelief]);
      expect(offer.picks()).to.eql(['founder', 'follower']);
    });

    it('should keep the same offer while it stands, and make another once another player founds', (): void => {
      const { other, state, third } = offering(),
        offer = state.offer(other)!;

      expect(state.offer(other)).to.equal(offer);
      expect(
        state.found(third, ThirdReligion, [DevotionBelief, PilgrimRoadsBelief])
      ).not.to.equal(null);

      const changed = state.offer(other)!;

      expect(state.religionsLeft()).to.equal(1);
      expect(changed).not.to.equal(offer);
      expect(changed.religions()).to.eql([OtherReligion, FourthReligion]);
      expect(changed.beliefs()).to.eql([]);
      expect(state.offer(other)).to.equal(changed);
    });
  });

  describe('refusals for a player who can’t found', (): void => {
    it('should say a player holding no city has none, and offer them nothing', (): void => {
      const { game, player, state } = setUp(0),
        homeless = new Player(game.rules);

      game.players.register(player, homeless);
      // Two more players holding a city, so the world has room for another religion.
      [new Player(game.rules), new Player(game.rules)].forEach((another) => {
        const [theirs, theirGrowth] = cityOf(another);

        game.players.register(another);
        game.cities.register(theirs);
        game.cityGrowth.register(theirGrowth);
      });
      game.extension(pantheonBeliefs).register(WanderingTeachersBelief);
      game.extension(religions).register(TestReligion, OtherReligion);
      state.store(homeless).add(10_000);

      expect(state.religionsLeft()).to.equal(1);

      expect(state.pantheonRefusal(homeless)).to.equal('no-city');
      expect(state.foundingRefusal(homeless)).to.equal('no-city');
      expect(state.pantheonBeliefsFor(homeless)).to.equal(null);
      expect(state.offerFor(homeless)).to.equal(null);
    });

    it('should say the barbarians found nothing, offer them nothing, and not count them among the players', (): void => {
      const { game, player, state } = setUp(0),
        barbarian = new Player(game.rules),
        [city, growth] = cityOf(barbarian);

      barbarian.setCivilization(
        Object.create(Barbarian.prototype) as Barbarian
      );
      game.players.register(player, barbarian);
      game.cities.register(city);
      game.cityGrowth.register(growth);
      // Another player holding a city: two players, an even number, so that counting the barbarians too would make room
      //  for another religion.
      [new Player(game.rules)].forEach((another) => {
        const [theirs, theirGrowth] = cityOf(another);

        game.players.register(another);
        game.cities.register(theirs);
        game.cityGrowth.register(theirGrowth);
      });
      game.extension(pantheonBeliefs).register(WanderingTeachersBelief);
      game
        .extension(religions)
        .register(TestReligion, OtherReligion, ThirdReligion);
      state.store(barbarian).add(10_000);

      // Two players and the barbarians, who aren't counted: room for one more religion, not two.
      expect(maxReligions(3)).to.equal(maxReligions(2) + 1);
      expect(state.religionsAllowed()).to.equal(maxReligions(2));
      expect(state.religionsLeft()).to.equal(1);
      expect(state.pantheonRefusal(barbarian)).to.equal('barbarian');
      expect(state.foundingRefusal(barbarian)).to.equal('barbarian');
      expect(state.pantheonBeliefsFor(barbarian)).to.equal(null);
      expect(state.pantheonOffer(barbarian)).to.equal(null);
      expect(state.offerFor(barbarian)).to.equal(null);
      expect(state.offer(barbarian)).to.equal(null);
    });

    describe('with players a rule says found none', (): void => {
      // Three civilizations and three players who found none, all with a city and faith to spare: the first
      //  civilization has founded a religion.
      const world = () => {
        const { game, player, state } = setUp(0),
          [second, third, ...none] = Array.from(
            { length: 5 },
            () => new Player(game.rules)
          );

        [second, third, ...none].forEach((other) => {
          const [city, growth] = cityOf(other);

          game.cities.register(city);
          game.cityGrowth.register(growth);
          state.store(other).add(10_000);
        });
        game.players.register(player, second, third, ...none);
        game.extension(pantheonBeliefs).register(WanderingTeachersBelief);
        game
          .extension(religions)
          .register(TestReligion, OtherReligion, ThirdReligion, FourthReligion);

        return {
          game,
          none,
          say: () =>
            game.rules.register(
              new FoundsReligions(
                new Criterion((asked: Player) => none.includes(asked)),
                new Effect(() => false)
              )
            ),
          second,
          state,
          third,
        };
      };

      it('should offer them nothing, and refuse them if they ask', (): void => {
        const { none, say, second, state } = world(),
          [cityState] = none;

        expect(state.foundsReligions(cityState)).to.equal(true);

        say();

        expect(state.foundsReligions(cityState)).to.equal(false);
        expect(state.foundsReligions(second)).to.equal(true);
        expect(state.pantheonRefusal(cityState)).to.equal('not-a-founder');
        expect(state.foundingRefusal(cityState)).to.equal('not-a-founder');
        expect(state.pantheonBeliefsFor(cityState)).to.equal(null);
        expect(state.pantheonOffer(cityState)).to.equal(null);
        expect(state.offer(cityState)).to.equal(null);
        expect(
          state.foundPantheon(cityState, WanderingTeachersBelief)
        ).to.equal(null);
        expect(state.found(cityState, OtherReligion, null)).to.equal(null);
        expect(state.founded().length).to.equal(1);
      });

      it('should not count them towards how many religions the world can have', (): void => {
        const { say, state } = world();

        expect(state.religionsAllowed()).to.equal(maxReligions(6));

        say();

        expect(maxReligions(3)).to.be.lessThan(maxReligions(6));
        expect(state.religionsAllowed()).to.equal(maxReligions(3));
        expect(state.religionsLeft()).to.equal(maxReligions(3) - 1);
      });

      it('should leave the others their places where one founded a religion before the rule', (): void => {
        const { none, say, second, state, third } = world();

        const cost = state.pantheonCost(second);

        expect(state.found(none[0], OtherReligion, null)).not.to.equal(null);
        expect(
          state.foundPantheon(none[0], WanderingTeachersBelief)
        ).not.to.equal(null);
        expect(state.pantheonCost(second)).to.be.greaterThan(cost);

        say();

        expect(state.pantheonCost(second)).to.equal(cost);

        // Its religion stays, over and above the three civilizations' own.
        expect(state.founded().length).to.equal(2);
        expect(state.religionsAllowed()).to.equal(maxReligions(3) + 1);
        expect(state.religionsLeft()).to.equal(2);
        // Nor does it make the next dearer: one civilization has founded.
        expect(state.foundingCost(second)).to.equal(
          FIRST_FOUNDING_COST + NEXT_FOUNDING_COST
        );
        expect(state.found(second, ThirdReligion, null)).not.to.equal(null);
        expect(state.found(third, FourthReligion, null)).not.to.equal(null);
        expect(state.religionsLeft()).to.equal(0);
      });
    });

    it('should say the world has all the religions it can have, with religions still unfounded', (): void => {
      const { game, player, state } = setUp(0),
        players = [
          player,
          new Player(game.rules),
          new Player(game.rules),
          new Player(game.rules),
        ];

      players.slice(1).forEach((other) => {
        const [city, growth] = cityOf(other);

        game.cities.register(city);
        game.cityGrowth.register(growth);
        state.store(other).add(10_000);
      });
      game.players.register(...players);
      game
        .extension(religions)
        .register(TestReligion, OtherReligion, ThirdReligion, FourthReligion);

      // Four players holding a city can have three religions: the first player's, and two more.
      expect(state.religionsAllowed()).to.equal(3);
      expect(state.found(players[1], OtherReligion, null)).not.to.equal(null);
      expect(state.found(players[2], ThirdReligion, null)).not.to.equal(null);

      expect(state.foundingRefusal(players[3])).to.equal('none-left');
      expect(state.offerFor(players[3])).to.equal(null);
      expect(state.religionsLeft()).to.equal(0);
      expect(
        game
          .extension(religions)
          .entries()
          .filter((religion) => state.founded().byReligion(religion) === null)
      ).to.eql([FourthReligion]);
    });
  });

  describe('maxReligions', (): void => {
    it('should be half the players, rounded up, and one more', (): void => {
      expect([1, 2, 3, 4, 5, 6, 7, 8, 10, 12].map(maxReligions)).to.eql([
        2, 2, 3, 3, 4, 4, 5, 5, 6, 7,
      ]);
    });
  });
});
