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
import { cityMajorities } from '@civ-clone/core-religion/CityMajority';
import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';
import { typeNameOf } from '@civ-clone/core-data-object/DataObject';

type YieldType = typeof Yield;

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
    // The religion `city` is the holy city of, if that religion holds `belief`, as Pilgrim Roads has it: whoever holds
    //  the city.
    holyCityOf = (city: City, belief: BeliefType): FoundedReligion | null =>
      state
        .founded()
        .entries()
        .find(
          (founded) =>
            founded.holyCity() === city && state.holds(founded, belief)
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

  // A belief that gives `value` more `Type` on each square of `terrains` or with `features` a city it helps works, as
  //  the city sees the square: on the map, in the city screen and as the city places its workers.
  const terrainBelief = (
    belief: BeliefType,
    helps: (belief: BeliefType) => (city: City) => boolean,
    Type: YieldType,
    names: { terrains?: string[]; features?: string[] },
    value: number = TERRAIN_BELIEF_BONUS
  ): CityTileYield => {
    const all = [...(names.terrains ?? []), ...(names.features ?? [])],
      source = `religion:${nameOf(belief.prototype)}`;

    if (names.features !== undefined && names.terrains === undefined) {
      state.needs(belief, names.features);
    }

    state.weigh(
      belief,
      (player) => TERRAIN_BELIEF_WEIGHT * value * worked(player, all)
    );

    return new CityTileYield(
      `religion:city/tile-yield/${nameOf(belief.prototype)}`,
      new Criterion(
        (city: City, tile: Tile): boolean =>
          helps(belief)(city) && matches(tile, all)
      ),
      new Effect((city: City, tile: Tile, yields: Yield[]): void => {
        yields.push(new Type(value, source));
      })
    );
  };

  // A belief that gives a city it helps `amount` more `Type`, where that is more than none.
  const cityBelief = (
    belief: BeliefType,
    helps: (city: City) => boolean,
    Type: YieldType,
    amount: (city: City) => number
  ): CityYield => {
    const source = `religion:${nameOf(belief.prototype)}`;

    return new CityYield(
      `religion:city/yield/${nameOf(belief.prototype)}`,
      new Criterion((city: City): boolean => helps(city) && amount(city) > 0),
      new Effect((city: City): Yield => new Type(amount(city), source))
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

  // The holy city's own, for the religion that holds `belief`.
  const holyCityBelief = (
    belief: BeliefType,
    Type: YieldType,
    amount: (religion: FoundedReligion) => number
  ): CityYield =>
    cityBelief(
      belief,
      (city) => holyCityOf(city, belief) !== null,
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

  game.rules.register(
    // Pantheon beliefs.
    terrainBelief(GroveKeepersBelief, pantheonOf, Faith, {
      terrains: ['Forest'],
    }),
    terrainBelief(MountainOraclesBelief, pantheonOf, Faith, {
      terrains: ['Hills', 'Mountains'],
    }),
    terrainBelief(DuneSongsBelief, pantheonOf, Faith, {
      terrains: ['Desert'],
    }),
    terrainBelief(TideCallersBelief, pantheonOf, Production, {
      terrains: ['Ocean'],
    }),
    terrainBelief(HuntersMoonBelief, pantheonOf, Food, {
      features: ['Game', 'Furs', 'Ivory', 'Pheasant'],
    }),
    terrainBelief(HerdWatchersBelief, pantheonOf, Faith, {
      features: ['Horse', 'Buffalo'],
    }),
    terrainBelief(MarshLanternsBelief, pantheonOf, Faith, {
      terrains: ['Swamp', 'Jungle'],
    }),
    terrainBelief(SnowWatchersBelief, pantheonOf, Faith, {
      terrains: ['Tundra', 'Arctic', 'Glacier'],
    }),
    terrainBelief(NetBlessersBelief, pantheonOf, Food, {
      features: ['Fish', 'Whales'],
    }),
    terrainBelief(DeepDelversBelief, pantheonOf, Production, {
      features: ['Coal', 'Iron'],
    }),
    terrainBelief(OpenFurrowsBelief, pantheonOf, Faith, {
      terrains: ['Plains'],
    }),
    terrainBelief(
      SpringKeepersBelief,
      pantheonOf,
      Faith,
      { features: ['Oasis'] },
      SPRING_KEEPERS_FAITH
    ),
    // A river is a terrain in Civ1 and a feature in Civ2.
    terrainBelief(FordShrinesBelief, pantheonOf, Faith, {
      terrains: ['River'],
      features: ['River'],
    }),
    // Seed Mothers: the city's own square.
    new CityTileYield(
      'religion:city/tile-yield/SeedMothersBelief',
      new Criterion(
        (city: City, tile: Tile): boolean =>
          tile === city.tile() && pantheonOf(SeedMothersBelief)(city)
      ),
      new Effect((city: City, tile: Tile, yields: Yield[]): void => {
        yields.push(
          new Food(TERRAIN_BELIEF_BONUS, 'religion:SeedMothersBelief')
        );
      })
    ),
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
        const [cityBuild] = game.cityBuilds
            .entries()
            .filter((entry) => entry.city() === city),
          building = cityBuild?.building() ?? null;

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
    // Shrine Builders and Humble Orders: the founder's Shrines and Missionaries cost fewer shields.
    ...(
      [
        [ShrineBuildersBelief, Shrine, SHRINE_BUILDERS_PERCENT],
        [HumbleOrdersBelief, Missionary, HUMBLE_ORDERS_PERCENT],
      ] as [BeliefType, unknown, number][]
    ).map(
      ([belief, Item, percent]) =>
        new BuildCostModifier(
          `religion:city/build-cost-modifier/${nameOf(belief.prototype)}`,
          new Criterion(
            (item: BuildItem, city: City | null): boolean =>
              item.item() === Item &&
              city !== null &&
              state.holdsFor(city.player(), belief)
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
      (city) => MARVEL_HYMNS_FAITH * game.wonders.getByCity(city).length
    ),
    buildingBelief(TempleScribesBelief, Temple, Research),
    terrainBelief(FishersChapelsBelief, following, Food, {
      terrains: ['Ocean'],
    }),
    terrainBelief(WoodwrightsRiteBelief, following, Production, {
      terrains: ['Forest'],
    }),
    terrainBelief(TerracePsalmsBelief, following, Food, {
      terrains: ['Hills'],
    }),
    terrainBelief(WaysideWellsBelief, following, Food, {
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
    terrainBelief(FieldBlessingsBelief, following, Food, {
      terrains: ['Plains'],
    })
  );
};

export default registerBeliefRules;
