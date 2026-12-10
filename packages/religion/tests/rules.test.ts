import {
  CATHEDRAL_FAITH,
  GREAT_PROPHET_FAITH,
  SHRINE_FAITH,
  TEMPLE_FAITH,
} from '../numbers';
import BuildRule from '@civ-clone/core-city-build/Rules/Build';
import Captured from '@civ-clone/core-city/Rules/Captured';
import City from '@civ-clone/core-city/City';
import Cathedral from '@civ-clone/base-city-improvement-cathedral/Cathedral';
import CityGrowth from '@civ-clone/core-city-growth/CityGrowth';
import CityYield from '@civ-clone/core-city/Rules/Yield';
import Faith from '@civ-clone/base-yield-faith/Faith';
import FoundedReligion from '@civ-clone/core-religion/FoundedReligion';
import Game from '@civ-clone/core-game/Game';
import GreatProphet from '../GreatProphet';
import Pantheon from '@civ-clone/core-religion/Pantheon';
import Player from '@civ-clone/core-player/Player';
import Religion from '@civ-clone/core-religion/Religion';
import ReligionState from '../lib/state';
import Rule from '@civ-clone/core-rule/Rule';
import Shrine from '../Shrine';
import Temple from '@civ-clone/base-city-improvement-temple/Temple';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Unit from '@civ-clone/core-unit/Unit';
import { WanderingTeachers } from '@civ-clone/base-pantheon-beliefs/Beliefs';
import { expect } from 'chai';
import { keysChanged } from '@civ-clone/core-registry/keysChanged';
import { foundedReligions } from '@civ-clone/core-religion/FoundedReligion';
import register from '../registerRules';
import { stateOf } from '../lib/state';

class TestReligion extends Religion {}

let ids = 0;

// Stand-ins for what the rules read of a city, its owner and its size: enough for the registries, which check type.
const cityOf = (
  player: Player,
  size = 3
): City & { destroy(): void; take(by: Player): void } => {
  const id = ++ids,
    tile = {},
    state = { destroyed: false, player },
    city = Object.assign(Object.create(City.prototype), {
      destroy: (): void => {
        state.destroyed = true;
      },
      destroyed: (): boolean => state.destroyed,
      id: (): string => `City-${id}`,
      player: (): Player => state.player,
      // As a capture does: the registries index cities by owner.
      take: (by: Player): void => {
        state.player = by;
        keysChanged(city);
      },
      tile: (): object => tile,
    }),
    growth = Object.assign(Object.create(CityGrowth.prototype), {
      city: (): City => city,
      destroyed: (): boolean => false,
      id: (): string => `CityGrowth-${id}`,
      size: (): number => size,
    }) as CityGrowth;

  return Object.assign(city, { growth });
};

const setUp = () => {
  const game = new Game();

  register(game);

  const state = stateOf(game) as ReligionState,
    player = new Player(game.rules),
    add = (city: City): void => {
      game.cities.register(city);
      game.cityGrowth.register(
        (city as unknown as { growth: CityGrowth }).growth
      );
    },
    rule = <T extends Rule<any, any>>(
      Type: new (...args: any[]) => T,
      id: string
    ): T => game.rules.get(Type).find((rule) => rule.id() === id) as T;

  return { add, game, player, rule, state };
};

