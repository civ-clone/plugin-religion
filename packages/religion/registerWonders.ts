import {
  BOROBUDUR_COST,
  BOROBUDUR_MISSIONARIES,
  GREAT_MOSQUE_OF_DJENNE_COST,
  GREAT_MOSQUE_OF_DJENNE_SPREADS,
  HAGIA_SOPHIA_COST,
  HAGIA_SOPHIA_PROPHETS,
  RELIGIOUS_WONDER_UNWANTED,
  STONEHENGE_COST,
  STONEHENGE_FAITH,
} from './numbers';
import {
  Borobudur,
  GreatMosqueOfDjenne,
  HagiaSophia,
  Stonehenge,
} from './Wonders';
import {
  Condition,
  Requirement,
  Target,
  met,
  table,
} from '@civ-clone/core-requirement/Requirement';
import { BuildableInstance } from '@civ-clone/core-city-build/Buildable';
import Advance from '@civ-clone/core-science/Advance';
import BuildPriority from '@civ-clone/core-city-build/Rules/BuildPriority';
import BuildRule from '@civ-clone/core-city-build/Rules/Build';
import BuildingComplete from '@civ-clone/core-city-build/Rules/BulidingComplete';
import CeremonialBurial from '@civ-clone/base-science-advance-ceremonialburial/CeremonialBurial';
import City from '@civ-clone/core-city/City';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import CityYield from '@civ-clone/core-city/Rules/Yield';
import Criterion from '@civ-clone/core-rule/Criterion';
import Description from '@civ-clone/core-rule/Description';
import Effect from '@civ-clone/core-rule/Effect';
import ExtraSpreads from './Rules/ExtraSpreads';
import Faith from '@civ-clone/base-yield-faith/Faith';
import Game from '@civ-clone/core-game/Game';
import GreatProphet from './GreatProphet';
import Missionary from './Missionary';
import Monotheism from '@civ-clone/base-science-advance-monotheism/Monotheism';
import Philosophy from '@civ-clone/base-science-advance-philosophy/Philosophy';
import ReligionAdvance from '@civ-clone/base-science-advance-religion/ReligionAdvance';
import ReligionState from './lib/state';
import Unit from '@civ-clone/core-unit/Unit';
import Wonder from '@civ-clone/core-wonder/Wonder';
import Yield from '@civ-clone/core-yield/Yield';
import { buildCost } from '@civ-clone/core-city-build/Rules/BuildCost';

/**
 * The advance a city's player needs before it can build each religious Wonder, as the sets' own Wonders have theirs:
 *  entries in the game's `requirements`, so the Civilopedia says "Needs …". Each is an advance every set has, of the
 *  same class in each: Ceremonial Burial and Philosophy are in Civilization's and Civilization II's alike. Monotheism is
 *  only Civilization II's, so Hagia Sophia and Borobudur need one of Monotheism or, under Civilization's sets, which
 *  have no Monotheism, Religion, the advance Civilization's Michelangelo's Chapel needs: a player can only ever
 *  discover the one their set has.
 */
export const requiresAdvance: Requirement[] = [
  ...table('religion:city/build/requires-advance', 'requires', [
    [Stonehenge, CeremonialBurial],
    [GreatMosqueOfDjenne, Philosophy],
  ]),
  ...table(
    'religion:city/build/requires-advance',
    'requires',
    [
      [HagiaSophia, Monotheism, ReligionAdvance],
      [Borobudur, Monotheism, ReligionAdvance],
    ],
    { mode: 'any' }
  ),
];

/**
 * A city that is the holy city of a religion, any player's, as it stands now: one taken from the religion's founder is
 *  still its holy city, now its new owner's. A holy city stays one for as long as it stands.
 */
export const holyCity = new Condition('religion:holy-city');

/**
 * Borobudur is built only in a holy city (`holyCity`). Like the advances, an entry in the game's `requirements`, so the
 *  Civilopedia and the reasons a city can't build it say so, and its rule shares its id.
 */
export const requiresHolyCity: Requirement[] = table(
  'religion:city/build/requires-holy-city',
  'requires',
  [[Borobudur, holyCity]],
  { range: 'city' }
);

/** Whether `city` stands and has a `WonderType` standing in it. */
export const hasWonder = (
  game: Game,
  city: City | null,
  WonderType: typeof Wonder
): boolean =>
  city !== null &&
  !city.destroyed() &&
  game.wonders
    .getByCity(city)
    .some(
      (wonder: Wonder): boolean =>
        wonder instanceof WonderType && !wonder.destroyed()
    );

/**
 * The religious Wonders, when the Religion add-on is on: Civilization V's Stonehenge, Great Mosque of Djenné, Hagia
 *  Sophia and Borobudur, adapted. That each is built once in the world, that a completed one is the world's, and how a
 *  computer player wants any Wonder are the set's own rules, which apply to every Wonder.
 */
