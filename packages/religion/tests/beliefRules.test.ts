import {
  ALMS_BOWLS_CITIES,
  BUILDING_BELIEF_BONUS,
  FIRST_HEARTH_FAITH,
  MISSIONARY_COST,
  HOLY_GRANARIES_FOOD,
  MOTHER_SHRINE_FAITH,
  PILGRIM_ROADS_CITIES,
  SHRINE_COST,
  SMITHS_FIRE_SHIELDS,
  SMITHS_FIRE_SIZE,
  TERRAIN_BELIEF_BONUS,
  WORKING_FAITH_CITIZENS,
  PRESSURE_PER_CITIZEN,
  HOME_FIRES_FAITH,
  FAR_FLOCKS_CITIES,
  COPYISTS_HALLS_CITIES,
  STONE_RAISERS_PERCENT,
  CONVERT_OFFERINGS_FAITH,
  PROPHETS_CHORUS_SPREADS,
  RETOLD_TALES_SPREADS,
  WATCHFUL_ELDERS_PERCENT,
  WELCOME_GIFTS_GOLD,
} from '../numbers';
import Founded from '@civ-clone/core-religion/Rules/Founded';
import { Attack, Defence } from '@civ-clone/core-unit/Yields';
import {
  CommonRitesBelief,
  GreatHallsBelief,
  GuardianVowsBelief,
  HumbleHearthsBelief,
  QuietRoomsBelief,
  ZealousRanksBelief,
} from '@civ-clone/base-religion-beliefs/Beliefs';
import {
  CommonRitesContent,
  GatheringHallContent,
  GreatHallsContent,
  KindredFiresContent,
  QuietRoomsContent,
  RiverBlessingContent,
} from '../Yields';
import {
  KindredFiresBelief,
  RiverBlessingBelief,
  WarDrumsBelief,
  WatchStonesBelief,
} from '@civ-clone/base-pantheon-beliefs/Beliefs';
import {
  COMMON_RITES_CITIES,
  COMMON_RITES_MOST,
  GREAT_HALLS_SIZE,
  GUARDIAN_VOWS_PERCENT,
  HUMBLE_HEARTHS_FOOD,
  HUMBLE_HEARTHS_SIZE,
  KINDRED_FIRES_SIZE,
  QUIET_ROOMS_SIZE,
  WAR_DRUMS_FAITH,
  WATCH_STONES_PERCENT,
  ZEALOUS_RANKS_PERCENT,
} from '../numbers';
import Criterion from '@civ-clone/core-rule/Criterion';
import Defeated from '@civ-clone/core-unit/Rules/Defeated';
import Strength from '@civ-clone/core-unit/Rules/Strength';
import Temple from '@civ-clone/base-city-improvement-temple/Temple';
import Build from '@civ-clone/core-city-build/Rules/Build';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import Cathedral from '@civ-clone/base-city-improvement-cathedral/Cathedral';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import CityImprovementCreated from '@civ-clone/core-city-improvement/Rules/Created';
import {
  GatheringHallsBelief,
  OpenDoorsBelief,
} from '@civ-clone/base-religion-beliefs/Beliefs';
import GatheringHall from '../GatheringHall';
import { faithBought } from '../FaithBought';
import Sell from '@civ-clone/core-treasury/Rules/Sell';
import CityCost from '@civ-clone/core-city/Rules/Cost';
import SpendCost from '@civ-clone/core-treasury/SpendCost';
import PlayerTreasury from '@civ-clone/core-treasury/PlayerTreasury';
import BuyWithFaith from '@civ-clone/core-religion/BuyWithFaith';
import {
  GATHERING_HALL_COST,
  GATHERING_HALL_FAITH,
  GATHERING_HALL_SHIELDS,
  OPEN_DOORS_CATHEDRAL_FAITH,
  OPEN_DOORS_TEMPLE_FAITH,
} from '../numbers';
import Unhappiness from '@civ-clone/base-city-yield-unhappiness/Unhappiness';
import UnitCreated from '@civ-clone/core-unit/Rules/Created';
import Unit from '@civ-clone/core-unit/Unit';
import GreatProphet from '../GreatProphet';
import CityYield from '@civ-clone/core-city/Rules/Yield';
import Effect from '@civ-clone/core-rule/Effect';
import Research from '@civ-clone/core-science/Yields/Research';
import Wonder from '@civ-clone/core-wonder/Wonder';
import {
  AlmsBowlsBelief,
  ConvertOfferingsBelief,
  CopyistsHallsBelief,
  FirstMissionBelief,
  ProphetsChorusBelief,
  RetoldTalesBelief,
  WatchfulEldersBelief,
  WelcomeGiftsBelief,
  FarFlocksBelief,
  FishersChapelsBelief,
  HomeFiresBelief,
  HolyGranariesBelief,
  MotherShrineBelief,
  PilgrimRoadsBelief,
  ShrineBuildersBelief,
  ShrineKeepersBelief,
  WorkingFaithBelief,
  HumbleOrdersBelief,
} from '@civ-clone/base-religion-beliefs/Beliefs';
import {
  FirstHearthBelief,
  GroveKeepersBelief,
  HerdWatchersBelief,
  NetBlessersBelief,
  SmithsFireBelief,
  SeedMothersBelief,
  StoneRaisersBelief,
} from '@civ-clone/base-pantheon-beliefs/Beliefs';
import { BeliefType } from '@civ-clone/core-religion/Belief';
import BuildItem from '@civ-clone/core-city-build/BuildItem';
import City from '@civ-clone/core-city/City';
import CityGrowth from '@civ-clone/core-city-growth/CityGrowth';
import Faith from '@civ-clone/base-yield-faith/Faith';
import FaithPrice from '../Rules/FaithPrice';
import Food from '@civ-clone/base-terrain-yield-food/Food';
import FoundedReligion from '@civ-clone/core-religion/FoundedReligion';
import Game from '@civ-clone/core-game/Game';
import Generator from '@civ-clone/core-world-generator/Generator';
import Gold from '@civ-clone/base-city-yield-gold/Gold';
import HeldBelief from '@civ-clone/core-religion/HeldBelief';
import { Land, Water } from '@civ-clone/core-terrain/Types';
import Missionary from '../Missionary';
import Pantheon from '@civ-clone/core-religion/Pantheon';
import Player from '@civ-clone/core-player/Player';
import Production from '@civ-clone/base-terrain-yield-production/Production';
import Religion from '@civ-clone/core-religion/Religion';
import ReligionState from '../lib/state';
import Shrine from '../Shrine';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';
import Yield from '@civ-clone/core-yield/Yield';
import Tiles from '@civ-clone/core-city/Rules/Tiles';
import Tileset from '@civ-clone/core-world/Tileset';
import { expect } from 'chai';
import { foundedReligions } from '@civ-clone/core-religion/FoundedReligion';
import { pantheonBeliefs } from '@civ-clone/core-religion/BeliefRegistry';
import { pantheons } from '@civ-clone/core-religion/Pantheon';
import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';
import register from '../registerRules';
import { stateOf } from '../lib/state';

