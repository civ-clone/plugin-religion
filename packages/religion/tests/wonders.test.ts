import { prophetsBorn } from '../ProphetsBorn';
import {
  BOROBUDUR_MISSIONARIES,
  GREAT_MOSQUE_OF_DJENNE_SPREADS,
  GREAT_PROPHET_SPREADS,
  HAGIA_SOPHIA_PROPHETS,
  MISSIONARY_SPREADS,
  RELIGIOUS_WONDER_UNWANTED,
  STONEHENGE_FAITH,
} from '../numbers';
import {
  Borobudur,
  GreatMosqueOfDjenne,
  HagiaSophia,
  Stonehenge,
} from '../Wonders';
import Advance from '@civ-clone/core-science/Advance';
import BuildPriority from '@civ-clone/core-city-build/Rules/BuildPriority';
import BuildRule from '@civ-clone/core-city-build/Rules/Build';
import BuildingComplete from '@civ-clone/core-city-build/Rules/BulidingComplete';
import CeremonialBurial from '@civ-clone/base-science-advance-ceremonialburial/CeremonialBurial';
import City from '@civ-clone/core-city/City';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import CityYield from '@civ-clone/core-city/Rules/Yield';
import ExtraSpreads from '../Rules/ExtraSpreads';
import Faith from '@civ-clone/base-yield-faith/Faith';
import FoundedReligion from '@civ-clone/core-religion/FoundedReligion';
import Game from '@civ-clone/core-game/Game';
import GreatProphet from '../GreatProphet';
import Missionary from '../Missionary';
import Monotheism from '@civ-clone/base-science-advance-monotheism/Monotheism';
import Philosophy from '@civ-clone/base-science-advance-philosophy/Philosophy';
import Player from '@civ-clone/core-player/Player';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import Religion from '@civ-clone/core-religion/Religion';
import ReligionAdvance from '@civ-clone/base-science-advance-religion/ReligionAdvance';
import ReligionState from '../lib/state';
import Rule from '@civ-clone/core-rule/Rule';
import Wonder from '@civ-clone/core-wonder/Wonder';
import { expect } from 'chai';
import { foundedReligions } from '@civ-clone/core-religion/FoundedReligion';
import { holyCity } from '../registerWonders';
import register from '../registerRules';
import { stateOf } from '../lib/state';

class TestReligion extends Religion {}

let ids = 0;

// A stand-in for what the rules read of a city: enough for the registries, which check type.
const cityOf = (player: Player): City & { destroy(): void } => {
  const id = ++ids,
    tile = {},
    state = { destroyed: false };

  return Object.assign(Object.create(City.prototype), {
    destroy: (): void => {
      state.destroyed = true;
    },
    destroyed: (): boolean => state.destroyed,
    id: (): string => `City-${id}`,
    player: (): Player => player,
    tile: (): object => tile,
  });
};

// A stand-in Missionary, or Great Prophet, homed in `home`.
const unitOf = (
  UnitType: typeof Missionary,
  player: Player,
  home: City | null
): Missionary =>
  Object.assign(Object.create(UnitType.prototype), {
    city: (): City | null => home,
    destroyed: (): boolean => false,
    id: (): string => `Unit-${++ids}`,
    player: (): Player => player,
  });

const setUp = () => {
  const game = new Game();

  register(game);

  const state = stateOf(game) as ReligionState,
    player = new Player(game.rules),
    city = cityOf(player),
    rule = <T extends Rule<any, any>>(
      Type: new (...args: any[]) => T,
      id: string
    ): T => game.rules.get(Type).find((rule) => rule.id() === id) as T,
    // The Wonder built in `in`, as the set's rule for a completed Wonder registers it.
    build = (WonderType: typeof Wonder, in_: City = city): Wonder => {
      const wonder = new WonderType(in_, game.rules);

      game.wonders.register(wonder);

      return wonder;
    },
    found = (): void =>
      game
        .extension(foundedReligions)
        .register(
          new FoundedReligion(
            TestReligion,
            player,
            city,
            1,
            game.extension(foundedReligions)
          )
        );

  game.cities.register(city);

  return { build, city, found, game, player, rule, state };
};