export const registerWonders = (game: Game, state: ReligionState): void => {
  const religiousWonders: (typeof Wonder)[] = [
      GreatMosqueOfDjenne,
      HagiaSophia,
      Borobudur,
    ],
    // Whether `city`'s player has discovered `target`. A player with no research (in a game without science) has
    //  discovered nothing.
    discovered = (city: City, target: Target): boolean =>
      game.playerResearch
        .getBy('player', city.player())
        .some((research) => research.completed(target as typeof Advance)),
    // Whether `city` meets `target`: is a holy city, for `holyCity`, or its player has discovered the advance.
    holds = (city: City, target: Target): boolean =>
      target instanceof Condition && target.id === holyCity.id
        ? state
            .founded()
            .entries()
            .some((founded) => founded.holyCity() === city)
        : target instanceof Condition
        ? false
        : discovered(city, target),
    // Units made in `city`, as if built there: each carries the religion the city follows, or else, once
    //  they have founded one, its player's own (`religionOfUnit`).
    give = (city: City, UnitType: typeof Missionary, count: number): void => {
      for (let made = 0; made < count; made++) {
        UnitType.build(city, game.rules);
      }
    };

  game.classes.register(
    Stonehenge,
    GreatMosqueOfDjenne,
    HagiaSophia,
    Borobudur
  );
  game.availableCityBuildItems.register(
    Stonehenge,
    GreatMosqueOfDjenne,
    HagiaSophia,
    Borobudur
  );

  game.requirements.add(
    (entry: Requirement): BuildRule[] =>
      entry.relation !== 'requires'
        ? []
        : [
            new BuildRule(
              entry.id,
              entry.subject,
              new Criterion(
                (city: City, BuildItem: unknown): boolean =>
                  BuildItem === entry.subject
              ),
              new Effect(
                (city: City) =>
                  new Criterion((): boolean =>
                    met(entry, (target: Target): boolean => holds(city, target))
                  )
              )
            ),
          ],
    ...requiresAdvance,
    ...requiresHolyCity
  );

  game.rules.register(
    ...buildCost(Stonehenge, STONEHENGE_COST, 'religion:city/build-cost'),
    ...buildCost(
      GreatMosqueOfDjenne,
      GREAT_MOSQUE_OF_DJENNE_COST,
      'religion:city/build-cost'
    ),
    ...buildCost(HagiaSophia, HAGIA_SOPHIA_COST, 'religion:city/build-cost'),
    ...buildCost(Borobudur, BOROBUDUR_COST, 'religion:city/build-cost'),

    // Stonehenge gathers faith in its city.
    new CityYield(
      'religion:city/yield/stonehenge',
      new Criterion((city: City): boolean => hasWonder(game, city, Stonehenge)),
      new Effect(
        (): Yield => new Faith(STONEHENGE_FAITH, 'religion:stonehenge')
      ),
      new Description({
        type: 'city_yield',
        subject: Stonehenge,
        yield: Faith,
        value: STONEHENGE_FAITH,
      })
    ),

    // The Great Mosque of Djenné: a Missionary or Great Prophet homed in its city, the city that built it or that it was
    //  born or bought in unless it has been rehomed since, spreads once more. Asked at each spread, so one homed there
    //  when its city is lost, or the Wonder with it, has no more than any other from then on.
    new ExtraSpreads(
      'religion:unit/extra-spreads/great-mosque-of-djenne',
      new Criterion((unit: Unit): boolean => {
        const home = unit.city() as City | null;

        return (
          home !== null &&
          home.player() === unit.player() &&
          hasWonder(game, home, GreatMosqueOfDjenne)
        );
      }),
      new Effect((): number => GREAT_MOSQUE_OF_DJENNE_SPREADS),
      new Description({
        type: 'religion_extra_spreads',
        subject: GreatMosqueOfDjenne,
        value: GREAT_MOSQUE_OF_DJENNE_SPREADS,
      })
    ),

    // Hagia Sophia: a Great Prophet is born in its city when it's completed, besides any living, as a gift: the faith a
    //  Great Prophet is born of is neither needed nor spent. As in Civilization V, it's given whether or not its player
    //  has founded a religion. Without one it can't spread yet (`spreadableAt` and `UseMissionary` ask for the religion
    //  its player has founded when it would spread), and waits until they have; while it lives no Great Prophet is born
    //  of their faith, as only one is at a time.
    new BuildingComplete(
      'religion:city/building-complete/hagia-sophia',
      new Criterion(
        (cityBuild: CityBuild, built: BuildableInstance): boolean =>
          built instanceof HagiaSophia
      ),
      new Effect((cityBuild: CityBuild): void => {
        for (let made = 0; made < HAGIA_SOPHIA_PROPHETS; made++) {
          state.bearProphet(cityBuild.city(), false);
        }
      }),
      new Description({
        type: 'religion_free_units',
        subject: HagiaSophia,
        unit: GreatProphet,
        value: HAGIA_SOPHIA_PROPHETS,
      })
    ),

    // Borobudur: Missionaries appear in its city when it's completed. As with Hagia Sophia's Great Prophet, they're
    //  given whether or not its player has founded a religion, and each carries what its city follows, or, where it follows nothing, spreads the one they found, once they have.
    new BuildingComplete(
      'religion:city/building-complete/borobudur',
      new Criterion(
        (cityBuild: CityBuild, built: BuildableInstance): boolean =>
          built instanceof Borobudur
      ),
      new Effect((cityBuild: CityBuild): void =>
        give(cityBuild.city(), Missionary, BOROBUDUR_MISSIONARIES)
      ),
      new Description({
        type: 'religion_free_units',
        subject: Borobudur,
        unit: Missionary,
        value: BOROBUDUR_MISSIONARIES,
      })
    ),

    // A computer player, or a city on Auto, wants the Wonders that do nothing without a religion only once its player
    //  has founded one: this takes away what the set's rule for any Wonder gives them until then.
    new BuildPriority(
      'religion:city/build-priority/religious-wonder-needs-a-religion',
      new Criterion((cityBuild: CityBuild, BuildItem: unknown): boolean =>
        religiousWonders.includes(BuildItem as typeof Wonder)
      ),
      new Criterion(
        (cityBuild: CityBuild): boolean =>
          state.founded().byFounder(cityBuild.city().player()) === null
      ),
      new Effect((): number => RELIGIOUS_WONDER_UNWANTED)
    )
  );
};

export default registerWonders;
