import {
  ALMSHOUSES_CITIZENS,
  ALMS_BOWLS_CITIES,
  BUILDING_BELIEF_BONUS,
  CATHEDRAL_CHOIRS_FAITH,
  CLOISTER_SCHOLARS_CITIZENS,
  COIN_SPIRITS_GOLD,
  COIN_SPIRITS_SIZE,
  COPYISTS_HALLS_CITIES,
  CRADLE_SONGS_FOOD,
  CRADLE_SONGS_SIZE,
  ELDER_COUNCILS_RESEARCH,
  ELDER_COUNCILS_SIZE,
  FAR_FLOCKS_CITIES,
  FEAST_DAYS_GOLD,
  FIRST_HEARTH_FAITH,
  HARVEST_PRAYERS_FOOD,
  HARVEST_PRAYERS_SIZE,
  HOLY_GRANARIES_FOOD,
  HOLY_GRANARIES_SHIELDS,
  HOME_FIRES_FAITH,
  HUMBLE_ORDERS_PERCENT,
  LARGE_CITY_SIZE,
  MARVEL_HYMNS_FAITH,
  MOTHER_SHRINE_FAITH,
  NIGHT_VIGILS_FAITH,
  SHRINE_BUILDERS_PERCENT,
  SMITHS_FIRE_SHIELDS,
  SMITHS_FIRE_SIZE,
  SPRING_KEEPERS_FAITH,
  STONE_RAISERS_PERCENT,
  TEMPLE_LANDS_GOLD,
  TERRAIN_BELIEF_BONUS,
  TERRAIN_BELIEF_WEIGHT,
  WORKING_FAITH_CITIZENS,
} from './numbers';
import {
  AlmsBowlsBelief,
  AlmshousesBelief,
  CathedralChoirsBelief,
  CloisterScholarsBelief,
  CommonTableBelief,
  CopyistsHallsBelief,
  FarFlocksBelief,
  FeastDaysBelief,
  FieldBlessingsBelief,
  FishersChapelsBelief,
  HarvestPrayersBelief,
  HolyGranariesBelief,
  HomeFiresBelief,
  HumbleOrdersBelief,
  LayBrothersBelief,
  MarvelHymnsBelief,
  MotherShrineBelief,
  MountainHermitsBelief,
  NightVigilsBelief,
  ShrineBuildersBelief,
  ShrineKeepersBelief,
  ShrineMarketsBelief,
  TempleLandsBelief,
  TempleScribesBelief,
  TempleWorkshopsBelief,
  TerracePsalmsBelief,
  WaysideWellsBelief,
  WoodwrightsRiteBelief,
  WorkingFaithBelief,
} from '@civ-clone/base-religion-beliefs/Beliefs';
import {
  CoinSpiritsBelief,
  CradleSongsBelief,
  DeepDelversBelief,
  DuneSongsBelief,
  ElderCouncilsBelief,
  FirstHearthBelief,
  FordShrinesBelief,
  GroveKeepersBelief,
  HerdWatchersBelief,
  HuntersMoonBelief,
  MarshLanternsBelief,
  MountainOraclesBelief,
  NetBlessersBelief,
  OpenFurrowsBelief,
  SeedMothersBelief,
  SmithsFireBelief,
  SnowWatchersBelief,
  SpringKeepersBelief,
  StoneRaisersBelief,
  TideCallersBelief,
} from '@civ-clone/base-pantheon-beliefs/Beliefs';
import { BeliefType } from '@civ-clone/core-religion/Belief';
import BuildCostModifier from '@civ-clone/core-city-build/Rules/BuildCostModifier';
import BuildItem from '@civ-clone/core-city-build/BuildItem';
import Cathedral from '@civ-clone/base-city-improvement-cathedral/Cathedral';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import CityTileYield from '@civ-clone/core-city/Rules/CityTileYield';
import CityYield from '@civ-clone/core-city/Rules/Yield';
import Criterion from '@civ-clone/core-rule/Criterion';
import Description from '@civ-clone/core-rule/Description';
import Effect from '@civ-clone/core-rule/Effect';
import Faith from '@civ-clone/base-yield-faith/Faith';
import Food from '@civ-clone/base-terrain-yield-food/Food';
import FoundedReligion from '@civ-clone/core-religion/FoundedReligion';
import Game from '@civ-clone/core-game/Game';
import Gold from '@civ-clone/base-city-yield-gold/Gold';
import Missionary from './Missionary';
import Player from '@civ-clone/core-player/Player';
import Production from '@civ-clone/base-terrain-yield-production/Production';
import ReligionState from './lib/state';
import Research from '@civ-clone/core-science/Yields/Research';
import Shrine from './Shrine';
import Temple from '@civ-clone/base-city-improvement-temple/Temple';
import Tile from '@civ-clone/core-world/Tile';
import Wonder from '@civ-clone/core-wonder/Wonder';
import Yield from '@civ-clone/core-yield/Yield';
import YieldModifier from '@civ-clone/core-city/Rules/YieldModifier';
import { Attack, Defence } from '@civ-clone/core-unit/Yields';
import {
  BELIEF_WEIGHT,
  COMMON_RITES_CITIES,
  COMMON_RITES_MOST,
  CONTENT_PRIORITY,
  GREAT_HALLS_SIZE,
  GUARDIAN_VOWS_PERCENT,
  HUMBLE_HEARTHS_FOOD,
  HUMBLE_HEARTHS_SIZE,
  KINDRED_FIRES_SIZE,
  QUIET_ROOMS_SIZE,
  WAR_DRUMS_FAITH,
  WATCH_STONES_PERCENT,
  ZEALOUS_RANKS_PERCENT,
} from './numbers';
import {
  CommonRitesBelief,
  GreatHallsBelief,
  GuardianVowsBelief,
  HumbleHearthsBelief,
  QuietRoomsBelief,
  ZealousRanksBelief,
} from '@civ-clone/base-religion-beliefs/Beliefs';
import {
  GatheringHallContent,
  CommonRitesContent,
  GreatHallsContent,
  KindredFiresContent,
  QuietRoomsContent,
  RiverBlessingContent,
} from './Yields';
import {
  KindredFiresBelief,
  RiverBlessingBelief,
  WarDrumsBelief,
  WatchStonesBelief,
} from '@civ-clone/base-pantheon-beliefs/Beliefs';
import Cost from '@civ-clone/core-city/Rules/Cost';
import GatheringHall from './GatheringHall';
import Defeated from '@civ-clone/core-unit/Rules/Defeated';
import Strength from '@civ-clone/core-unit/Rules/Strength';
import Unhappiness from '@civ-clone/base-city-yield-unhappiness/Unhappiness';
import Unit from '@civ-clone/core-unit/Unit';
import { cityMajorities } from '@civ-clone/core-religion/CityMajority';
import MajorityChanged from '@civ-clone/core-religion/Rules/MajorityChanged';
import Priority from '@civ-clone/core-rule/Priority';
import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';
import { typeNameOf } from '@civ-clone/core-data-object/DataObject';