class TestReligion extends Religion {}

class OtherReligion extends Religion {}

// Terrains named as the sets name theirs, which is how the beliefs know them.
class Plains extends Land {}
class Forest extends Land {}
class Ocean extends Water {}
class Coast extends Water {}
class Sea extends Water {}
class River extends Land {}

// A world of plains, with a Forest at (1, 0) and an Ocean at (2, 0).
class TestGenerator extends Generator {
  async generate(): Promise<Terrain[]> {
    return new Array(this.height() * this.width())
      .fill(0)
      .map(
        (zero, index): Terrain =>
          index === 1 ? new Forest() : index === 2 ? new Ocean() : new Plains()
      );
  }
}

const setUp = async () => {
  const game = new Game(),
    player = new Player(game.rules),
    other = new Player(game.rules),
    sizes = new Map<City, number>();

  register(game);
  // As every rule set has one: what a city can work, here its own tile alone.
  game.rules.register(
    new Tiles(new Effect((city: City): Tileset => new Tileset(city.tile())))
  );

  const world = await new World(
      new TestGenerator(5, 5),
      game.rules,
      game.landMasses
    ).build(),
    state = stateOf(game) as ReligionState,
    addCity = (tile: Tile, owner: Player = player): City => {
      const city = new City(owner, tile, 'City', game.rules, game.workedTiles);

      game.cities.register(city);
      game.cityGrowth.register(
        Object.assign(Object.create(CityGrowth.prototype), {
          city: (): City => city,
          destroyed: (): boolean => false,
          id: (): string => `CityGrowth-${city.id()}`,
          size: (): number => sizes.get(city) ?? 1,
        }) as CityGrowth
      );

      return city;
    },
    city = addCity(world.get(0, 0)),
    religion = new FoundedReligion(
      TestReligion,
      player,
      city,
      1,
      game.extension(foundedReligions)
    ),
    // `followers` of `city`'s citizens follow the religion, of `size`.
    follows = (followingCity: City, size: number, followers = size): void => {
      sizes.set(followingCity, size);
      state
        .pressures()
        .add(followingCity, religion, followers * PRESSURE_PER_CITIZEN * 2);
      // As the game does, telling the rules of its change of religion.
      state.refresh(followingCity);
    },
    holds = (belief: BeliefType): void => {
      const held = state.heldBeliefs();

      held.register(new HeldBelief(religion, belief, held));
      // As a loaded game does, before its squares are asked for.
      city.yields();
    },
    pantheon = (belief: BeliefType, owner: Player = player): void => {
      game.extension(pantheonBeliefs).register(belief);
      game
        .extension(pantheons)
        .register(new Pantheon(owner, belief, 1, game.extension(pantheons)));
      city.yields();
    },
    tileYield = (on: Tile, Type: typeof Yield, of: City = city): number =>
      reduceYield(of.tileYields(on), Type),
    cityYield = (Type: typeof Yield, of: City = city): number =>
      reduceYield(of.yields(), Type);

  game.extension(foundedReligions).register(religion);

  return {
    addCity,
    city,
    cityYield,
    follows,
    game,
    holds,
    other,
    pantheon,
    player,
    sizes,
    state,
    tileYield,
    world,
  };
};