describe('religious Wonders', (): void => {
  it('should be offered only when the Religion add-on registers them, and be saved by name', (): void => {
    const { game } = setUp(),
      wonders = [Stonehenge, GreatMosqueOfDjenne, HagiaSophia, Borobudur];

    wonders.forEach((WonderType) => {
      expect(game.availableCityBuildItems.includes(WonderType)).to.equal(true);
      expect(game.classes.get(WonderType.name)).to.equal(WonderType);
    });

    expect(new Game().availableCityBuildItems.includes(Stonehenge)).to.equal(
      false
    );
  });

  describe('each needs its advance', (): void => {
    (
      [
        [Stonehenge, CeremonialBurial],
        [GreatMosqueOfDjenne, Philosophy],
        [HagiaSophia, Monotheism],
        [HagiaSophia, ReligionAdvance],
        [Borobudur, Monotheism],
        [Borobudur, ReligionAdvance],
      ] as [typeof Wonder, typeof Advance][]
    ).forEach(([WonderType, AdvanceType]) =>
      it(`${WonderType.name}, with ${AdvanceType.name}`, (): void => {
        const { city, game, player, rule } = setUp(),
          id = `religion:city/build/requires-advance/${WonderType.name}`,
          build = rule(BuildRule, id),
          available = (): boolean =>
            (
              build.process(city, WonderType) as { validate(): boolean }
            ).validate();

        // Said in the Civilopedia, from the game's requirements.
        expect(game.requirements.getById(id)?.targets).to.include(AdvanceType);

        // A player with no research at all, as in a game without science.
        expect(available()).to.equal(false);

        const research = new PlayerResearch(player, game.advances, game.rules);

        game.playerResearch.register(research);

        expect(available()).to.equal(false);

        research.addAdvance(AdvanceType);

        expect(available()).to.equal(true);
        // Not another Wonder's.
        expect(
          build.validate(
            city,
            Stonehenge === WonderType ? Borobudur : Stonehenge
          )
        ).to.equal(false);
      })
    );
  });

  describe('Borobudur needs a holy city', (): void => {
    const id = 'religion:city/build/requires-holy-city/Borobudur',
      holyCityOf = (game: Game, founder: Player, city: City): void =>
        game
          .extension(foundedReligions)
          .register(
            new FoundedReligion(
              TestReligion,
              founder,
              city,
              1,
              game.extension(foundedReligions)
            )
          ),
      availableIn = (
        rule: ReturnType<typeof setUp>['rule'],
        city: City
      ): boolean =>
        (
          rule(BuildRule, id).process(city, Borobudur) as {
            validate(): boolean;
          }
        ).validate();

    it('should say so in the Civilopedia, from the game’s requirements, and ask nothing of the other Wonders', (): void => {
      const { city, game, rule } = setUp(),
        entry = game.requirements.getById(id);

      expect(entry?.subject).to.equal(Borobudur);
      expect(entry?.relation).to.equal('requires');
      expect(entry?.targets).to.eql([holyCity]);
      expect(entry?.range).to.equal('city');

      [Stonehenge, GreatMosqueOfDjenne, HagiaSophia].forEach((WonderType) =>
        expect(rule(BuildRule, id).validate(city, WonderType)).to.equal(false)
      );
      expect(rule(BuildRule, id).validate(city, Borobudur)).to.equal(true);
    });

    it('should be built in a holy city', (): void => {
      const { city, found, rule } = setUp();

      // Before any religion is founded, no city is a holy city.
      expect(availableIn(rule, city)).to.equal(false);

      found();

      expect(availableIn(rule, city)).to.equal(true);
    });

    it('should not be built in an ordinary city of the holy city’s player', (): void => {
      const { found, game, player, rule } = setUp(),
        ordinary = cityOf(player);

      game.cities.register(ordinary);
      found();

      expect(availableIn(rule, ordinary)).to.equal(false);
    });

    it('should not be built in a city that has never been a holy city, once a religion is founded elsewhere', (): void => {
      const { found, game, rule } = setUp(),
        other = new Player(game.rules),
        theirs = cityOf(other);

      game.cities.register(theirs);
      found();

      expect(availableIn(rule, theirs)).to.equal(false);
    });

    it('should be built in any religion’s holy city, by whoever holds it now', (): void => {
      const { game, player, rule } = setUp(),
        other = new Player(game.rules),
        // Founded as `player`'s holy city, and taken since: `other` holds it.
        taken = cityOf(other);

      game.cities.register(taken);
      holyCityOf(game, player, taken);

      expect(availableIn(rule, taken)).to.equal(true);
    });
  });

  describe('Stonehenge', (): void => {
    it('should gather faith in its city while it stands, and say so', (): void => {
      const { build, city, player, rule } = setUp(),
        faith = rule(CityYield, 'religion:city/yield/stonehenge'),
        elsewhere = cityOf(player);

      expect(faith.validate(city, [])).to.equal(false);

      build(Stonehenge);

      expect(faith.validate(city, [])).to.equal(true);
      expect(faith.validate(elsewhere, [])).to.equal(false);

      const yielded = faith.process(city, []) as Faith;

      expect(yielded).to.be.instanceOf(Faith);
      expect(yielded.value()).to.equal(STONEHENGE_FAITH);
      expect(faith.descriptions()).to.deep.equal([
        {
          type: 'city_yield',
          subject: Stonehenge,
          yield: Faith,
          value: STONEHENGE_FAITH,
        },
      ]);

      // Lost with its city.
      city.destroy();

      expect(faith.validate(city, [])).to.equal(false);
    });

    it('should not gather faith for another Wonder', (): void => {
      const { build, city, rule } = setUp();

      build(HagiaSophia);

      expect(
        rule(CityYield, 'religion:city/yield/stonehenge').validate(city, [])
      ).to.equal(false);
    });
  });

  describe('the Great Mosque of Djenné', (): void => {
    it('should let a Missionary or Great Prophet homed in its city spread once more, and no other', (): void => {
      const { build, city, player, state } = setUp(),
        other = cityOf(player),
        missionary = unitOf(Missionary, player, city),
        prophet = unitOf(GreatProphet, player, city),
        fromElsewhere = unitOf(Missionary, player, other),
        homeless = unitOf(Missionary, player, null);

      expect(state.spreadsOf(missionary)).to.equal(MISSIONARY_SPREADS);

      build(GreatMosqueOfDjenne);

      expect(state.spreadsOf(missionary)).to.equal(
        MISSIONARY_SPREADS + GREAT_MOSQUE_OF_DJENNE_SPREADS
      );
      expect(state.spreadsOf(prophet)).to.equal(
        GREAT_PROPHET_SPREADS + GREAT_MOSQUE_OF_DJENNE_SPREADS
      );
      expect(state.spreadsOf(fromElsewhere)).to.equal(MISSIONARY_SPREADS);
      expect(state.spreadsOf(homeless)).to.equal(MISSIONARY_SPREADS);

      // Not once its city is lost.
      city.destroy();

      expect(state.spreadsOf(missionary)).to.equal(MISSIONARY_SPREADS);
    });

    it('should not help a unit of another player homed there', (): void => {
      const { build, city, game, state } = setUp(),
        stranger = unitOf(Missionary, new Player(game.rules), city);

      build(GreatMosqueOfDjenne);

      expect(state.spreadsOf(stranger)).to.equal(MISSIONARY_SPREADS);
    });

    it('should say what it does, for the Civilopedia', (): void => {
      const { rule } = setUp();

      expect(
        rule(
          ExtraSpreads,
          'religion:unit/extra-spreads/great-mosque-of-djenne'
        ).descriptions()
      ).to.deep.equal([
        {
          type: 'religion_extra_spreads',
          subject: GreatMosqueOfDjenne,
          value: GREAT_MOSQUE_OF_DJENNE_SPREADS,
        },
      ]);
    });
  });

  describe('completed', (): void => {
    const made: [string, City][] = [],
      prophetBuild = GreatProphet.build,
      missionaryBuild = Missionary.build;

    beforeEach((): void => {
      made.length = 0;
      // Only what is made, and where: making a unit needs a world. Each its own, as a stub on `Missionary` would be
      //  `GreatProphet`'s too.
      GreatProphet.build = ((city: City) => {
        made.push(['GreatProphet', city]);

        // As much of a unit as naming it asks for.
        return { name: () => null, setName: () => {} };
      }) as unknown as typeof GreatProphet.build;
      Missionary.build = ((city: City) => {
        made.push(['Missionary', city]);

        return null;
      }) as unknown as typeof Missionary.build;
    });

    afterEach((): void => {
      delete (GreatProphet as { build?: unknown }).build;
      delete (Missionary as { build?: unknown }).build;
      expect(GreatProphet.build).to.equal(prophetBuild);
      expect(Missionary.build).to.equal(missionaryBuild);
    });

    const complete = (
      game: Game,
      city: City,
      WonderType: typeof Wonder
    ): void => {
      const cityBuild = Object.assign(Object.create(CityBuild.prototype), {
        city: (): City => city,
      }) as CityBuild;

      game.rules.process(
        BuildingComplete,
        cityBuild,
        new WonderType(city, game.rules)
      );
    };

    const names = (): string[] => made.map(([name]) => name);

    it('Hagia Sophia should give a Great Prophet in its city, with a religion or without', (): void => {
      const { city, found, game, rule } = setUp();

      complete(game, city, HagiaSophia);

      expect(names()).to.eql(Array(HAGIA_SOPHIA_PROPHETS).fill('GreatProphet'));
      expect(made.every(([, where]) => where === city)).to.equal(true);
      // Counted among those born, which names them, but not of the player's faith, so the next costs no more.
      expect([
        game.extension(prophetsBorn).total(),
        game.extension(prophetsBorn).ofFaith(city.player()),
      ]).to.eql([HAGIA_SOPHIA_PROPHETS, 0]);

      found();
      complete(game, city, HagiaSophia);

      expect(names()).to.eql(
        Array(2 * HAGIA_SOPHIA_PROPHETS).fill('GreatProphet')
      );
      expect(
        rule(
          BuildingComplete,
          'religion:city/building-complete/hagia-sophia'
        ).descriptions()
      ).to.deep.equal([
        {
          type: 'religion_free_units',
          subject: HagiaSophia,
          unit: GreatProphet,
          value: HAGIA_SOPHIA_PROPHETS,
        },
      ]);
    });

    it('Borobudur should give Missionaries in its city', (): void => {
      const { city, game, rule } = setUp();

      complete(game, city, Borobudur);

      expect(names()).to.eql(Array(BOROBUDUR_MISSIONARIES).fill('Missionary'));
      expect(made.every(([, where]) => where === city)).to.equal(true);
      expect(
        rule(
          BuildingComplete,
          'religion:city/building-complete/borobudur'
        ).descriptions()
      ).to.deep.equal([
        {
          type: 'religion_free_units',
          subject: Borobudur,
          unit: Missionary,
          value: BOROBUDUR_MISSIONARIES,
        },
      ]);
    });

    it('should give nothing for the other Wonders', (): void => {
      const { city, game } = setUp();

      complete(game, city, Stonehenge);
      complete(game, city, GreatMosqueOfDjenne);

      expect(names()).to.eql([]);
    });
  });

  describe('a computer player', (): void => {
    it('should not want the Wonders that need a religion until its player has founded one', (): void => {
      const { city, found, rule } = setUp(),
        priority = rule(
          BuildPriority,
          'religion:city/build-priority/religious-wonder-needs-a-religion'
        ),
        cityBuild = Object.assign(Object.create(CityBuild.prototype), {
          city: (): City => city,
        }) as CityBuild;

      [GreatMosqueOfDjenne, HagiaSophia, Borobudur].forEach((WonderType) => {
        expect(priority.validate(cityBuild, WonderType, [])).to.equal(true);
        expect(priority.process(cityBuild, WonderType, [])).to.equal(
          RELIGIOUS_WONDER_UNWANTED
        );
      });
      expect(priority.validate(cityBuild, Stonehenge, [])).to.equal(false);

      found();

      [GreatMosqueOfDjenne, HagiaSophia, Borobudur].forEach((WonderType) =>
        expect(priority.validate(cityBuild, WonderType, [])).to.equal(false)
      );
    });
  });
});
