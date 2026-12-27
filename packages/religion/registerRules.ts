import {
  Action as UnitActionRule,
  hasMovesLeft,
} from '@civ-clone/core-unit/Rules/Action';
import {
  CATHEDRAL_FAITH,
  DEVOTION_FAITH,
  FERVOUR_PERCENT,
  FOUNDING_PRESSURE,
  GOODY_HUT_FAITH,
  FOLLOWING_CITY_FAITH,
  HEARTH_SPIRITS_FAITH,
  HOLY_CITY_MULTIPLIER,
  MISSIONARY_COST,
  NEIGHBOUR_PRESSURE,
  PILGRIM_ROADS_CITIES,
  PRESSURE_FADE,
  PRESSURE_PER_CITIZEN,
  SACRED_FLAME_PERCENT,
  SANCTUARY_PERCENT,
  SHRINE_COST,
  SHRINE_FAITH,
  GATHERING_HALL_FAITH,
  GATHERING_HALL_SHIELDS,
  SHRINE_FROM_SIZE,
  SHRINE_PRIORITY,
  TEMPLE_FAITH,
  STEADFAST_HEARTS_PERCENT,
  greatProphetPrice,
} from './numbers';
import FoundingAsked from './FoundingAsked';
import MissionarySpreads, { missionarySpreads } from './MissionarySpreads';
import LastingPressure, { lastingPressures } from './LastingPressure';
import GreatProphetPrice from './Rules/GreatProphetPrice';
import ProphetsBorn from './ProphetsBorn';
import UnitReligion from './UnitReligion';
import Created from '@civ-clone/core-unit/Rules/Created';
import Transferred from '@civ-clone/core-unit/Rules/Transferred';
import Low from '@civ-clone/core-rule/Priorities/Low';
import { prophetNames } from './prophetNames';
import { FaithGoodyHut, ProphetRumoursGoodyHut } from './GoodyHuts';
import GoodyHut from '@civ-clone/core-goody-hut/GoodyHut';
import GoodyHutActionRule from '@civ-clone/core-goody-hut/Rules/Action';
import { cityMajorities } from '@civ-clone/core-religion/CityMajority';
import BuildMissionary from './Strategies/BuildMissionary';
import BuildShrine from './Strategies/BuildShrine';
import Captured from '@civ-clone/core-city/Rules/Captured';
import Shrine from './Shrine';
import Temple from '@civ-clone/base-city-improvement-temple/Temple';
import BuyMissionary from './Strategies/BuyMissionary';
import BuyWithFaith from '@civ-clone/core-religion/BuyWithFaith';
import BuildPriority from '@civ-clone/core-city-build/Rules/BuildPriority';
import BuildRule from '@civ-clone/core-city-build/Rules/Build';
import Cathedral from '@civ-clone/base-city-improvement-cathedral/Cathedral';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import City from '@civ-clone/core-city/City';
import CityDestroyed from '@civ-clone/core-city/Rules/Destroyed';
import CityYield from '@civ-clone/core-city/Rules/Yield';
import Criterion from '@civ-clone/core-rule/Criterion';
import Description from '@civ-clone/core-rule/Description';
import Effect from '@civ-clone/core-rule/Effect';
import Faith from '@civ-clone/base-yield-faith/Faith';
import FoundPantheon from '@civ-clone/core-religion/FoundPantheon';
import FoundPantheonNow from './Strategies/FoundPantheonNow';
import FoundReligion from '@civ-clone/core-religion/FoundReligion';
import FoundReligionNow from './Strategies/FoundReligionNow';
import AnswerFoundingQuestion from './Strategies/AnswerFoundingQuestion';
import PantheonOffered from '@civ-clone/core-religion/PantheonOffered';
import ReligionOffered from '@civ-clone/core-religion/ReligionOffered';
import FoundedReligion from '@civ-clone/core-religion/FoundedReligion';
import EnhanceReligion from '@civ-clone/core-religion/EnhanceReligion';
import EnhanceReligionNow from './Strategies/EnhanceReligionNow';
import EnhancementSought from '@civ-clone/core-religion/Rules/EnhancementSought';
import ReligionEnhancementOffered from '@civ-clone/core-religion/ReligionEnhancementOffered';
import {
  DevotionBelief,
  FervourBelief,
  PilgrimRoadsBelief,
  SanctuaryBelief,
} from '@civ-clone/base-religion-beliefs/Beliefs';
import Game from '@civ-clone/core-game/Game';
import {
  HearthSpiritsBelief,
  SacredFlameBelief,
  SteadfastHeartsBelief,
} from '@civ-clone/base-pantheon-beliefs/Beliefs';
import IgnoresZoneOfControl from '@civ-clone/base-unit-trait-ignores-zone-of-control/IgnoresZoneOfControl';
import GreatProphet from './GreatProphet';
import Inquisitor from './Inquisitor';
import registerInquisitor from './registerInquisitor';
import Missionary from './Missionary';
import NonCombatant from '@civ-clone/base-unit-trait-non-combatant/NonCombatant';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import PlayerActionRule from '@civ-clone/core-player/Rules/Action';
import Priority from '@civ-clone/core-rule/Priority';
import PriorityRule from '@civ-clone/core-strategy/Rules/Priority';
import ReligionState from './lib/state';
import Spread from '@civ-clone/core-religion/Rules/Spread';
import SpreadReligion from '@civ-clone/core-religion/SpreadReligion';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Tile from '@civ-clone/core-world/Tile';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Unit from '@civ-clone/core-unit/Unit';
import UnitDestroyed from '@civ-clone/core-unit/Rules/Destroyed';
import UseMissionary from './Strategies/UseMissionary';
import Yield from '@civ-clone/core-yield/Yield';
import registerWonders from './registerWonders';
import Converted, { converted } from './Converted';
import FaithBought, { faithBought } from './FaithBought';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import CityImprovementDestroyed from '@civ-clone/core-city-improvement/Rules/Destroyed';
import Sell from '@civ-clone/core-treasury/Rules/Sell';
import SpendCost from '@civ-clone/core-treasury/SpendCost';
import High from '@civ-clone/core-rule/Priorities/High';
import GatheringHall from './GatheringHall';
import Founded from '@civ-clone/core-religion/Rules/Founded';
import Gold from '@civ-clone/base-city-yield-gold/Gold';
import MajorityChanged from '@civ-clone/core-religion/Rules/MajorityChanged';
import Research from '@civ-clone/core-science/Yields/Research';
import {
  CONVERT_OFFERINGS_FAITH,
  DEEP_ROOTS_FADE,
  SCHOLARS_EXCHANGE_RESEARCH,
  SHINING_SEAT_MULTIPLIER,
  WELCOME_GIFTS_GOLD,
} from './numbers';
import {
  ConvertOfferingsBelief,
  DeepRootsBelief,
  GatheringHallsBelief,
  OpenDoorsBelief,
  FirstMissionBelief,
  ScholarsExchangeBelief,
  ShiningSeatBelief,
  WelcomeGiftsBelief,
} from '@civ-clone/base-religion-beliefs/Beliefs';
import registerBeliefRules from './registerBeliefRules';
import { buildCost } from '@civ-clone/core-city-build/Rules/BuildCost';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import registerHolySite from './registerHolySite';
import { unitTraits } from '@civ-clone/core-unit/Rules/UnitTraits';
import { unitYield } from '@civ-clone/core-unit/Rules/Yield';