describe('the beliefs that change what a city makes', (): void => {
  it('should give a pantheon’s player more on the squares of its terrain, and no one else', async (): Promise<void> => {
    const { addCity, other, pantheon, tileYield, world } = await setUp(),
      forest = world.get(1, 0),
      theirs = addCity(world.get(4, 4), other);

    expect(tileYield(forest, Faith)).to.equal(0);

    pantheon(GroveKeepersBelief);

    expect(tileYield(forest, Faith)).to.equal(TERRAIN_BELIEF_BONUS);
    expect(tileYield(world.get(3, 0), Faith)).to.equal(0);
    expect(tileYield(forest, Faith, theirs)).to.equal(0);
  });

  it('should give a city its own square more with Seed Mothers', async (): Promise<void> => {
    const { city, pantheon, tileYield, world } = await setUp(),
      before = tileYield(city.tile(), Food);

    pantheon(SeedMothersBelief);

    expect(tileYield(city.tile(), Food)).to.equal(
      before + TERRAIN_BELIEF_BONUS
    );
    expect(tileYield(world.get(3, 0), Food)).to.equal(0);
  });

  it('should give a larger city more with Smith’s Fire', async (): Promise<void> => {
    const { cityYield, pantheon, sizes, city } = await setUp();

    pantheon(SmithsFireBelief);

    expect(cityYield(Production)).to.equal(0);

    sizes.set(city, SMITHS_FIRE_SIZE);

    expect(cityYield(Production)).to.equal(SMITHS_FIRE_SHIELDS);
  });

  it('should give the oldest city more with First Hearth', async (): Promise<void> => {
    const { addCity, cityYield, other, pantheon, world } = await setUp(),
      firstCity = addCity(world.get(2, 2), other),
      younger = addCity(world.get(4, 4), other);

    pantheon(FirstHearthBelief, other);

    expect(cityYield(Faith, firstCity)).to.equal(FIRST_HEARTH_FAITH);
    expect(cityYield(Faith, younger)).to.equal(0);
  });

  it('should give each city following a religion with a terrain follower belief more on that terrain', async (): Promise<void> => {
    const { follows, holds, city, tileYield, world } = await setUp(),
      ocean = world.get(2, 0),
      before = tileYield(ocean, Food);

    holds(FishersChapelsBelief);

    expect(tileYield(ocean, Food)).to.equal(before);

    follows(city, 2);

    expect(tileYield(ocean, Food)).to.equal(before + TERRAIN_BELIEF_BONUS);
  });

  it('should count the coast and the open sea as it does the ocean, where a set tells them apart', async (): Promise<void> => {
    const { follows, holds, city, tileYield, world } = await setUp(),
      tile = world.get(2, 0);

    follows(city, 2);

    [Coast, Sea].forEach((SeaType) => {
      Object.assign(tile, { _terrain: new SeaType() });
      tile.clearYieldCache(null);
      expect(tile.terrain().constructor).to.equal(SeaType);
    });

    const before = tileYield(tile, Food);

    holds(FishersChapelsBelief);

    [Coast, Sea].forEach((SeaType) => {
      Object.assign(tile, { _terrain: new SeaType() });
      tile.clearYieldCache(null);
      expect(tileYield(tile, Food), SeaType.name).to.equal(
        before + TERRAIN_BELIEF_BONUS
      );
    });
  });

  it('should give a following city’s Shrine more with Shrine Keepers, and its followers shields with Working Faith', async (): Promise<void> => {
    const { city, cityYield, follows, game, holds, state } = await setUp();

    follows(city, WORKING_FAITH_CITIZENS * 2);
    game.cityImprovements.register(new Shrine(city, game.rules));

    const before = cityYield(Faith);

    holds(ShrineKeepersBelief);
    holds(WorkingFaithBelief);

    expect(cityYield(Faith) - before).to.equal(BUILDING_BELIEF_BONUS);
    expect(cityYield(Production)).to.equal(
      Math.floor(
        state.followersOf(city, state.majority(city)!) / WORKING_FAITH_CITIZENS
      )
    );
    expect(cityYield(Production)).to.be.above(0);
  });

  it('should give the holy city more with Mother Shrine and Alms Bowls, and the founder’s following cities with Home Fires', async (): Promise<void> => {
    const { addCity, city, cityYield, follows, holds, world } = await setUp(),
      others = [1, 2, 3].map((x) => addCity(world.get(x, 4)));

    [city, ...others].forEach((following) => follows(following, 2));

    const holyBefore = cityYield(Faith),
      otherBefore = cityYield(Faith, others[0]);

    holds(MotherShrineBelief);
    holds(AlmsBowlsBelief);
    holds(HomeFiresBelief);

    // Four cities follow it: one gold, in the holy city only.
    expect(cityYield(Gold)).to.equal(4 / ALMS_BOWLS_CITIES);
    expect(cityYield(Gold, others[0])).to.equal(0);
    expect(cityYield(Faith) - holyBefore).to.equal(
      MOTHER_SHRINE_FAITH + HOME_FIRES_FAITH
    );
    expect(cityYield(Faith, others[0]) - otherBefore).to.equal(
      HOME_FIRES_FAITH
    );
  });

  it('should give a holy city’s founder beliefs only while its founder holds it, and again once they retake it', async (): Promise<void> => {
    const { addCity, city, cityYield, follows, holds, other, player, world } =
        await setUp(),
      others = [1, 2, 3].map((x) => addCity(world.get(x, 4))),
      theirs = [1, 3].map((x) => addCity(world.get(x, 2), other));

    [city, ...others, ...theirs].forEach((following) => follows(following, 2));

    const before = {
        gold: cityYield(Gold),
        faith: cityYield(Faith),
        food: cityYield(Food),
        research: cityYield(Research),
      },
      // What the holy city makes beyond what it made before its beliefs.
      gained = () => ({
        gold: cityYield(Gold) - before.gold,
        faith: cityYield(Faith) - before.faith,
        food: cityYield(Food) - before.food,
        research: cityYield(Research) - before.research,
      });

    holds(MotherShrineBelief);
    holds(AlmsBowlsBelief);
    holds(HolyGranariesBelief);
    holds(PilgrimRoadsBelief);
    holds(FarFlocksBelief);

    // Six cities follow it, two of them the other player's.
    const held = {
      gold: Math.floor(6 / ALMS_BOWLS_CITIES),
      faith: MOTHER_SHRINE_FAITH + Math.floor(6 / PILGRIM_ROADS_CITIES),
      food: HOLY_GRANARIES_FOOD,
      research: Math.floor(theirs.length / FAR_FLOCKS_CITIES),
    };

    expect(gained()).to.eql(held);
    expect(Object.values(held).every((value) => value > 0)).to.equal(true);

    city.capture(other);

    expect(gained()).to.eql({ gold: 0, faith: 0, food: 0, research: 0 });

    city.capture(player);

    expect(gained()).to.eql(held);
  });

  it('should give the holy city research for other players’ cities with Far Flocks, and for all with Copyists’ Halls', async (): Promise<void> => {
    const { addCity, city, cityYield, follows, holds, other, world } =
        await setUp(),
      own = [1, 2, 3].map((x) => addCity(world.get(x, 4))),
      theirs = [1, 3].map((x) => addCity(world.get(x, 2), other));

    [city, ...own, ...theirs].forEach((following) => follows(following, 2));
    holds(FarFlocksBelief);

    expect(cityYield(Research)).to.equal(
      Math.floor(theirs.length / FAR_FLOCKS_CITIES)
    );

    holds(CopyistsHallsBelief);

    expect(cityYield(Research)).to.equal(
      Math.floor(theirs.length / FAR_FLOCKS_CITIES) +
        Math.floor(6 / COPYISTS_HALLS_CITIES)
    );
  });

  it('should give more on a square with a terrain feature, added to its own yield of the kind', async (): Promise<void> => {
    const { city, game, pantheon, tileYield, world } = await setUp(),
      fishSquare = world.get(2, 0);

    class Fish {}

    game.terrainFeatures.getByTerrain = (terrain) =>
      terrain === fishSquare.terrain() ? [new Fish() as never] : [];

    const before = tileYield(fishSquare, Food);

    pantheon(NetBlessersBelief);

    expect(tileYield(fishSquare, Food) - before).to.equal(TERRAIN_BELIEF_BONUS);
    expect(tileYield(world.get(3, 0), Food)).to.equal(0);
    // Added to the square's own food, so that it has one.
    expect(
      city
        .tileYields(fishSquare)
        .filter((tileYield) => tileYield instanceof Food).length
    ).to.equal(1);
  });

  it('should give a city building a Wonder more shields with Stone Raisers', async (): Promise<void> => {
    const { cityYield, game, pantheon } = await setUp();

    class TestWonder extends Wonder {}

    game.rules.register(
      new CityYield(new Effect((): Yield => new Production(8, 'test')))
    );
    game.cityBuilds.getByCity = () =>
      ({ building: () => ({ item: () => TestWonder }) } as never);

    pantheon(StoneRaisersBelief);

    expect(cityYield(Production)).to.equal(
      8 + (8 * STONE_RAISERS_PERCENT) / 100
    );
  });

  it('should make the founder’s Shrines cost fewer shields, and the religion’s Missionaries in any city following it', async (): Promise<void> => {
    const { addCity, city, follows, game, holds, other, world } = await setUp(),
      theirs = addCity(world.get(4, 4), other),
      cost = (Item: unknown, of: City = city): number =>
        new BuildItem(Item as never, of, game.rules).cost().value();

    expect(cost(Shrine)).to.equal(SHRINE_COST);
    expect(cost(Missionary)).to.equal(MISSIONARY_COST);

    holds(ShrineBuildersBelief);
    holds(HumbleOrdersBelief);

    expect(cost(Shrine)).to.equal(Math.round(SHRINE_COST * 0.7));
    // Its own city following nothing, a Missionary made there wouldn't be the religion's.
    expect(cost(Missionary)).to.equal(MISSIONARY_COST);

    follows(city, 2);
    follows(theirs, 2);

    expect(cost(Missionary)).to.equal(Math.round(MISSIONARY_COST * 0.7));
    expect(cost(Missionary, theirs)).to.equal(
      Math.round(MISSIONARY_COST * 0.7)
    );
    expect(cost(Shrine, theirs)).to.equal(SHRINE_COST);
  });

  it('should offer a belief needing a terrain feature only where the game has one', async (): Promise<void> => {
    const { game, player, state } = await setUp();

    game
      .extension(pantheonBeliefs)
      .register(HerdWatchersBelief, NetBlessersBelief, GroveKeepersBelief);
    state.store(player).add(1000);

    // A game that says nothing of its terrain features has them all.
    expect(state.pantheonBeliefsFor(player)).to.eql([
      HerdWatchersBelief,
      NetBlessersBelief,
      GroveKeepersBelief,
    ]);

    class Fish {}

    // As a set's registry holds its features' classes.
    game.availableTerrainFeatures.entries = () => [Fish as never];

    expect(state.pantheonBeliefsFor(player)).to.eql([
      NetBlessersBelief,
      GroveKeepersBelief,
    ]);
  });

  describe('the beliefs that act on events', (): void => {
    it('should give the founder gold and faith the first time a city follows the religion, not its holy city', async (): Promise<void> => {
      const { addCity, city, follows, game, holds, player, state, world } =
          await setUp(),
        other = addCity(world.get(3, 3)),
        treasury = { value: 0 };

      game.playerTreasuries.filter = (() => [
        {
          add: (value: number) => {
            treasury.value += value;
          },
        },
      ]) as never;
      holds(WelcomeGiftsBelief);
      holds(ConvertOfferingsBelief);

      const faith = state.store(player).value();

      // The holy city following it gives nothing.
      follows(city, 2);

      expect(treasury.value).to.equal(0);
      expect(state.store(player).value()).to.equal(faith);

      follows(other, 2);

      expect(treasury.value).to.equal(WELCOME_GIFTS_GOLD);
      expect(state.store(player).value() - faith).to.equal(
        CONVERT_OFFERINGS_FAITH
      );

      // Following nothing and back again isn't the first time.
      state.pressures().forget(other);
      state.refresh(other);
      follows(other, 2);

      expect(treasury.value).to.equal(WELCOME_GIFTS_GOLD);
      expect(state.store(player).value() - faith).to.equal(
        CONVERT_OFFERINGS_FAITH
      );
    });

    it('should let Missionaries and Great Prophets spread more times with Retold Tales and Prophets’ Chorus', async (): Promise<void> => {
      const { city, game, holds, player, state } = await setUp(),
        missionary = new Missionary(city, player, city.tile(), game.rules),
        prophet = new GreatProphet(city, player, city.tile(), game.rules),
        before = [state.spreadsOf(missionary), state.spreadsOf(prophet)];

      holds(RetoldTalesBelief);
      holds(ProphetsChorusBelief);

      expect(state.spreadsOf(missionary) - before[0]).to.equal(
        RETOLD_TALES_SPREADS
      );
      expect(state.spreadsOf(prophet) - before[1]).to.equal(
        PROPHETS_CHORUS_SPREADS
      );
    });

    it('should have other religions’ Missionaries press less hard on a city following a religion with Watchful Elders', async (): Promise<void> => {
      const { city, follows, game, holds, other, state } = await setUp(),
        theirs = new FoundedReligion(
          OtherReligion,
          other,
          city,
          1,
          game.extension(foundedReligions)
        ),
        missionary = new Missionary(city, other, city.tile(), game.rules);

      follows(city, 2);

      const full = state.spreadPressure(missionary, city, theirs);

      holds(WatchfulEldersBelief);

      expect(state.spreadPressure(missionary, city, theirs)).to.equal(
        Math.round((full * (100 - WATCHFUL_ELDERS_PERCENT)) / 100)
      );
    });

    it('should give a Missionary in the holy city as a religion holding First Mission is founded', async (): Promise<void> => {
      const { city, game, holds, state } = await setUp(),
        religion = state.founded().entries()[0]!;

      // As a set does, registering each unit as it's made.
      game.rules.register(
        new UnitCreated(
          new Effect((unit: Unit): void => game.units.register(unit))
        )
      );
      holds(FirstMissionBelief);
      game.rules.process(Founded, religion);

      expect(
        game.units
          .getByTile(city.tile())
          .some((unit) => unit instanceof Missionary)
      ).to.equal(true);
    });
  });

  describe('the beliefs that make citizens content, and that change battles', (): void => {
    // `unhappy` of `city`'s citizens unhappy, as a set's rules have them, before its buildings and the beliefs.
    const unhappy = (game: Game, city: City, unhappy: number): void =>
      game.rules.register(
        new CityYield(
          new Criterion((of: City): boolean => of === city),
          new Effect((): Yield => new Unhappiness(unhappy, 'test'))
        )
      );

    it('should make an unhappy citizen content in a larger city of Kindred Fires’ pantheon, no more than are unhappy', async (): Promise<void> => {
      const { addCity, city, game, other, pantheon, sizes, world } =
          await setUp(),
        theirs = addCity(world.get(4, 4), other);

      unhappy(game, city, 2);
      unhappy(game, theirs, 2);
      pantheon(KindredFiresBelief);
      sizes.set(city, KINDRED_FIRES_SIZE - 1);
      sizes.set(theirs, KINDRED_FIRES_SIZE);

      expect(reduceYield(city.yields(), KindredFiresContent)).to.equal(0);
      expect(reduceYield(theirs.yields(), KindredFiresContent)).to.equal(0);

      sizes.set(city, KINDRED_FIRES_SIZE);

      expect(reduceYield(city.yields(), KindredFiresContent)).to.equal(-1);
      expect(reduceYield(city.yields(), Unhappiness)).to.equal(1);
    });

    it('should make no citizen content where none is unhappy', async (): Promise<void> => {
      const { city, pantheon, sizes } = await setUp();

      pantheon(KindredFiresBelief);
      sizes.set(city, KINDRED_FIRES_SIZE);

      expect(
        city
          .yields()
          .some((cityYield) => cityYield instanceof KindredFiresContent)
      ).to.equal(false);
    });

    it('should make an unhappy citizen content in a city of River Blessing’s pantheon working a river', async (): Promise<void> => {
      const { city, game, pantheon } = await setUp(),
        river = { terrain: () => new River() };

      unhappy(game, city, 1);
      pantheon(RiverBlessingBelief);

      expect(reduceYield(city.yields(), RiverBlessingContent)).to.equal(0);

      city.tilesWorked = (() => ({ entries: () => [river] })) as never;

      expect(reduceYield(city.yields(), RiverBlessingContent)).to.equal(-1);
    });

    it('should make content in the founder’s cities for every 4 cities following with Common Rites, 2 at most', async (): Promise<void> => {
      const { addCity, city, follows, game, holds, world } = await setUp(),
        // 12, and the holy city: 13 following, which would be 3 content without the cap.
        cities = [1, 2, 3, 4].flatMap((x) => [
          addCity(world.get(x, 1)),
          addCity(world.get(x, 2)),
          addCity(world.get(x, 4)),
        ]);

      unhappy(game, city, 3);
      holds(CommonRitesBelief);
      cities.slice(0, COMMON_RITES_CITIES - 1).forEach((of) => follows(of, 1));

      expect(reduceYield(city.yields(), CommonRitesContent)).to.equal(0);

      follows(cities[COMMON_RITES_CITIES - 1]!, 1);

      expect(reduceYield(city.yields(), CommonRitesContent)).to.equal(-1);

      cities.forEach((of) => follows(of, 1));
      follows(city, 1);

      expect(reduceYield(city.yields(), CommonRitesContent)).to.equal(
        -COMMON_RITES_MOST
      );

      // No more than are unhappy.
      const calm = addCity(world.get(0, 4));

      unhappy(game, calm, 1);

      expect(reduceYield(calm.yields(), CommonRitesContent)).to.equal(-1);
      expect(reduceYield(calm.yields(), Unhappiness)).to.equal(0);
    });

    it('should have a Shrine and a Temple make one more content in a larger city following the religion', async (): Promise<void> => {
      const { city, follows, game, holds } = await setUp();

      unhappy(game, city, 3);
      holds(QuietRoomsBelief);
      holds(GreatHallsBelief);
      follows(city, GREAT_HALLS_SIZE);

      expect(reduceYield(city.yields(), QuietRoomsContent)).to.equal(0);

      game.cityImprovements.register(new Shrine(city, game.rules));
      game.cityImprovements.register(new Temple(city, game.rules));

      expect(reduceYield(city.yields(), QuietRoomsContent)).to.equal(-1);
      expect(reduceYield(city.yields(), GreatHallsContent)).to.equal(-1);

      follows(city, QUIET_ROOMS_SIZE);

      expect(reduceYield(city.yields(), GreatHallsContent)).to.equal(0);
    });

    it('should give a small city following the religion more food with Humble Hearths', async (): Promise<void> => {
      const { city, cityYield, follows, holds } = await setUp();

      follows(city, HUMBLE_HEARTHS_SIZE + 1);

      const before = cityYield(Food);

      holds(HumbleHearthsBelief);

      expect(cityYield(Food)).to.equal(before);

      follows(city, HUMBLE_HEARTHS_SIZE);

      expect(cityYield(Food) - before).to.equal(HUMBLE_HEARTHS_FOOD);
    });

    // The defence `defender` has against `attacker`, of 10, and the attack `attacker` has, of 10, after the rules.
    const battle = (game: Game, attacker: Unit, defender: Unit) => {
      const attack = new Attack(10),
        defence = new Defence(10);

      game.rules.process(Strength, attacker, defender, attack, defence);

      return { attack: attack.value(), defence: defence.value() };
    };

    class Warrior extends Unit {}

    it('should make units defending their own cities stronger with Watch Stones and Guardian Vows', async (): Promise<void> => {
      const { city, follows, game, holds, other, pantheon, player, world } =
          await setUp(),
        defender = new Warrior(city, player, city.tile(), game.rules),
        outside = new Warrior(city, player, world.get(1, 1), game.rules),
        attacker = new Warrior(null, other, world.get(1, 1), game.rules);

      expect(battle(game, attacker, defender).defence).to.equal(10);

      pantheon(WatchStonesBelief);

      expect(battle(game, attacker, defender).defence).to.equal(
        10 * (1 + WATCH_STONES_PERCENT / 100)
      );
      expect(battle(game, attacker, outside).defence).to.equal(10);

      holds(GuardianVowsBelief);
      follows(city, 2);

      expect(battle(game, attacker, defender).defence).to.be.closeTo(
        10 *
          (1 + WATCH_STONES_PERCENT / 100) *
          (1 + GUARDIAN_VOWS_PERCENT / 100),
        0.001
      );
    });

    it('should make the founder’s units attacking a city following another religion stronger with Zealous Ranks', async (): Promise<void> => {
      const {
          addCity,
          city,
          follows,
          game,
          holds,
          other,
          player,
          state,
          world,
        } = await setUp(),
        theirs = addCity(world.get(4, 4), other),
        defender = new Warrior(theirs, other, theirs.tile(), game.rules),
        attacker = new Warrior(null, player, world.get(3, 3), game.rules),
        rival = new FoundedReligion(
          OtherReligion,
          other,
          theirs,
          1,
          game.extension(foundedReligions)
        );

      game.extension(foundedReligions).register(rival);
      holds(ZealousRanksBelief);

      expect(battle(game, attacker, defender).attack).to.equal(10);

      state.pressures().add(theirs, rival, PRESSURE_PER_CITIZEN * 2);
      state.refresh(theirs);

      expect(battle(game, attacker, defender).attack).to.equal(
        10 * (1 + ZEALOUS_RANKS_PERCENT / 100)
      );
      // Not the rival's units, attacking a city following another religion.
      const ours = new Warrior(city, player, city.tile(), game.rules);

      follows(city, 2);

      expect(battle(game, defender, ours).attack).to.equal(10);
    });

    it('should give War Drums’ player faith for each battle their units win', async (): Promise<void> => {
      const { city, game, other, pantheon, player, state, world } =
          await setUp(),
        ours = new Warrior(city, player, city.tile(), game.rules),
        theirs = new Warrior(null, other, world.get(1, 1), game.rules),
        faith = state.store(player).value();

      pantheon(WarDrumsBelief);
      game.rules.process(Defeated, theirs, ours, null as never);

      expect(state.store(player).value() - faith).to.equal(WAR_DRUMS_FAITH);

      game.rules.process(Defeated, ours, theirs, null as never);

      expect(state.store(player).value() - faith).to.equal(WAR_DRUMS_FAITH);
    });
  });

  describe('Open Doors', (): void => {
    class SetTemple extends Temple {}
    class SetCathedral extends Cathedral {}

    // The set's own Temple and Cathedral, registered as it builds them.
    const withBuildings = (game: Game): void => {
      game.availableCityBuildItems.register(SetTemple, SetCathedral);
      game.rules.register(
        new CityImprovementCreated(
          new Effect((improvement: CityImprovement): void =>
            game.cityImprovements.register(improvement)
          )
        )
      );
    };

    // But the Missionary any city following a religion may buy.
    const buildings = (state: ReligionState, city: City) =>
        state
          .purchasesIn(city)
          .filter((purchase) => purchase.item() !== Missionary),
      items = (state: ReligionState, city: City) =>
        buildings(state, city).map((purchase) => purchase.item());

    it('should let any city following a religion holding it buy its Temple, then its Cathedral, with faith', async (): Promise<void> => {
      const { addCity, city, follows, game, holds, other, state, world } =
          await setUp(),
        theirs = addCity(world.get(4, 4), other);

      withBuildings(game);
      state.store(other).add(1000);
      follows(theirs, 2);

      // Not without Open Doors.
      expect(items(state, theirs)).to.eql([]);

      holds(OpenDoorsBelief);

      const [temple] = buildings(state, theirs);

      expect(temple?.item()).to.equal(SetTemple);
      expect(temple?.cost()).to.equal(OPEN_DOORS_TEMPLE_FAITH);
      // The same offer while it stands.
      expect(buildings(state, theirs)[0]).to.equal(temple);
      // Nor for the founder's city that follows nothing.
      expect(items(state, city)).to.eql([]);

      expect(state.buy(other, temple!)).to.be.instanceOf(SetTemple);
      expect(state.store(other).value()).to.equal(
        1000 - OPEN_DOORS_TEMPLE_FAITH
      );
      expect(
        game.cityImprovements
          .getByCity(theirs)
          .some((improvement) => improvement instanceof SetTemple)
      ).to.equal(true);
      // Bought once.
      expect(state.buy(other, temple!)).to.equal(null);

      const [cathedral] = buildings(state, theirs);

      expect(cathedral?.item()).to.equal(SetCathedral);
      expect(cathedral?.cost()).to.equal(OPEN_DOORS_CATHEDRAL_FAITH);
    });

    it('should ask a player their own price for each building', async (): Promise<void> => {
      const { city, follows, game, holds, player, state } = await setUp(),
        costs = (): number[] =>
          state.purchasesIn(city).map((purchase) => purchase.cost());

      withBuildings(game);
      follows(city, 2);
      holds(OpenDoorsBelief);
      holds(GatheringHallsBelief);
      game.rules.register(
        new FaithPrice(
          'test:faith-price',
          new Criterion(
            (_: number, payer: Player): boolean => payer === player
          ),
          new Effect((): number => 0.6)
        )
      );
      state.store(player).add(83);

      // A Missionary, a Temple and a hall, whose listed prices are 60, 80 and 100.
      expect(costs()).to.eql([36, 48, 60]);

      const temple = state
        .purchasesIn(city)
        .find((purchase) => purchase.item() === SetTemple)!;

      expect(state.buy(player, temple)).to.be.instanceOf(SetTemple);
      state.store(player).add(49);

      // Then the Cathedral, listed at 140, at exactly what they have.
      expect(state.store(player).value()).to.equal(84);
      expect(costs()).to.eql([36, 84, 60]);
    });

    it('should offer the founder their Missionary and their Temple, and nothing the set won’t let the city build', async (): Promise<void> => {
      const { city, follows, game, holds, player, state } = await setUp(),
        all = (): unknown[] =>
          state.purchasesIn(city).map((purchase) => purchase.item());

      withBuildings(game);
      state.store(player).add(1000);
      follows(city, 2);
      holds(OpenDoorsBelief);

      expect(all()).to.eql([Missionary, SetTemple]);

      game.rules.register(
        new Build(
          new Criterion(
            (of: City, Item: unknown): boolean => Item === SetTemple
          ),
          new Effect(() => new Criterion(() => false))
        )
      );

      expect(all()).to.eql([Missionary]);
    });

    it('should stop a city building what it buys, keeping what it had made, and keep the other offer’s id', async (): Promise<void> => {
      const { city, follows, game, holds, player, state } = await setUp(),
        cityBuild = new CityBuild(
          city,
          game.availableCityBuildItems,
          game.rules
        );

      withBuildings(game);
      // As the sets have it: no second Temple.
      game.rules.register(
        new Build(
          new Criterion(
            (of: City, Item: unknown): boolean => Item === SetTemple
          ),
          new Effect(
            (of: City) =>
              new Criterion(
                () =>
                  !game.cityImprovements
                    .getByCity(of)
                    .some((improvement) => improvement instanceof SetTemple)
              )
          )
        )
      );
      game.cityBuilds.register(cityBuild);
      state.store(player).add(1000);
      follows(city, 2);
      holds(OpenDoorsBelief);
      cityBuild.build(SetTemple);
      cityBuild.add(new Production(5));

      const [missionary, temple] = state.purchasesIn(city);

      expect(temple?.item()).to.equal(SetTemple);
      expect(state.buy(player, temple!)).to.be.instanceOf(SetTemple);
      expect(cityBuild.building()).to.equal(null);
      expect(cityBuild.cleared()?.reason).to.equal('unavailable');
      expect(cityBuild.progress().value()).to.equal(5);
      // The Missionary's offer is the same one, its cost unchanged.
      expect(state.purchasesIn(city)[0]).to.equal(missionary);
    });

    it('should offer no Temple without the faith for it', async (): Promise<void> => {
      const { city, follows, game, holds, player, state } = await setUp();

      withBuildings(game);
      follows(city, 2);
      holds(OpenDoorsBelief);
      state.store(player).add(OPEN_DOORS_TEMPLE_FAITH - 1);

      expect(items(state, city)).to.not.include(SetTemple);
    });
  });

  describe('Gathering Halls', (): void => {
    it('should let a city following a religion holding it buy a Gathering Hall with faith, which gathers faith and calms a citizen', async (): Promise<void> => {
      const { addCity, cityYield, follows, game, holds, other, state, world } =
          await setUp(),
        theirs = addCity(world.get(4, 4), other);

      game.rules.register(
        new CityImprovementCreated(
          new Effect((improvement: CityImprovement): void =>
            game.cityImprovements.register(improvement)
          )
        ),
        new CityYield(
          new Criterion((of: City): boolean => of === theirs),
          new Effect((): Yield => new Unhappiness(2, 'test'))
        )
      );
      state.store(other).add(1000);
      follows(theirs, 2);

      // But a Missionary, as in any city following a religion.
      expect(
        state.purchasesIn(theirs).map((purchase) => purchase.item())
      ).to.eql([Missionary]);

      holds(GatheringHallsBelief);

      const hall = state
          .purchasesIn(theirs)
          .find((purchase) => purchase.item() === GatheringHall),
        faith = cityYield(Faith, theirs);

      // Offered to them, though they founded nothing.
      expect(
        other
          .actions()
          .some(
            (action) =>
              action instanceof BuyWithFaith && action.purchase() === hall
          )
      ).to.equal(true);
      // And worth its shields, should they sell it.
      expect(
        new BuildItem(GatheringHall, theirs, game.rules).cost().value()
      ).to.equal(GATHERING_HALL_SHIELDS);

      expect(hall?.item()).to.equal(GatheringHall);
      expect(hall?.cost()).to.equal(GATHERING_HALL_COST);
      expect(state.buy(other, hall!)).to.be.instanceOf(GatheringHall);
      expect(state.store(other).value()).to.equal(1000 - GATHERING_HALL_COST);
      expect(cityYield(Faith, theirs) - faith).to.equal(GATHERING_HALL_FAITH);
      expect(reduceYield(theirs.yields(), GatheringHallContent)).to.equal(-1);
      // As the Civilopedia says it does, from the rule's own description.
      expect(
        game.rules
          .get(CityCost)
          .filter((rule) => rule.id() === 'religion:city/cost/gathering-hall')
          .flatMap((rule) => rule.descriptions())
      ).to.eql([{ type: 'content', subject: GatheringHall, value: 1 }]);
      // One a city.
      expect(
        state.purchasesIn(theirs).map((purchase) => purchase.item())
      ).to.eql([Missionary]);
    });

    // A game where `other` can buy a Gathering Hall, with a set's sale registered before the add-on's own sale rule,
    //  as a set's rules are: an improvement's worth in gold, one sale a turn, and before it a sale in faith, which no
    //  treasury of `other`'s is of.
    const selling = async () => {
      const setUpGame = await setUp(),
        { addCity, follows, game, holds, other, state, world } = setUpGame,
        theirs = addCity(world.get(4, 4), other),
        sales = { soldThisTurn: false },
        ownSale = game.rules.getById(
          'religion:city-improvement/sell/faith-bought'
        )!,
        worth = (improvement: CityImprovement): number =>
          new BuildItem(
            improvement.constructor as never,
            improvement.city(),
            game.rules
          )
            .cost()
            .value();

      game.rules.unregister(ownSale);
      game.rules.register(
        new CityImprovementCreated(
          new Effect((improvement: CityImprovement): void =>
            game.cityImprovements.register(improvement)
          )
        ),
        new Sell(
          new Criterion((): boolean => !sales.soldThisTurn),
          new Effect(
            (improvement: CityImprovement): SpendCost =>
              new SpendCost(Faith, worth(improvement))
          )
        ),
        new Sell(
          new Criterion((): boolean => !sales.soldThisTurn),
          new Effect(
            (improvement: CityImprovement): SpendCost =>
              new SpendCost(Gold, worth(improvement))
          )
        ),
        ownSale
      );
      game.playerTreasuries.register(
        new PlayerTreasury(other, Gold, game.cityBuilds, game.rules)
      );
      state.store(other).add(1000);
      follows(theirs, 2);
      holds(GatheringHallsBelief);

      const sale = (improvement: CityImprovement): [unknown, number][] =>
        game.rules
          .process(Sell, improvement)
          .map((cost) => [cost.resource(), cost.value()]);

      return {
        ...setUpGame,
        bought: state.buy(
          other,
          state
            .purchasesIn(theirs)
            .find((purchase) => purchase.item() === GatheringHall)!
        ) as CityImprovement,
        sale,
        sales,
        theirs,
      };
    };

    it('should sell a building bought with faith for nothing, where a set would sell it, and one built as ever', async (): Promise<void> => {
      const { bought, game, sale, sales, theirs } = await selling(),
        built = GatheringHall.build(theirs, game.rules);

      // First, in the gold its owner's treasury is of, though the set's own rules come first.
      expect(sale(bought)[0]).to.eql([Gold, 0]);
      expect(sale(built as GatheringHall)).to.eql([
        [Faith, GATHERING_HALL_SHIELDS],
        [Gold, GATHERING_HALL_SHIELDS],
      ]);

      sales.soldThisTurn = true;

      // None where the set sells nothing now.
      expect(sale(bought)).to.have.length(0);

      bought.destroy();

      expect(game.extension(faithBought).entries()).to.have.length(0);
    });

    it('should forget a building bought with faith when its city is destroyed', async (): Promise<void> => {
      const { bought, game, theirs } = await selling();

      expect(game.extension(faithBought).has(bought)).to.equal(true);

      // The city alone: nothing here destroys its buildings with it.
      theirs.destroy();

      expect(bought.destroyed()).to.equal(false);
      expect(game.extension(faithBought).entries()).to.have.length(0);
    });

    it('should calm no citizen where none is unhappy, and offer no hall to a city following no religion holding it', async (): Promise<void> => {
      const { addCity, city, game, holds, other, state, world } = await setUp(),
        theirs = addCity(world.get(4, 4), other);

      game.rules.register(
        new CityImprovementCreated(
          new Effect((improvement: CityImprovement): void =>
            game.cityImprovements.register(improvement)
          )
        )
      );
      state.store(other).add(1000);
      holds(GatheringHallsBelief);

      expect(state.purchasesIn(theirs)).to.eql([]);

      GatheringHall.build(city, game.rules);

      expect(
        city
          .yields()
          .some((cityYield) => cityYield instanceof GatheringHallContent)
      ).to.equal(false);
    });
  });
});