describe('religion rules', (): void => {
  describe('the Shrine', (): void => {
    it('should be built only by a player with a pantheon', (): void => {
      const { add, player, rule, state } = setUp(),
        city = cityOf(player),
        build = rule(BuildRule, 'religion:city/build/shrine-needs-a-pantheon');

      add(city);

      const without = build.process(city, Shrine) as {
        validate(): boolean;
      };

      expect(without.validate()).to.equal(false);

      state
        .pantheons()
        .register(
          new Pantheon(player, WanderingTeachers, 1, state.pantheons())
        );

      const withIt = build.process(city, Shrine) as { validate(): boolean };

      expect(withIt.validate()).to.equal(true);
    });

    it('should gather faith in its city while it stands, and be lost when the city is taken', (): void => {
      const { add, game, player, rule } = setUp(),
        city = cityOf(player),
        faith = rule(CityYield, 'religion:city/yield/shrine'),
        captured = rule(Captured, 'religion:city/captured/shrine');

      add(city);

      expect(faith.validate(city, [])).to.equal(false);

      const shrine = new Shrine(city, game.rules);

      game.cityImprovements.register(shrine);

      expect(faith.validate(city, [])).to.equal(true);

      const yielded = faith.process(city, []) as Faith;

      expect(yielded).to.be.instanceOf(Faith);
      expect(yielded.value()).to.equal(SHRINE_FAITH);

      captured.process(city, new Player(game.rules), player, null);

      expect(shrine.destroyed()).to.equal(true);
      expect(faith.validate(city, [])).to.equal(false);
    });

    it('should say what faith it gathers, for the Civilopedia', (): void => {
      const { rule } = setUp();

      expect(
        rule(CityYield, 'religion:city/yield/shrine').descriptions()
      ).to.deep.equal([
        {
          type: 'city_yield',
          subject: Shrine,
          yield: Faith,
          value: SHRINE_FAITH,
        },
      ]);
    });
  });

  describe('the Cathedral', (): void => {
    it('should gather faith in its city while it stands, besides what the rule set has it do, and say so', (): void => {
      const { add, game, player, rule } = setUp(),
        city = cityOf(player),
        faith = rule(CityYield, 'religion:city/yield/cathedral');

      add(city);

      expect(faith.validate(city, [])).to.equal(false);

      const cathedral = new Cathedral(city, game.rules);

      game.cityImprovements.register(cathedral);

      expect(faith.validate(city, [])).to.equal(true);
      expect((faith.process(city, []) as Faith).value()).to.equal(
        CATHEDRAL_FAITH
      );
      expect(faith.descriptions()).to.deep.equal([
        {
          type: 'city_yield',
          subject: Cathedral,
          yield: Faith,
          value: CATHEDRAL_FAITH,
        },
      ]);

      cathedral.destroy();

      expect(faith.validate(city, [])).to.equal(false);
    });
  });

  describe('the Temple', (): void => {
    it('should gather faith in its city, besides what the rule set has it do, and say so', (): void => {
      const { add, game, player, rule } = setUp(),
        city = cityOf(player),
        faith = rule(CityYield, 'religion:city/yield/temple');

      add(city);

      expect(faith.validate(city, [])).to.equal(false);

      const temple = new Temple(city, game.rules);

      game.cityImprovements.register(temple);

      expect(faith.validate(city, [])).to.equal(true);

      const yielded = faith.process(city, []) as Faith;

      expect(yielded).to.be.instanceOf(Faith);
      expect(yielded.value()).to.equal(TEMPLE_FAITH);
      expect(faith.descriptions()).to.deep.equal([
        {
          type: 'city_yield',
          subject: Temple,
          yield: Faith,
          value: TEMPLE_FAITH,
        },
      ]);

      // Once it's gone, as when it's sold or destroyed, its city gathers no more.
      temple.destroy();

      expect(faith.validate(city, [])).to.equal(false);
    });
  });

  describe('the Great Prophet', (): void => {
    const born: City[] = [],
      build = GreatProphet.build;

    beforeEach((): void => {
      born.length = 0;
      // Only where it is born: making a unit needs a world.
      GreatProphet.build = ((city: City) => {
        born.push(city);

        return null;
      }) as unknown as typeof GreatProphet.build;
    });

    afterEach((): void => {
      // Its own stub gone, it builds as `Unit` does again.
      delete (GreatProphet as { build?: unknown }).build;
      expect(GreatProphet.build).to.equal(build);
    });

    // A player who founded a religion in their first city, with `faith`, and a second city.
    const founder = (faith: number) => {
      const context = setUp(),
        { add, game, player, rule, state } = context,
        holy = cityOf(player),
        other = cityOf(player);

      add(holy);
      add(other);
      game
        .extension(foundedReligions)
        .register(
          new FoundedReligion(
            TestReligion,
            player,
            holy,
            1,
            game.extension(foundedReligions)
          )
        );
      state.store(player).add(faith);

      return {
        ...context,
        birth: rule(TurnStart, 'religion:player/turn-start/great-prophet'),
        holy,
        other,
      };
    };

    it('should be born in the holy city once its founder has the faith, which it spends', (): void => {
      const { birth, holy, player, state } = founder(GREAT_PROPHET_FAITH + 5);

      birth.process(player);

      expect(born.map((city) => city.id())).to.eql([holy.id()]);
      expect(state.store(player).value()).to.equal(5);
    });

    it('should wait for the faith, and spend none', (): void => {
      const { birth, player, state } = founder(GREAT_PROPHET_FAITH - 1);

      birth.process(player);

      expect(born.map((city) => city.id())).to.eql([]);
      expect(state.store(player).value()).to.equal(GREAT_PROPHET_FAITH - 1);
    });

    it('should be born in another of its founder’s cities when the holy city is taken or gone', (): void => {
      const taken = founder(GREAT_PROPHET_FAITH),
        gone = founder(GREAT_PROPHET_FAITH);

      taken.holy.take(new Player(taken.game.rules));
      taken.birth.process(taken.player);
      gone.holy.destroy();
      gone.birth.process(gone.player);

      expect(born.map((city) => city.id())).to.eql([
        taken.other.id(),
        gone.other.id(),
      ]);
    });

    it('should not be born to a player with no city, and spend nothing', (): void => {
      const { birth, holy, other, player, state } =
        founder(GREAT_PROPHET_FAITH);

      holy.destroy();
      other.destroy();
      birth.process(player);

      expect(born.map((city) => city.id())).to.eql([]);
      expect(state.store(player).value()).to.equal(GREAT_PROPHET_FAITH);
    });

    it('should not be born while another lives, but may once it is gone', (): void => {
      const { birth, game, holy, player } = founder(2 * GREAT_PROPHET_FAITH),
        state = { destroyed: false },
        living = Object.assign(Object.create(GreatProphet.prototype), {
          city: (): null => null,
          destroyed: (): boolean => state.destroyed,
          id: (): string => 'Unit-1',
          player: (): Player => player,
          tile: (): object => ({}),
        }) as Unit;

      game.units.register(living);
      birth.process(player);

      expect(born.map((city) => city.id())).to.eql([]);

      state.destroyed = true;
      birth.process(player);

      expect(born.map((city) => city.id())).to.eql([holy.id()]);
    });

    it('should not be born to a player who founded no religion', (): void => {
      const { birth, game, state } = founder(GREAT_PROPHET_FAITH),
        stranger = new Player(game.rules);

      state.store(stranger).add(GREAT_PROPHET_FAITH);
      birth.process(stranger);

      expect(born.map((city) => city.id())).to.eql([]);
    });
  });
});
