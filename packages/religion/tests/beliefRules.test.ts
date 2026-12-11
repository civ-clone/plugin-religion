import {
  ALMS_BOWLS_CITIES,
  BUILDING_BELIEF_BONUS,
  FIRST_HEARTH_FAITH,
  MISSIONARY_COST,
  MOTHER_SHRINE_FAITH,
  SHRINE_COST,
  SMITHS_FIRE_SHIELDS,
  SMITHS_FIRE_SIZE,
  TERRAIN_BELIEF_BONUS,
  WORKING_FAITH_CITIZENS,
  PRESSURE_PER_CITIZEN,
} from '../numbers';
import {
  AlmsBowlsBelief,
  FishersChapelsBelief,
  HomeFiresBelief,
  MotherShrineBelief,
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
} from '@civ-clone/base-pantheon-beliefs/Beliefs';
import { BeliefType } from '@civ-clone/core-religion/Belief';
import BuildItem from '@civ-clone/core-city-build/BuildItem';
import City from '@civ-clone/core-city/City';
import CityGrowth from '@civ-clone/core-city-growth/CityGrowth';
import Faith from '@civ-clone/base-yield-faith/Faith';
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
import { cityMajorities } from '@civ-clone/core-religion/CityMajority';
import { expect } from 'chai';
import { foundedReligions } from '@civ-clone/core-religion/FoundedReligion';
import { pantheonBeliefs } from '@civ-clone/core-religion/BeliefRegistry';
import { pantheons } from '@civ-clone/core-religion/Pantheon';
import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';
import register from '../registerRules';
import { stateOf } from '../lib/state';

class TestReligion extends Religion {}

// Terrains named as the sets name theirs, which is how the beliefs know them.
class Plains extends Land {}
class Forest extends Land {}
class Ocean extends Water {}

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
      game
        .extension(cityMajorities)
        .record(followingCity, state.majority(followingCity));
    },
    holds = (belief: BeliefType): void => {
      const held = state.heldBeliefs();

      held.register(new HeldBelief(religion, belief, held));
    },
    pantheon = (belief: BeliefType, owner: Player = player): void => {
      game.extension(pantheonBeliefs).register(belief);
      game
        .extension(pantheons)
        .register(new Pantheon(owner, belief, 1, game.extension(pantheons)));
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

  it('should give a following city’s Shrine more with Shrine Keepers, and its followers shields with Working Faith', async (): Promise<void> => {
    const { city, cityYield, follows, game, holds, state } = await setUp(),
      faith = (): number => cityYield(Faith);

    follows(city, WORKING_FAITH_CITIZENS * 2);
    holds(ShrineKeepersBelief);
    holds(WorkingFaithBelief);

    const before = faith();

    game.cityImprovements.register(new Shrine(city, game.rules));

    expect(faith()).to.be.at.least(before + BUILDING_BELIEF_BONUS);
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

    holds(MotherShrineBelief);
    holds(AlmsBowlsBelief);
    holds(HomeFiresBelief);
    [city, ...others].forEach((following) => follows(following, 2));

    // Four cities follow it: one gold.
    expect(ALMS_BOWLS_CITIES).to.equal(4);
    expect(cityYield(Gold)).to.equal(1);
    expect(cityYield(Faith)).to.be.at.least(MOTHER_SHRINE_FAITH + 1);
    expect(cityYield(Gold, others[0])).to.equal(0);
  });

  it('should make the founder’s Shrines and Missionaries cost fewer shields', async (): Promise<void> => {
    const { city, game, holds } = await setUp(),
      cost = (Item: unknown): number =>
        new BuildItem(Item as never, city, game.rules).cost().value();

    expect(cost(Shrine)).to.equal(SHRINE_COST);
    expect(cost(Missionary)).to.equal(MISSIONARY_COST);

    holds(ShrineBuildersBelief);
    holds(HumbleOrdersBelief);

    expect(cost(Shrine)).to.equal(Math.round(SHRINE_COST * 0.7));
    expect(cost(Missionary)).to.equal(Math.round(MISSIONARY_COST * 0.7));
  });

  it('should offer a belief needing a terrain feature only where the game has one', async (): Promise<void> => {
    const { game, state } = await setUp();

    // A game that says nothing of its terrain features has them all.
    expect(state.available(HerdWatchersBelief)).to.equal(true);

    class Fish {}

    // As a set's registry holds its features' classes.
    game.availableTerrainFeatures.entries = () => [Fish as never];

    expect(state.available(HerdWatchersBelief)).to.equal(false);
    expect(state.available(NetBlessersBelief)).to.equal(true);
    expect(state.available(GroveKeepersBelief)).to.equal(true);
  });
});