type YieldType = typeof Yield;

// What is sea in one set or another: Civilization III has three kinds where Civ1 and Civ2 have Ocean alone.
const SEA = ['Coast', 'Sea', 'Ocean'];

// The name of a class, or of an instance's class, as a save names it.
const nameOf = (value: object): string =>
  typeNameOf(value.constructor as never);

/**
 * What the beliefs that change what a city makes do: more food, shields, gold, research or faith, from the squares it
 *  works, the buildings it has or the citizens following its religion. Each works through the yield rules every rule
 *  set runs (`CityTileYield`, `CityYield`, `YieldModifier`) and the yields both sets share (Food, Production, Gold,
 *  Research, Faith), so it does the same under any rules.
 *
 * A square is matched by the names of its terrain and the terrain features on it, as the sets name them: Civ1's Arctic
 *  is Civ2's Glacier, and Civ1's River is a terrain where Civ2's is a feature, so a belief names both. A belief that
 *  needs a terrain feature some sets haven't is offered only where the game has one of those it names
 *  (`ReligionState#needs`).
 */
export const registerBeliefRules = (game: Game, state: ReligionState): void => {
  // Who a belief helps: the player whose pantheon holds it; each city following the religion that holds it; or the
  //  founder's own cities following their religion.
  const pantheonOf =
      (belief: BeliefType) =>
      (city: City): boolean =>
        state.belief(city.player()) === belief,
    // Asked for each square of each city as its yields are worked out, so the city's religion, which takes longer to
    //  work out, is only asked once some religion holds the belief.
    following =
      (belief: BeliefType) =>
      (city: City): boolean =>
        state.heldBeliefs().isHeld(belief) &&
        state.holds(state.majority(city), belief),
    foundersOwn =
      (belief: BeliefType) =>
      (city: City): boolean => {
        const religion = state.religionOf(city.player());

        return (
          religion !== null &&
          state.holds(religion, belief) &&
          state.majority(city) === religion
        );
      },
    // The religion `city` is the holy city of, if that religion holds `belief` and its founder holds the city, as
    //  Pilgrim Roads has it: a founder belief helps its founder, so a captor gets none of it, and the founder has it
    //  again once they retake the city.
    holyCityOf = (city: City, belief: BeliefType): FoundedReligion | null =>
      state
        .founded()
        .entries()
        .find(
          (founded) =>
            state.holyCityOf(founded) === city &&
            founded.founder() === city.player() &&
            state.holds(founded, belief)
        ) ?? null,
    // The cities following `religion`, as last recorded, those of `except` left out.
    followingCities = (
      religion: FoundedReligion,
      except: Player | null = null
    ): number =>
      game
        .extension(cityMajorities)
        .entries()
        .filter(
          (majority) =>
            majority.religion() === religion &&
            !majority.city().destroyed() &&
            majority.city().player() !== except
        ).length,
    has = (city: City, Building: typeof CityImprovement): boolean =>
      game.cityImprovements
        .getByCity(city)
        .some((improvement): boolean => improvement instanceof Building),
    // The names of `tile`'s terrain and the terrain features on it.
    namesOn = (tile: Tile): string[] => [
      nameOf(tile.terrain()),
      ...game.terrainFeatures
        .getByTerrain(tile.terrain())
        .map((feature) => nameOf(feature)),
    ],
    matches = (tile: Tile, names: string[]): boolean =>
      namesOn(tile).some((name) => names.includes(name)),
    // How many of the squares `player`'s cities work `names` match, for how much a computer player wants the belief.
    worked = (player: Player, names: string[]): number =>
      state
        .cities(player)
        .flatMap((city) => city.tilesWorked().entries())
        .filter((tile) => matches(tile, names)).length;

  // What each belief that gives more on squares gives: `Type`, `value` more, on the squares `names` match (or the
  //  city's own, `ownSquare`), for the player whose pantheon holds it or each city following the religion that does.
  type SquareBelief = {
    Type: YieldType;
    value: number;
    names: Set<string>;
    ownSquare: boolean;
    source: string;
  };

  const pantheonSquares = new Map<BeliefType, SquareBelief>(),
    followerSquares = new Map<BeliefType, SquareBelief>(),
    // The names on each terrain, as they're asked for on each square each time a city's yields are worked out.
    terrainNames = new WeakMap<object, Set<string>>(),
    namesOnTile = (tile: Tile): Set<string> => {
      const terrain = tile.terrain();
      let names = terrainNames.get(terrain);

      if (names === undefined) {
        names = new Set(namesOn(tile));
        terrainNames.set(terrain, names);
      }

      return names;
    };

  // A belief that gives `value` more `Type` on each square of `terrains` or with `features` a city it helps works, as
  //  the city sees the square: on the map, in the city screen and as the city places its workers. All are given by one
  //  rule (`squareRule`), which looks up what a city has once rather than once for each belief.
  const terrainBelief = (
    belief: BeliefType,
    helps: 'pantheon' | 'following',
    Type: YieldType,
    names: { terrains?: string[]; features?: string[]; ownSquare?: boolean },
    value: number = TERRAIN_BELIEF_BONUS
  ): never[] => {
    const all = [...(names.terrains ?? []), ...(names.features ?? [])];

    if (names.features !== undefined && names.terrains === undefined) {
      state.needs(belief, names.features);
    }

    if (!names.ownSquare) {
      state.weigh(
        belief,
        (player) => TERRAIN_BELIEF_WEIGHT * value * worked(player, all)
      );
    }

    (helps === 'pantheon' ? pantheonSquares : followerSquares).set(belief, {
      Type,
      value,
      names: new Set(all),
      ownSquare: names.ownSquare ?? false,
      source: `religion:${nameOf(belief.prototype)}`,
    });

    return [];
  };

  // What a city has of these beliefs, worked out again only when a pantheon is founded, a belief is held, a city
  //  follows another religion or a turn passes (`generation`).
  let generation = 0;

  const citySquares = new WeakMap<
      City,
      { stamp: string; beliefs: SquareBelief[] }
    >(),
    squaresFor = (city: City): SquareBelief[] => {
      const stamp = `${generation}:${state.pantheons().length}:${
          state.heldBeliefs().length
        }:${game.turn.value()}:${city.player().id()}`,
        known = citySquares.get(city);

      if (known !== undefined && known.stamp === stamp) {
        return known.beliefs;
      }

      const pantheonBelief = state.belief(city.player()),
        followed = [...followerSquares.keys()].some((belief) =>
          state.heldBeliefs().isHeld(belief)
        )
          ? state.majority(city)
          : null,
        beliefs = [
          ...(pantheonBelief !== null && pantheonSquares.has(pantheonBelief)
            ? [pantheonSquares.get(pantheonBelief)!]
            : []),
          ...(followed === null
            ? []
            : [...followerSquares.entries()]
                .filter(([belief]) => state.holds(followed, belief))
                .map(([, square]) => square)),
        ];

      citySquares.set(city, { stamp, beliefs });

      return beliefs;
    };

  // The one rule that gives what the square beliefs give. At the default priority, so after a set's own changes to a
  //  square (Civ2's pollution, a government's penalty): a belief's bonus is given whole, as a building's is. Registered only once one is held, as a rule set with no
  //  `CityTileYield` rules of its own (Civ1's) has the city use each square's own yields without copying them.
  const squareRule = new CityTileYield(
      'religion:city/tile-yield/square-beliefs',
      new Criterion(
        (city: City, tile: Tile): boolean => squaresFor(city).length > 0
      ),
      new Effect((city: City, tile: Tile, yields: Yield[]): void =>
        squaresFor(city)
          .filter((square) =>
            square.ownSquare
              ? tile === city.tile()
              : [...namesOnTile(tile)].some((name) => square.names.has(name))
          )
          .forEach((square) => {
            // Added to the square's own yield of the kind, where it has one, so that each kind is one yield.
            const existing = yields.find(
              (tileYield) => tileYield.constructor === square.Type
            );

            if (existing !== undefined) {
              existing.add(square.value, square.source);

              return;
            }

            yields.push(new square.Type(square.value, square.source));
          })
      )
    ),
    // Whether one of the square beliefs is held: a pantheon's, or a religion's.
    squareBeliefHeld = (): boolean =>
      state
        .pantheons()
        .entries()
        .some((pantheon) => pantheonSquares.has(pantheon.belief())) ||
      [...followerSquares.keys()].some((belief) =>
        state.heldBeliefs().isHeld(belief)
      );

  let squareRuleRegistered = false;

  /** Registers the square beliefs' rule, once one of them is held. */
  const ensureSquareRule = (): void => {
    if (squareRuleRegistered || !squareBeliefHeld()) {
      return;
    }

    squareRuleRegistered = true;
    game.rules.register(squareRule);
  };

  // A belief that gives a city it helps `amount` more `Type`, where that is more than none: worked out once.
  const cityBelief = (
    belief: BeliefType,
    helps: (city: City) => boolean,
    Type: YieldType,
    amount: (city: City) => number
  ): CityYield => {
    const source = `religion:${nameOf(belief.prototype)}`;

    return new CityYield(
      `religion:city/yield/${nameOf(belief.prototype)}`,
      new Criterion((city: City): boolean => helps(city)),
      new Effect((city: City): Yield[] => {
        const value = amount(city);

        return value > 0 ? [new Type(value, source)] : [];
      })
    );
  };

  // A belief that gives a city it helps with `Building` `value` more `Type`.
  const buildingBelief = (
    belief: BeliefType,
    Building: typeof CityImprovement,
    Type: YieldType,
    value: number = BUILDING_BELIEF_BONUS
  ): CityYield => {
    const source = `religion:${nameOf(belief.prototype)}:${typeNameOf(
      Building as never
    )}`;

    return new CityYield(
      `religion:city/yield/${nameOf(belief.prototype)}/${typeNameOf(
        Building as never
      )}`,
      new Criterion(
        (city: City): boolean => following(belief)(city) && has(city, Building)
      ),
      new Effect((city: City): Yield => new Type(value, source))
    );
  };

  // The holy city's own, for the religion that holds `belief`, while its founder holds the city, as Pilgrim Roads has it.
  const holyCityBelief = (
    belief: BeliefType,
    Type: YieldType,
    amount: (religion: FoundedReligion) => number
  ): CityYield =>
    cityBelief(
      belief,
      (city) => state.heldBeliefs().isHeld(belief),
      Type,
      (city) => {
        const religion = holyCityOf(city, belief);

        return religion === null ? 0 : amount(religion);
      }
    );

  // Each city following its religion, 1 for each `per` of its citizens following it.
  const perFollowers =
    (per: number) =>
    (city: City): number =>
      Math.floor(state.followersOf(city, state.majority(city)!) / per);

  // Worked out again once a city follows another religion; and the square beliefs' rule registered once one is held,
  //  as a pantheon is founded or a religion founded or enhanced, or as a game is loaded that has one.
  state.whenBeliefsChange(() => {
    generation++;
    ensureSquareRule();
  });

  game.rules.register(
    new MajorityChanged(
      'religion:city/majority-changed/square-beliefs',
      new Effect((): void => {
        generation++;
      })
    ),
    // A loaded game's beliefs: asked as the first city's yields are worked out, before its squares are. Nothing more
    //  is given here.
    new CityYield(
      'religion:city/yield/square-beliefs',
      new Priority(0),
      new Effect((): Yield[] => {
        ensureSquareRule();

        return [];
      })
    ),
    // Pantheon beliefs.
    ...terrainBelief(GroveKeepersBelief, 'pantheon', Faith, {
      terrains: ['Forest'],
    }),
    ...terrainBelief(MountainOraclesBelief, 'pantheon', Faith, {
      terrains: ['Hills', 'Mountains'],
    }),
    ...terrainBelief(DuneSongsBelief, 'pantheon', Faith, {
      terrains: ['Desert'],
    }),
    ...terrainBelief(TideCallersBelief, 'pantheon', Production, {
      terrains: SEA,
    }),
    ...terrainBelief(HuntersMoonBelief, 'pantheon', Food, {
      features: ['Game', 'Furs', 'Ivory', 'Pheasant'],
    }),
    ...terrainBelief(HerdWatchersBelief, 'pantheon', Faith, {
      features: ['Horse', 'Buffalo', 'Cattle'],
    }),
    ...terrainBelief(MarshLanternsBelief, 'pantheon', Faith, {
      terrains: ['Swamp', 'Jungle'],
    }),
    ...terrainBelief(SnowWatchersBelief, 'pantheon', Faith, {
      terrains: ['Tundra', 'Arctic', 'Glacier'],
    }),
    ...terrainBelief(NetBlessersBelief, 'pantheon', Food, {
      features: ['Fish', 'Whales'],
    }),
    ...terrainBelief(DeepDelversBelief, 'pantheon', Production, {
      features: ['Coal', 'Iron'],
    }),
    ...terrainBelief(OpenFurrowsBelief, 'pantheon', Faith, {
      terrains: ['Plains'],
    }),
    ...terrainBelief(
      SpringKeepersBelief,
      'pantheon',
      Faith,
      { features: ['Oasis'] },
      SPRING_KEEPERS_FAITH
    ),
    // A river is a terrain in Civ1 and a feature in Civ2.
    ...terrainBelief(FordShrinesBelief, 'pantheon', Faith, {
      terrains: ['River'],
      features: ['River'],
    }),
    // Seed Mothers: the city's own square.
    ...terrainBelief(SeedMothersBelief, 'pantheon', Food, { ownSquare: true }),
    cityBelief(
      SmithsFireBelief,
      pantheonOf(SmithsFireBelief),
      Production,
      (city) => (state.size(city) >= SMITHS_FIRE_SIZE ? SMITHS_FIRE_SHIELDS : 0)
    ),
    cityBelief(
      ElderCouncilsBelief,
      pantheonOf(ElderCouncilsBelief),
      Research,
      (city) =>
        state.size(city) >= ELDER_COUNCILS_SIZE ? ELDER_COUNCILS_RESEARCH : 0
    ),
    cityBelief(CoinSpiritsBelief, pantheonOf(CoinSpiritsBelief), Gold, (city) =>
      state.size(city) >= COIN_SPIRITS_SIZE ? COIN_SPIRITS_GOLD : 0
    ),
    cityBelief(
      FirstHearthBelief,
      pantheonOf(FirstHearthBelief),
      Faith,
      (city) =>
        state.cities(city.player())[0] === city ? FIRST_HEARTH_FAITH : 0
    ),
    cityBelief(CradleSongsBelief, pantheonOf(CradleSongsBelief), Food, (city) =>
      state.size(city) <= CRADLE_SONGS_SIZE ? CRADLE_SONGS_FOOD : 0
    ),
    // Stone Raisers: more shields, from what the city's yield rules made, while it builds a Wonder.
    new YieldModifier(
      'religion:city/yield-modifier/StoneRaisersBelief',
      new Criterion((city: City): boolean => {
        if (!pantheonOf(StoneRaisersBelief)(city)) {
          return false;
        }

        // A city with no build record, as a test's may be, builds nothing.
        let building = null;

        try {
          building = game.cityBuilds.getByCity(city).building();
        } catch {
          return false;
        }

        return (
          building !== null &&
          (building.item() as { prototype?: unknown }).prototype instanceof
            Wonder
        );
      }),
      new Effect(
        (city: City, yields: Yield[], base: Yield[]): Yield =>
          new Production(
            Math.floor(
              (reduceYield(base, Production) * STONE_RAISERS_PERCENT) / 100
            ),
            'religion:StoneRaisersBelief'
          )
      )
    ),

    // Founder beliefs.
    holyCityBelief(AlmsBowlsBelief, Gold, (religion) =>
      Math.floor(followingCities(religion) / ALMS_BOWLS_CITIES)
    ),
    cityBelief(
      TempleLandsBelief,
      foundersOwn(TempleLandsBelief),
      Gold,
      () => TEMPLE_LANDS_GOLD
    ),
    holyCityBelief(FarFlocksBelief, Research, (religion) =>
      Math.floor(
        followingCities(religion, religion.founder()) / FAR_FLOCKS_CITIES
      )
    ),
    holyCityBelief(MotherShrineBelief, Faith, () => MOTHER_SHRINE_FAITH),
    cityBelief(
      HomeFiresBelief,
      foundersOwn(HomeFiresBelief),
      Faith,
      () => HOME_FIRES_FAITH
    ),
    holyCityBelief(CopyistsHallsBelief, Research, (religion) =>
      Math.floor(followingCities(religion) / COPYISTS_HALLS_CITIES)
    ),
    holyCityBelief(HolyGranariesBelief, Food, () => HOLY_GRANARIES_FOOD),
    // A second rule of the belief's, for its shields.
    new CityYield(
      'religion:city/yield/HolyGranariesBelief/shields',
      new Criterion(
        (city: City): boolean => holyCityOf(city, HolyGranariesBelief) !== null
      ),
      new Effect(
        (): Yield =>
          new Production(HOLY_GRANARIES_SHIELDS, 'religion:HolyGranariesBelief')
      )
    ),
    // Shrine Builders and Humble Orders: the founder's Shrines, and the religion's Missionaries, whoever's city makes
    //  them, cost fewer shields.
    ...(
      [
        [
          ShrineBuildersBelief,
          Shrine,
          SHRINE_BUILDERS_PERCENT,
          (city) => state.religionOf(city.player()),
        ],
        [
          HumbleOrdersBelief,
          Missionary,
          HUMBLE_ORDERS_PERCENT,
          (city) => state.majority(city),
        ],
      ] as [
        BeliefType,
        unknown,
        number,
        (city: City) => FoundedReligion | null
      ][]
    ).map(
      ([belief, Item, percent, religionFor]) =>
        new BuildCostModifier(
          `religion:city/build-cost-modifier/${nameOf(belief.prototype)}`,
          new Criterion(
            (item: BuildItem, city: City | null): boolean =>
              item.item() === Item &&
              city !== null &&
              state.holds(religionFor(city), belief)
          ),
          new Effect(
            (item: BuildItem, city: City | null, cost: number): number =>
              Math.round((cost * (100 - percent)) / 100)
          )
        )
    ),

    // Follower beliefs.
    buildingBelief(ShrineKeepersBelief, Shrine, Faith),
    buildingBelief(CommonTableBelief, Shrine, Food),
    buildingBelief(CommonTableBelief, Temple, Food),
    cityBelief(
      WorkingFaithBelief,
      following(WorkingFaithBelief),
      Production,
      perFollowers(WORKING_FAITH_CITIZENS)
    ),
    cityBelief(
      MarvelHymnsBelief,
      following(MarvelHymnsBelief),
      Faith,
      (city) =>
        MARVEL_HYMNS_FAITH *
        game.wonders.getByCity(city).filter((wonder) => !wonder.destroyed())
          .length
    ),
    buildingBelief(TempleScribesBelief, Temple, Research),
    ...terrainBelief(FishersChapelsBelief, 'following', Food, {
      terrains: SEA,
    }),
    ...terrainBelief(WoodwrightsRiteBelief, 'following', Production, {
      terrains: ['Forest'],
    }),
    ...terrainBelief(TerracePsalmsBelief, 'following', Food, {
      terrains: ['Hills'],
    }),
    ...terrainBelief(WaysideWellsBelief, 'following', Food, {
      terrains: ['Desert'],
    }),
    // Research for each Mountains square worked, as a square's own research isn't counted the same way by every set.
    cityBelief(
      MountainHermitsBelief,
      following(MountainHermitsBelief),
      Research,
      (city) =>
        TERRAIN_BELIEF_BONUS *
        city
          .tilesWorked()
          .entries()
          .filter((tile) => matches(tile, ['Mountains'])).length
    ),
    cityBelief(
      HarvestPrayersBelief,
      following(HarvestPrayersBelief),
      Food,
      (city) =>
        state.size(city) >= HARVEST_PRAYERS_SIZE ? HARVEST_PRAYERS_FOOD : 0
    ),
    cityBelief(
      CloisterScholarsBelief,
      following(CloisterScholarsBelief),
      Research,
      perFollowers(CLOISTER_SCHOLARS_CITIZENS)
    ),
    cityBelief(
      AlmshousesBelief,
      following(AlmshousesBelief),
      Gold,
      perFollowers(ALMSHOUSES_CITIZENS)
    ),
    buildingBelief(
      CathedralChoirsBelief,
      Cathedral,
      Faith,
      CATHEDRAL_CHOIRS_FAITH
    ),
    buildingBelief(TempleWorkshopsBelief, Temple, Production),
    buildingBelief(ShrineMarketsBelief, Shrine, Gold),
    cityBelief(NightVigilsBelief, following(NightVigilsBelief), Faith, (city) =>
      state.size(city) >= LARGE_CITY_SIZE ? NIGHT_VIGILS_FAITH : 0
    ),
    cityBelief(FeastDaysBelief, following(FeastDaysBelief), Gold, (city) =>
      state.size(city) >= LARGE_CITY_SIZE ? FEAST_DAYS_GOLD : 0
    ),
    buildingBelief(LayBrothersBelief, Shrine, Production),
    ...terrainBelief(FieldBlessingsBelief, 'following', Food, {
      terrains: ['Plains'],
    }),
    cityBelief(
      HumbleHearthsBelief,
      following(HumbleHearthsBelief),
      Food,
      (city) =>
        state.size(city) <= HUMBLE_HEARTHS_SIZE ? HUMBLE_HEARTHS_FOOD : 0
    )
  );

  // A belief that makes `amount` of a city's unhappy citizens content, where it helps, no more than are unhappy: as a
  //  set's Temple does, and after it, so it calms what the set's own buildings leave. The cap is the city's net
  //  unhappiness, as Civ1's Temple has it; Civ2's buildings calm none of its military unhappiness, which a belief there
  //  may count (civ-clone/plugin-religion#3), though Civ2's stages calm no more than its buildings may.
  const contentBelief = (
    belief: BeliefType,
    helps: (city: City) => boolean,
    Content: new (value: number, provider: string) => Yield,
    amount: (city: City) => number
  ): Cost =>
    new Cost(
      `religion:city/cost/${nameOf(belief.prototype)}`,
      // Just after the sets' own buildings (`Low`), whichever registers first, and before martial law and the
      //  Wonders.
      new Priority(CONTENT_PRIORITY),
      new Criterion(
        (city: City, yields: Yield[]): boolean =>
          reduceYield(yields, Unhappiness) > 0 && helps(city)
      ),
      new Effect((city: City, yields: Yield[]): Yield[] => {
        const value = Math.min(amount(city), reduceYield(yields, Unhappiness));

        return value > 0
          ? [new Content(value, `religion:${nameOf(belief.prototype)}`)]
          : [];
      })
    );

  // How much stronger, as a share of what it is now, `value` is made.
  const strengthen = (value: Attack | Defence, percent: number, by: string) =>
    value.add((value.value() * percent) / 100, `religion:${by}`);

  // The city on `unit`'s square, if any.
  const cityUnder = (unit: Unit): City | null =>
    game.cities.getByTile(unit.tile());

  // A computer player wants River Blessing where their cities work a river.
  state.weigh(RiverBlessingBelief, (player) =>
    worked(player, ['River']) > 0 ? BELIEF_WEIGHT : 0
  );

  game.rules.register(
    // A Gathering Hall calms a citizen in its city, wherever it stands, as a building does.
    new Cost(
      'religion:city/cost/gathering-hall',
      new Priority(CONTENT_PRIORITY),
      new Criterion(
        (city: City, yields: Yield[]): boolean =>
          reduceYield(yields, Unhappiness) > 0 && has(city, GatheringHall)
      ),
      new Effect(
        (city: City): Yield =>
          new GatheringHallContent(1, 'religion:gathering-hall')
      ),
      new Description({ type: 'content', subject: GatheringHall, value: 1 })
    ),
    contentBelief(
      KindredFiresBelief,
      pantheonOf(KindredFiresBelief),
      KindredFiresContent,
      (city) => (state.size(city) >= KINDRED_FIRES_SIZE ? 1 : 0)
    ),
    contentBelief(
      RiverBlessingBelief,
      pantheonOf(RiverBlessingBelief),
      RiverBlessingContent,
      (city) =>
        city
          .tilesWorked()
          .entries()
          .some((tile) => namesOnTile(tile).has('River'))
          ? 1
          : 0
    ),
    contentBelief(
      CommonRitesBelief,
      (city) => {
        if (!state.heldBeliefs().isHeld(CommonRitesBelief)) {
          return false;
        }

        const religion = state.religionOf(city.player());

        return religion !== null && state.holds(religion, CommonRitesBelief);
      },
      CommonRitesContent,
      (city) =>
        Math.min(
          COMMON_RITES_MOST,
          Math.floor(
            followingCities(state.religionOf(city.player())!) /
              COMMON_RITES_CITIES
          )
        )
    ),
    contentBelief(
      QuietRoomsBelief,
      (city) =>
        following(QuietRoomsBelief)(city) &&
        state.size(city) >= QUIET_ROOMS_SIZE &&
        has(city, Shrine),
      QuietRoomsContent,
      () => 1
    ),
    contentBelief(
      GreatHallsBelief,
      (city) =>
        following(GreatHallsBelief)(city) &&
        state.size(city) >= GREAT_HALLS_SIZE &&
        has(city, Temple),
      GreatHallsContent,
      () => 1
    ),

    // Watch Stones: its pantheon's units defending their own cities.
    new Strength(
      'religion:unit/strength/WatchStonesBelief',
      new Criterion((attacker: Unit, defender: Unit): boolean => {
        const city = cityUnder(defender);

        return (
          city !== null &&
          city.player() === defender.player() &&
          state.belief(defender.player()) === WatchStonesBelief
        );
      }),
      new Effect(
        (attacker: Unit, defender: Unit, attack: Attack, defence: Defence) =>
          strengthen(defence, WATCH_STONES_PERCENT, 'WatchStonesBelief')
      )
    ),
    // Guardian Vows: units defending their own city, where it follows the religion that holds it.
    new Strength(
      'religion:unit/strength/GuardianVowsBelief',
      new Criterion((attacker: Unit, defender: Unit): boolean => {
        const city = cityUnder(defender);

        return (
          city !== null &&
          city.player() === defender.player() &&
          following(GuardianVowsBelief)(city)
        );
      }),
      new Effect(
        (attacker: Unit, defender: Unit, attack: Attack, defence: Defence) =>
          strengthen(defence, GUARDIAN_VOWS_PERCENT, 'GuardianVowsBelief')
      )
    ),
    // Zealous Ranks: the founder's units attacking a city that follows another religion.
    new Strength(
      'religion:unit/strength/ZealousRanksBelief',
      new Criterion((attacker: Unit, defender: Unit): boolean => {
        const religion = state.religionOf(attacker.player()),
          city = cityUnder(defender);

        if (
          religion === null ||
          city === null ||
          !state.holds(religion, ZealousRanksBelief)
        ) {
          return false;
        }

        const follows = state.majority(city);

        return follows !== null && follows !== religion;
      }),
      new Effect(
        (attacker: Unit, defender: Unit, attack: Attack, defence: Defence) =>
          strengthen(attack, ZEALOUS_RANKS_PERCENT, 'ZealousRanksBelief')
      )
    ),

    // War Drums: faith for each battle its pantheon's units win (`Defeated` is the loser's, then the winner's).
    new Defeated(
      'religion:unit/defeated/WarDrumsBelief',
      new Criterion(
        (loser: Unit, winner: Unit): boolean =>
          state.belief(winner.player()) === WarDrumsBelief
      ),
      new Effect((loser: Unit, winner: Unit): void =>
        state.store(winner.player()).add(WAR_DRUMS_FAITH)
      )
    )
  );
};

export default registerBeliefRules;