/** Where the add-on's strategies come among a computer player's: before the set's, for the actions they handle. */
export const STRATEGY_PRIORITY = 100;

/** The religion, faith and Missionary rules of the tickable religion, and its computer players' strategies, in `game`. */
export const register = (game: Game): void => {
  // Whether the faith-bought sale rule is asking the others what they sell for, so it answers nothing itself.
  let askingSale = false;

  const state = new ReligionState(game, () => game.turn.value()),
    // What the other `Sell` rules sell `improvement` for, in a resource one of its owner's treasuries is of, as that
    //  treasury takes the first value in its own (`PlayerTreasury#sell`), or else the first: null where none sells it
    //  now.
    otherSaleValue = (improvement: CityImprovement): SpendCost | null => {
      if (askingSale) {
        return null;
      }

      askingSale = true;

      try {
        const values = game.rules.process(Sell, improvement),
          owner = improvement.city().player(),
          kept = game.playerTreasuries
            .filter((treasury) => treasury.player() === owner)
            .map((treasury) => treasury.yield());

        return (
          values.find((value) => kept.includes(value.resource())) ??
          values[0] ??
          null
        );
      } finally {
        askingSale = false;
      }
    },
    cityAt = (tile: Tile): City | null => game.cities.getByTile(tile),
    // The religion the unit carries, which it would spread to the city at `tile`, any player's, their own
    //  included, unless every one of its citizens follows it already, as in Civilization V.
    spreadableAt = (unit: Unit, tile: Tile): FoundedReligion | null => {
      const city = cityAt(tile),
        religion = state.religionOfUnit(unit);

      return city === null ||
        religion === null ||
        state.followersOf(city, religion) >= state.size(city) ||
        // An Inquisitor of the city's player keeps it out.
        state.guarded(city, religion)
        ? null
        : religion;
    },
    // What `source`, following `religion`, presses on `city` a turn: harder from a holy city, and as the pantheons of
    //  each side's players and the beliefs of each side's religions have it.
    // The religion `city` is the holy city of, if that religion holds Pilgrim Roads and its founder holds the city: a
    //  founder belief helps its founder alone, and again once they retake it.
    holyPilgrimRoads = (city: City): FoundedReligion | null =>
      state
        .founded()
        .entries()
        .find(
          (founded) =>
            state.holyCityOf(founded) === city &&
            founded.founder() === city.player() &&
            state.holds(founded, PilgrimRoadsBelief)
        ) ?? null,
    //  `follows` is what `city` followed at the start of the turn.
    // What Pilgrim Roads gives `city`: for its holy city, 1 for each PILGRIM_ROADS_CITIES cities following its religion, as
    //  last recorded; for any other, none.
    pilgrimRoadsFaith = (city: City): number => {
      const religion = holyPilgrimRoads(city);

      return religion === null
        ? 0
        : Math.floor(
            game
              .extension(cityMajorities)
              .entries()
              .filter(
                (majority) =>
                  majority.religion() === religion &&
                  !majority.city().destroyed()
              ).length / PILGRIM_ROADS_CITIES
          );
    },
    pressureOn = (
      city: City,
      source: City,
      religion: FoundedReligion,
      follows: FoundedReligion | null
    ): number =>
      Math.round(
        NEIGHBOUR_PRESSURE *
          (state.holyCityOf(religion) === source
            ? state.holds(religion, ShiningSeatBelief)
              ? SHINING_SEAT_MULTIPLIER
              : HOLY_CITY_MULTIPLIER
            : 1) *
          (state.belief(source.player()) === SacredFlameBelief
            ? 1 + SACRED_FLAME_PERCENT / 100
            : 1) *
          (state.belief(city.player()) === SteadfastHeartsBelief &&
          religion.founder() !== city.player()
            ? 1 - STEADFAST_HEARTS_PERCENT / 100
            : 1) *
          (state.holds(religion, FervourBelief)
            ? 1 + FERVOUR_PERCENT / 100
            : 1) *
          (follows !== religion && state.holds(follows, SanctuaryBelief)
            ? 1 - SANCTUARY_PERCENT / 100
            : 1)
      ),
    // How low `religion`'s pressure on `city` can fade: what Missionaries and Great Prophets spread there, and in its holy
    //  city as much as founding it pressed, which keeps the city its own against no religion as it grows and against
    //  everything that lasts there of the others'. It's worked out afresh for a holy city, so a save from before
    //  pressure faded keeps its holy cities too.
    lastingOn = (city: City, religion: FoundedReligion): number => {
      const lasting = game.extension(lastingPressures);

      return (
        lasting.of(city, religion) +
        (state.holyCityOf(religion) === city
          ? FOUNDING_PRESSURE +
            state.size(city) * PRESSURE_PER_CITIZEN +
            lasting
              .entries()
              .filter(
                (other) =>
                  other.city() === city && other.religion() !== religion
              )
              .reduce((sum, other) => sum + other.value(), 0)
          : 0)
      );
    },
    // Each turn PRESSURE_FADE of each religion's pressure on `city` above what lasts fades, so a neighbour's levels out
    //  rather than building up for ever. The last of it goes too, and a religion with none left is forgotten there.
    fade = (city: City): void => {
      const follows = state.majority(city),
        // Deep Roots: the religion the city follows fades more slowly there.
        rootedIn = state.holds(follows, DeepRootsBelief) ? follows : null;

      state
        .pressures()
        .forCity(city)
        .forEach((pressure) => {
          const lasting = lastingOn(city, pressure.religion()),
            above = pressure.value() - lasting;

          if (above <= 0) {
            return;
          }

          pressure.add(
            -Math.ceil(
              above *
                (pressure.religion() === rootedIn
                  ? DEEP_ROOTS_FADE
                  : PRESSURE_FADE)
            )
          );

          if (pressure.value() <= 0) {
            state.pressures().unregister(pressure);
          }
        });
    },
    strategies: Strategy[] = [
      new FoundPantheonNow(game.rules, state),
      new FoundReligionNow(game.rules, state),
      new AnswerFoundingQuestion(game.rules, state),
      new BuildMissionary(
        game.rules,
        game.cities,
        game.landMasses,
        game.units,
        state
      ),
      new BuyMissionary(game.rules, game.cities, game.landMasses, state),
      new BuildShrine(
        game.rules,
        game.cityGrowth,
        game.cityImprovements,
        game.units,
        state
      ),
      new UseMissionary(
        game.rules,
        game.cities,
        game.landMasses,
        game.pathFinders,
        game.turn,
        state
      ),
    ];

  game.classes.register(
    FaithGoodyHut,
    FoundingAsked,
    GreatProphet,
    LastingPressure,
    Missionary,
    Converted,
    FaithBought,
    GatheringHall,
    MissionarySpreads,
    ProphetRumoursGoodyHut,
    ProphetsBorn,
    Shrine,
    UnitReligion
  );
  game.availableCityBuildItems.register(Missionary, Shrine);

  game.rules.register(
    // A city following a religion produces faith.
    new CityYield(
      'religion:city/yield/following-faith',
      new Criterion((city: City): boolean => state.majority(city) !== null),
      new Effect(
        (): Yield => new Faith(FOLLOWING_CITY_FAITH, 'religion:following')
      )
    ),

    // Devotion: each city following a religion that holds it gathers more.
    new CityYield(
      'religion:city/yield/devotion',
      new Criterion((city: City): boolean =>
        state.holds(state.majority(city), DevotionBelief)
      ),
      new Effect((): Yield => new Faith(DEVOTION_FAITH, 'religion:devotion'))
    ),

    // Pilgrim Roads: a holy city whose religion holds it gathers more for the cities following it, wherever they are.
    new CityYield(
      'religion:city/yield/pilgrim-roads',
      new Criterion((city: City): boolean => pilgrimRoadsFaith(city) > 0),
      new Effect(
        (city: City): Yield =>
          new Faith(pilgrimRoadsFaith(city), 'religion:pilgrim-roads')
      )
    ),

    // Hearth Spirits: each of the pantheon's player's cities gathers more.
    new CityYield(
      'religion:city/yield/hearth-spirits',
      new Criterion(
        (city: City): boolean =>
          state.belief(city.player()) === HearthSpiritsBelief
      ),
      new Effect(
        (): Yield => new Faith(HEARTH_SPIRITS_FAITH, 'religion:hearth-spirits')
      )
    ),

    // A pantheon: offered while the player has the faith and a belief is left to them, and they've none yet. The first
    //  time, it's a question they must answer before their turn ends; once they have, a standing offer.
    new PlayerActionRule(
      'religion:player/action/pantheon-offered',
      new Criterion(
        (player: Player): boolean =>
          !state.asked(player, 'pantheon') &&
          state.pantheonBeliefsFor(player) !== null
      ),
      new Effect((player: Player): PlayerAction[] => [
        new PantheonOffered(
          player,
          state.pantheonOffer(player)!,
          (founder, belief) => state.foundPantheon(founder, belief) !== null,
          (asked) => state.answered(asked, 'pantheon')
        ),
      ])
    ),
    new PlayerActionRule(
      'religion:player/action/found-pantheon',
      new Criterion(
        (player: Player): boolean =>
          state.asked(player, 'pantheon') &&
          state.pantheonBeliefsFor(player) !== null
      ),
      new Effect((player: Player): PlayerAction[] => [
        new FoundPantheon(
          player,
          state.pantheonOffer(player)!,
          (founder, belief) => state.foundPantheon(founder, belief) !== null
        ),
      ])
    ),

    // Buying with faith: a Missionary, offered in each city following a religion, and an Inquisitor once it's enhanced; a Temple, then a
    //  Cathedral, in any of their cities following a religion holding Open Doors; and a Gathering Hall, in any following
    //  one holding Gathering Halls; while they have the faith.
    new PlayerActionRule(
      'religion:player/action/buy-with-faith',
      new Criterion((): boolean => state.founded().length > 0),
      new Effect((player: Player): PlayerAction[] =>
        state
          .purchases(player)
          .map(
            (purchase) =>
              new BuyWithFaith(
                player,
                purchase,
                (buyer, bought) => state.buy(buyer, bought) !== null
              )
          )
      )
    ),

    // Founding: offered while the player has the faith, there's a religion left, and they've founded none, with every
    //  religion not yet founded to choose from. The first time, it's a question they must answer before their turn
    //  ends; once they have, a standing offer. Only while it's the offer standing now: one held since another player
    //  founded, which changes what's left and what it costs, is refused.
    new PlayerActionRule(
      'religion:player/action/religion-offered',
      new Criterion(
        (player: Player): boolean =>
          !state.asked(player, 'religion') && state.offerFor(player) !== null
      ),
      new Effect((player: Player): PlayerAction[] => {
        const offer = state.offer(player)!;

        return [
          new ReligionOffered(
            player,
            offer,
            (founder, religion, beliefs) =>
              state.offer(founder) === offer &&
              state.found(founder, religion, beliefs) !== null,
            (asked) => state.answered(asked, 'religion')
          ),
        ];
      })
    ),
    new PlayerActionRule(
      'religion:player/action/found-religion',
      new Criterion(
        (player: Player): boolean =>
          state.asked(player, 'religion') && state.offerFor(player) !== null
      ),
      new Effect((player: Player): PlayerAction[] => {
        const offer = state.offer(player)!;

        return [
          new FoundReligion(
            player,
            offer,
            (founder, religion, beliefs) =>
              state.offer(founder) === offer &&
              state.found(founder, religion, beliefs) !== null
          ),
        ];
      })
    ),

    // Enhancing: a Great Prophet that hasn't spread its religion, in or beside its holy city, sets out to enhance it, which
    //  takes none of its moves; its player is then asked what with, a question they must answer before their turn ends.
    //  Answered, the Prophet is used up; not now, it's kept, and can set out again.
    new UnitActionRule(
      'religion:unit/action/enhance-religion',
      hasMovesLeft,
      new Criterion((unit: Unit, to: Tile, from: Tile): boolean => to === from),
      new Criterion(
        (unit: Unit): boolean =>
          state.enhancing(unit.player()) === null && state.canEnhance(unit)
      ),
      new Effect(
        (unit: Unit, to: Tile, from: Tile): EnhanceReligion =>
          new EnhanceReligion(
            from,
            to,
            unit,
            state.religionOf(unit.player())!,
            game.rules
          )
      )
    ),
    new EnhancementSought(
      'religion:unit/enhancement-sought',
      new Effect((unit: Unit): void => state.requestEnhancement(unit))
    ),
    new PlayerActionRule(
      'religion:player/action/enhancement-offered',
      new Criterion(
        (player: Player): boolean => state.enhancementOffer(player) !== null
      ),
      new Effect((player: Player): PlayerAction[] => [
        new ReligionEnhancementOffered(
          player,
          state.enhancementOffer(player)!,
          (enhancer, offer, beliefs) =>
            state.enhance(enhancer, offer, beliefs) !== null,
          (asked) => state.declineEnhancement(asked)
        ),
      ])
    ),

    // A Great Prophet is born to a religion's founder whose faith has reached its price (`greatProphetFaith`), one living at a
    //  time: in their holy city while it's theirs, or else their oldest city. Its faith is spent only once it's born.
    new TurnStart(
      'religion:player/turn-start/great-prophet',
      new Effect((player: Player): void => {
        const religion = state.founded().byFounder(player);

        if (
          religion === null ||
          state.store(player).value() < state.greatProphetFaith(player) ||
          game.units
            .getByPlayer(player)
            .some(
              (unit): boolean =>
                unit instanceof GreatProphet && !unit.destroyed()
            )
        ) {
          return;
        }

        const holyCity = state.holyCityOf(religion),
          [city = null] =
            holyCity !== null && holyCity.player() === player
              ? [holyCity]
              : state.cities(player);

        if (
          city === null ||
          !state.store(player).spend(state.greatProphetFaith(player))
        ) {
          return;
        }

        state.bearProphet(city, true);
      })
    ),
    // What each costs, listed. After any other's, so another rule set can price them its own way.
    new GreatProphetPrice(
      'religion:great-prophet/price',
      new Low(),
      new Effect((_: Player, had: number): number => greatProphetPrice(had))
    ),
    // A Great Prophet keeps its name when it changes hands: any other its old owner gave it is lost, as every unit's is.
    new Transferred(
      'religion:unit/transferred/great-prophet-name',
      new Criterion((unit: Unit): boolean => unit instanceof GreatProphet),
      new Effect(
        (
          unit: Unit,
          _: Player,
          __: Player,
          previousName?: string | null
        ): void => {
          if (
            typeof previousName === 'string' &&
            unit.name() === null &&
            prophetNames.includes(previousName)
          ) {
            unit.setName(previousName);
          }
        }
      )
    ),

    // Each turn a player's cities feel the religions of the cities near them, as their own press on theirs; a holy
    //  city harder, and on itself as well.
    new TurnStart(
      'religion:player/turn-start/pressure',
      new Effect((player: Player): void => {
        const sources = game.cities
          .entries()
          .filter((city) => !city.destroyed())
          .map((city): [City, FoundedReligion | null] => [
            city,
            state.majority(city),
          ])
          .filter(
            (source): source is [City, FoundedReligion] => source[1] !== null
          );

        state.cities(player).forEach((city) => {
          fade(city);

          const follows = state.majority(city);

          // A holy city presses its religion on itself too, whatever it follows, so it keeps it as it grows, and may
          //  come back to it.
          [
            ...sources.filter(
              ([source, religion]) =>
                source !== city &&
                source.tile().distanceFrom(city.tile()) <=
                  state.neighbourDistance(religion)
            ),
            ...state
              .holyTo(city)
              .map((religion): [City, FoundedReligion] => [city, religion]),
          ].forEach(([source, religion]) =>
            state
              .pressures()
              .add(city, religion, pressureOn(city, source, religion, follows))
          );

          // Against what it last followed: a city that grew or shrank since may have changed already.
          state.refresh(city);
        });
      })
    ),

    // The Missionary: built in a city following a religion, which it carries, and spreads to a city it stands in or beside.
    ...buildCost(Missionary, MISSIONARY_COST, 'religion:city/build-cost'),
    ...unitYield(Missionary, 0, 1, 2, 1),
    // Its base yields too, which match its own type only: the Civilopedia shows them.
    ...unitYield(GreatProphet, 0, 1, 2, 1),
    // A traveller, as Civ1's Diplomat and Caravan: it can't take a city, needs no shield of support in the sets that
    //  charge one, and passes enemy units as they do.
    ...unitTraits(
      'religion:unit/trait',
      Missionary,
      NonCombatant,
      IgnoresZoneOfControl
    ),
    new BuildRule(
      'religion:city/build/missionary-needs-a-religion',
      Missionary,
      new Criterion(
        (city: City, BuildItem: unknown): boolean => BuildItem === Missionary
      ),
      new Effect(
        (city: City) =>
          new Criterion((): boolean => state.majority(city) !== null)
      )
    ),

    // A Missionary, or an Inquisitor, carries what its city follows as it's made. A Great Prophet's is its player's own (`religionOfUnit`).
    new Created(
      'religion:unit/created/religion',
      new Criterion(
        (unit: Unit): boolean =>
          unit instanceof Inquisitor ||
          (unit instanceof Missionary && !(unit instanceof GreatProphet))
      ),
      new Effect((unit: Unit): void => {
        const city = unit.city(),
          // A city can lose its majority as it grows and finish one in the same step, before its record is brought up
          //  to date: the Missionary carries what it was made following, as recorded.
          religion =
            city === null
              ? null
              : state.majority(city) ??
                game.extension(cityMajorities).forCity(city);

        if (religion !== null) {
          state.unitReligions().carry(unit, religion);
        }
      })
    ),
    // A city that comes to follow nothing stops building one, and one that comes to follow another religion pays what
    //  that religion's cost.
    new MajorityChanged(
      'religion:city/majority-changed/missionary-build',
      new Criterion((city: City): boolean => !city.destroyed()),
      new Effect((city: City, _: unknown, now: FoundedReligion | null): void =>
        game.cityBuilds
          .filter(
            (cityBuild) =>
              cityBuild.city() === city &&
              cityBuild.building()?.item() === Missionary
          )
          .forEach((cityBuild) =>
            now === null ? cityBuild.revalidate() : cityBuild.reprice()
          )
      )
    ),

    // One made where nothing was followed has its player's own religion, which it keeps as it changes hands.
    new Transferred(
      'religion:unit/transferred/religion',
      new Criterion(
        (unit: Unit): boolean =>
          unit instanceof Missionary &&
          !(unit instanceof GreatProphet) &&
          state.unitReligions().of(unit) === null
      ),
      new Effect((unit: Unit, _: Player, before: Player): void => {
        const religion = state.religionOf(before);

        if (religion !== null) {
          state.unitReligions().carry(unit, religion);
        }
      })
    ),

    // The Shrine: any city can build it, as Civilization V's needs only Pottery, and it's the first faith a player has,
    //  as no city gathers any of its own; gathers faith in its city; lost whenever the city is taken, as Civ1's Temple
    //  is, retaken by its founder or not.
    ...buildCost(Shrine, SHRINE_COST, 'religion:city/build-cost'),
    // The Gathering Hall isn't on any city's build list, so only faith buys it; its cost in shields is what it sells
    //  for, and what a set's upkeep would be reckoned from, as any building's.
    ...buildCost(
      GatheringHall,
      GATHERING_HALL_SHIELDS,
      'religion:city/build-cost'
    ),
    new BuildPriority(
      'religion:city/build-priority/shrine',
      new Criterion(
        (cityBuild: CityBuild, BuildItem: unknown): boolean =>
          BuildItem === Shrine &&
          game.cityGrowth.getByCity(cityBuild.city()).size() >=
            SHRINE_FROM_SIZE &&
          // One who founds nothing has little to spend faith on.
          state.foundsReligions(cityBuild.city().player())
      ),
      new Effect((): number => SHRINE_PRIORITY)
    ),
    new CityYield(
      'religion:city/yield/shrine',
      new Criterion((city: City): boolean =>
        game.cityImprovements
          .getByCity(city)
          .some((improvement): boolean => improvement instanceof Shrine)
      ),
      new Effect((): Yield => new Faith(SHRINE_FAITH, 'religion:shrine')),
      new Description({
        type: 'city_yield',
        subject: Shrine,
        yield: Faith,
        value: SHRINE_FAITH,
      })
    ),
    // A Gathering Hall gathers faith, wherever it stands.
    new CityYield(
      'religion:city/yield/gathering-hall',
      new Criterion((city: City): boolean =>
        game.cityImprovements
          .getByCity(city)
          .some((improvement): boolean => improvement instanceof GatheringHall)
      ),
      new Effect(
        (): Yield => new Faith(GATHERING_HALL_FAITH, 'religion:gathering-hall')
      ),
      new Description({
        type: 'city_yield',
        subject: GatheringHall,
        yield: Faith,
        value: GATHERING_HALL_FAITH,
      })
    ),
    // The rule set's own Temple gathers faith too, besides what the rule set has it do.
    new CityYield(
      'religion:city/yield/temple',
      new Criterion((city: City): boolean =>
        game.cityImprovements
          .getByCity(city)
          .some((improvement): boolean => improvement instanceof Temple)
      ),
      new Effect((): Yield => new Faith(TEMPLE_FAITH, 'religion:temple')),
      new Description({
        type: 'city_yield',
        subject: Temple,
        yield: Faith,
        value: TEMPLE_FAITH,
      })
    ),
    // And its Cathedral, more.
    new CityYield(
      'religion:city/yield/cathedral',
      new Criterion((city: City): boolean =>
        game.cityImprovements
          .getByCity(city)
          .some((improvement): boolean => improvement instanceof Cathedral)
      ),
      new Effect((): Yield => new Faith(CATHEDRAL_FAITH, 'religion:cathedral')),
      new Description({
        type: 'city_yield',
        subject: Cathedral,
        yield: Faith,
        value: CATHEDRAL_FAITH,
      })
    ),
    new Captured(
      'religion:city/captured/shrine',
      new Effect((city: City): void =>
        game.cityImprovements
          .getByCity(city)
          .filter((improvement): boolean => improvement instanceof Shrine)
          .forEach((improvement) => improvement.destroy())
      )
    ),
    // From the city's tile or one beside it, as Civilization V's spreads from the city's lands: a Missionary can't
    //  walk into another player's city. The action is aimed at the city's tile, where it was offered, as a page asks
    //  for an order by the tile it is aimed at (`unit.actions(to)`); the Missionary stays where it stands.
    new UnitActionRule(
      'religion:unit/action/spread-religion',
      hasMovesLeft,
      new Criterion(
        (unit: Unit, to: Tile, from: Tile): boolean =>
          to === from || to.isNeighbourOf(from)
      ),
      new Criterion((unit: Unit): boolean => unit instanceof Missionary),
      new Criterion(
        (unit: Unit, to: Tile): boolean => spreadableAt(unit, to) !== null
      ),
      new Effect(
        (unit: Unit, to: Tile, from: Tile): SpreadReligion =>
          new SpreadReligion(
            from,
            to,
            unit,
            cityAt(to)!,
            spreadableAt(unit, to)!,
            game.rules
          )
      )
    ),
    new Spread(
      'religion:unit/spread/missionary',
      new Criterion((unit: Unit): boolean => unit instanceof Missionary),
      new Effect((unit: Unit, city: City, religion: FoundedReligion): void => {
        const pressure = state.spreadPressure(
            unit as Missionary,
            city,
            religion
          ),
          followed = state.majority(city);

        // Scholars' Exchange: research for the founder, for spreading into a city following another religion.
        if (
          unit.player() === religion.founder() &&
          followed !== null &&
          followed !== religion &&
          state.holds(religion, ScholarsExchangeBelief)
        ) {
          // Through `filter`, as `getByPlayer` throws for a player without research of their own.
          game.playerResearch
            .filter((research) => research.player() === religion.founder())[0]
            ?.add(
              new Research(
                SCHOLARS_EXCHANGE_RESEARCH,
                'religion:ScholarsExchangeBelief'
              )
            );
        }

        // What it spreads lasts: only the pressure of the cities near it fades.
        state.pressures().add(city, religion, pressure);
        game.extension(lastingPressures).add(city, religion, pressure);
        state.refresh(city);

        const spreads = game.extension(missionarySpreads),
          used = spreads.forUnit(unit);

        // A spread is the Missionary's turn.
        unit.moves().set(0);

        if (used.use() >= state.spreadsOf(unit as Missionary)) {
          spreads.unregister(used);
          unit.destroy();
        }
      })
    ),

    // Welcome Gifts and Convert Offerings: a city first following a religion, other than its holy city as it's founded,
    //  gives its founder gold and faith.
    new MajorityChanged(
      'religion:city/majority-changed/converted',
      new Effect(
        (
          city: City,
          before: FoundedReligion | null,
          now: FoundedReligion | null
        ): void => {
          if (
            now === null ||
            now.holyCity() === city ||
            !game.extension(converted).convert(city, now)
          ) {
            return;
          }

          const founder = now.founder();

          if (state.holds(now, WelcomeGiftsBelief)) {
            // Through `filter`, as `getByPlayerAndType` throws for a player without a treasury of gold.
            game.playerTreasuries
              .filter(
                (treasury) =>
                  treasury.player() === founder && treasury.yield() === Gold
              )[0]
              ?.add(WELCOME_GIFTS_GOLD);
          }

          if (state.holds(now, ConvertOfferingsBelief)) {
            state.store(founder).add(CONVERT_OFFERINGS_FAITH);
          }
        }
      )
    ),
    // First Mission: a Missionary in the holy city as the religion is founded.
    new Founded(
      'religion:religion/founded/first-mission',
      new Criterion((religion: FoundedReligion): boolean =>
        state.holds(religion, FirstMissionBelief)
      ),
      new Effect((religion: FoundedReligion): void => {
        state
          .unitReligions()
          .carry(
            Missionary.build(
              religion.holyCity(),
              game.rules
            ) as unknown as Unit,
            religion
          );
      })
    ),

    // A building bought with faith sells for nothing, so faith can't be turned into gold: buying a Gathering Hall for
    //  faith and selling it for gold each turn, say. Before the sets' own sale values, whose first a treasury takes,
    //  and only where one of them sells it now at all, as a set allows one sale a turn.
    new Sell(
      'religion:city-improvement/sell/faith-bought',
      new High(),
      new Criterion(
        (improvement: CityImprovement): boolean =>
          game.extension(faithBought).has(improvement) &&
          otherSaleValue(improvement) !== null
      ),
      new Effect(
        (improvement: CityImprovement): SpendCost =>
          new SpendCost(otherSaleValue(improvement)!.resource(), 0)
      )
    ),
    // An improvement destroyed, sold or not, is forgotten.
    new CityImprovementDestroyed(
      'religion:city-improvement/destroyed/faith-bought',
      new Effect((improvement: CityImprovement): void =>
        game.extension(faithBought).forget(improvement)
      )
    ),

    // A city destroyed follows nothing now, which the rules are told, and its religion's records go with it.
    new CityDestroyed(
      'religion:city/destroyed',
      new Effect((city: City): void => {
        state.refresh(city);

        const majorities = game.extension(cityMajorities);

        state.pressures().forget(city);
        game.extension(lastingPressures).forget(city);
        game.extension(converted).forget(city);
        game
          .extension(faithBought)
          .entries()
          .filter((bought) => bought.improvement().city() === city)
          .forEach((bought) =>
            game.extension(faithBought).forget(bought.improvement())
          );
        majorities.unregister(
          ...majorities.entries().filter((majority) => majority.city() === city)
        );
      })
    ),

    // A Missionary or an Inquisitor destroyed, its spreads and its religion are forgotten.
    new UnitDestroyed(
      'religion:unit/destroyed',
      new Criterion(
        (unit: Unit): boolean =>
          unit instanceof Missionary || unit instanceof Inquisitor
      ),
      new Effect((unit: Unit): void => {
        const spreads = game.extension(missionarySpreads);

        spreads.unregister(
          ...spreads.entries().filter((used) => used.unit() === unit)
        );
        state.unitReligions().forget(unit);
      })
    ),

    // The add-on's strategies come first, for the actions they handle: they are registered after the set's, which
    //  would otherwise take every city's choice and every unit's turn before them.
    ...strategies.map(
      (strategy) =>
        new PriorityRule(
          `religion:strategy/priority/${strategy.constructor.name}`,
          new Criterion(
            (action: PlayerAction, candidate: Strategy): boolean =>
              candidate === strategy
          ),
          new Effect((): Priority => new Priority(STRATEGY_PRIORITY))
        )
    )
  );

  // A hut can hold faith, as one more of the outcomes a hut picks from evenly, where the rule set's huts pick among the
  //  outcomes offered (Civ1's, through `Action` rules): only where the set's own would give the unit something, so a
  //  Barbarian or an aircraft, which scatters a hut, still gets nothing.
  //  While it asks the others, it gives nothing itself: another add-on's rule of the same kind, asking this one in turn,
  //  is answered rather than asked back without end.
  let askingOthers = false;

  const hutFaith: GoodyHutActionRule = new GoodyHutActionRule(
    'religion:goody-hut/action/faith',
    new Criterion((goodyHut: GoodyHut, unit: Unit): boolean => {
      if (askingOthers) {
        return false;
      }

      askingOthers = true;

      try {
        return game.rules
          .get(GoodyHutActionRule)
          .some((rule) => rule !== hutFaith && rule.validate(goodyHut, unit));
      } finally {
        askingOthers = false;
      }
    }),
    new Effect(
      (goodyHut: GoodyHut, unit: Unit): FaithGoodyHut =>
        state.founded().byFounder(unit.player()) === null
          ? new FaithGoodyHut(goodyHut, unit, state, state.listedPantheonCost())
          : new ProphetRumoursGoodyHut(goodyHut, unit, state, GOODY_HUT_FAITH)
    )
  );

  game.rules.register(hutFaith);

  // The religious Wonders.
  registerWonders(game, state);
  // What the beliefs that change what a city makes do.
  registerBeliefRules(game, state);

  game.strategies.register(...strategies);

  // A Great Prophet enhances its religion before the Missionary's strategy would have it spread.
  const enhanceReligionNow = new EnhanceReligionNow(
    game.rules,
    game.landMasses,
    game.pathFinders,
    game.turn,
    state
  );

  game.rules.register(
    new PriorityRule(
      'religion:strategy/priority/EnhanceReligionNow',
      new Criterion(
        (action: PlayerAction, candidate: Strategy): boolean =>
          candidate === enhanceReligionNow
      ),
      new Effect((): Priority => new Priority(STRATEGY_PRIORITY - 1))
    )
  );
  game.strategies.register(enhanceReligionNow);

  registerInquisitor(game, state, STRATEGY_PRIORITY);

  // The Holy Site, and its strategy, after the Missionary's.
  registerHolySite(
    game,
    state,
    STRATEGY_PRIORITY,
    strategies.find(
      (strategy): strategy is UseMissionary => strategy instanceof UseMissionary
    )!
  );
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
