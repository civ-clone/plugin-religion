import UseMissionary from '../Strategies/UseMissionary';
import { Action as UnitActionRule } from '@civ-clone/core-unit/Rules/Action';
import ActiveUnit from '@civ-clone/base-player-action-active-unit/ActiveUnit';
import BuildHolySite from '../BuildHolySite';
import Built from '@civ-clone/core-tile-improvement/Rules/Built';
import City from '@civ-clone/core-city/City';
import CityGrowth from '@civ-clone/core-city-growth/CityGrowth';
import Effect from '@civ-clone/core-rule/Effect';
import Faith from '@civ-clone/base-yield-faith/Faith';
import FoundedReligion from '@civ-clone/core-religion/FoundedReligion';
import Game from '@civ-clone/core-game/Game';
import GreatProphet from '../GreatProphet';
import { HOLY_SITE_FAITH } from '../numbers';
import HolySite from '../HolySite';
import { Land } from '@civ-clone/core-terrain/Types';
import LandMass from '@civ-clone/core-world/LandMass';
import Missionary from '../Missionary';
import { missionarySpreads } from '../MissionarySpreads';
import PlaceHolySite from '../Strategies/PlaceHolySite';
import Player from '@civ-clone/core-player/Player';
import Religion from '@civ-clone/core-religion/Religion';
import ReligionState from '../lib/state';
import Rule from '@civ-clone/core-rule/Rule';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import TileYield from '@civ-clone/core-world/Rules/Yield';
import Unit from '@civ-clone/core-unit/Unit';
import TileOwner, { tileOwners } from '@civ-clone/core-territory/TileOwner';
import { expect } from 'chai';
import { foundedReligions } from '@civ-clone/core-religion/FoundedReligion';
import register from '../registerRules';
import { stateOf } from '../lib/state';

class TestReligion extends Religion {}

let ids = 0;

// Stand-ins for the squares the rules read: whether it's land, its neighbours, and its yields' cache.
const tileOf = (land = true): Tile => {
  const id = ++ids,
    neighbours: Tile[] = [],
    tile = Object.assign(Object.create(Tile.prototype), {
      clearYieldCache: (): void => {},
      distanceFrom: (other: Tile): number =>
        other === tile ? 0 : neighbours.includes(other) ? 1 : 2,
      getNeighbours: (): Tile[] => neighbours,
      id: (): string => `Tile-${id}`,
      isLand: (): boolean => land,
      isNeighbourOf: (other: Tile): boolean => neighbours.includes(other),
      isWater: (): boolean => !land,
      neighbours,
    });

  return tile as Tile;
};

const neighbour = (a: Tile, b: Tile): void => {
  (a as unknown as { neighbours: Tile[] }).neighbours.push(b);
  (b as unknown as { neighbours: Tile[] }).neighbours.push(a);
};

// A city on `tile`, which can work `tiles` besides.
const cityOf = (player: Player, tile: Tile, tiles: Tile[]): City => {
  const id = ++ids,
    all = [tile, ...tiles],
    city = Object.assign(Object.create(City.prototype), {
      destroyed: (): boolean => false,
      id: (): string => `City-${id}`,
      player: (): Player => player,
      tile: (): Tile => tile,
      tiles: () => ({
        entries: (): Tile[] => all,
        includes: (other: Tile): boolean => all.includes(other),
      }),
    }) as City;

  return city;
};

// Registers `city`, with its size, which what it follows is worked out from.
const addCity = (game: Game, city: City, size = 3): void => {
  game.cities.register(city);
  game.cityGrowth.register(
    Object.assign(Object.create(CityGrowth.prototype), {
      city: (): City => city,
      destroyed: (): boolean => false,
      id: (): string => `CityGrowth-${city.id()}`,
      size: (): number => size,
    }) as CityGrowth
  );
};

// A Great Prophet, or a Missionary, standing on `tile`, with a move left, asking the game's rules what it can do.
const unitOf = (
  game: Game,
  player: Player,
  tile: Tile,
  Type: typeof Missionary = GreatProphet
): Unit & { stand(tile: Tile): void } => {
  const id = ++ids,
    state = { destroyed: false, moves: 1, tile },
    unit = Object.assign(Object.create(Type.prototype), {
      action: (action: { perform(): void }): void => action.perform(),
      actions: (to: Tile = state.tile): unknown[] =>
        game.rules.process(UnitActionRule, unit, to, state.tile),
      destroy: (): void => {
        state.destroyed = true;
      },
      destroyed: (): boolean => state.destroyed,
      id: (): string => `Unit-${id}`,
      moves: () => ({ value: (): number => state.moves }),
      player: (): Player => player,
      stand: (to: Tile): void => {
        state.tile = to;
      },
      tile: (): Tile => state.tile,
    });

  return unit;
};

// A game whose player founded a religion in their city, which follows it, on a square beside a land square and a sea
//  square it can work, and a land square beyond, which it can't. The rule set's `Built` rule puts a tile improvement on
//  its square, as each rule set's does.
const setUp = () => {
  const game = new Game();

  register(game);

  game.rules.register(
    new Built(
      new Effect((tile: Tile, improvement: TileImprovement): void =>
        game.tileImprovements.register(improvement)
      )
    )
  );

  const state = stateOf(game) as ReligionState,
    player = new Player(game.rules),
    centre = tileOf(),
    land = tileOf(),
    sea = tileOf(false),
    beyond = tileOf(),
    city = cityOf(player, centre, [land, sea]),
    religion = new FoundedReligion(
      TestReligion,
      player,
      city,
      1,
      game.extension(foundedReligions)
    ),
    rule = <T extends Rule<any, any>>(
      Type: new (...args: any[]) => T,
      id: string
    ): T => game.rules.get(Type).find((rule) => rule.id() === id) as T;

  neighbour(centre, land);
  neighbour(centre, sea);
  neighbour(land, beyond);
  addCity(game, city);
  game.extension(foundedReligions).register(religion);
  game.landMasses.register(new LandMass([centre, land, beyond]));
  state.pressures().add(city, religion, 1000000);

  return {
    beyond,
    centre,
    city,
    game,
    land,
    player,
    religion,
    rule,
    sea,
    state,
    strategy: game.strategies
      .entries()
      .find((strategy) => strategy instanceof PlaceHolySite) as PlaceHolySite,
  };
};

const buildFor = (unit: Unit): BuildHolySite | undefined =>
  unit
    .actions(unit.tile())
    .find((action) => action instanceof BuildHolySite) as
    | BuildHolySite
    | undefined;

describe('the Holy Site', (): void => {
  it('should be offered to a Great Prophet only on a land square its cities can work, without one', (): void => {
    const { beyond, centre, game, land, player, sea } = setUp(),
      on = (tile: Tile, Type?: typeof Missionary) =>
        buildFor(unitOf(game, player, tile, Type)) !== undefined;

    expect(on(land)).to.equal(true);
    // Not the city's own square, the sea, or a square none of its cities can work.
    expect(on(centre)).to.equal(false);
    expect(on(sea)).to.equal(false);
    expect(on(beyond)).to.equal(false);
    // Not to a Missionary, nor another player's Great Prophet.
    expect(on(land, Missionary)).to.equal(false);
    expect(
      buildFor(unitOf(game, new Player(game.rules), land)) !== undefined
    ).to.equal(false);

    new HolySite(land, game.rules);

    expect(on(land)).to.equal(false);
  });

  it('should be offered only within its player’s borders, in a game that has them', (): void => {
    const { game, land, player } = setUp(),
      owners = game.extension(tileOwners),
      [city] = game.cities.entries(),
      offered = (): boolean =>
        buildFor(unitOf(game, player, land)) !== undefined,
      hold = (tile: Tile, holder: City): void =>
        owners.register(new TileOwner(tile, holder));

    expect(offered()).to.equal(true);
    // Nobody holds the land yet.
    hold(city.tile(), city);
    expect(offered()).to.equal(false);
    hold(land, cityOf(new Player(game.rules), tileOf(), []));
    expect(offered()).to.equal(false);
    owners.release(land);
    hold(land, city);
    expect(offered()).to.equal(true);
  });

  it('should be offered only for the square the Great Prophet stands on', (): void => {
    const { centre, game, land, player } = setUp(),
      prophet = unitOf(game, player, centre);

    expect(
      prophet.actions(land).some((action) => action instanceof BuildHolySite)
    ).to.equal(false);
  });

  it('should be built at once, using the Great Prophet up', (): void => {
    const { game, land, player } = setUp(),
      prophet = unitOf(game, player, land);

    buildFor(prophet)!.perform();

    expect(prophet.destroyed()).to.equal(true);
    expect(
      game.tileImprovements
        .getByTile(land)
        .map((improvement) => improvement.constructor)
    ).to.eql([HolySite]);
  });

  it('should gather faith on its square, for the city working it, and say so', (): void => {
    const { game, land, player, rule } = setUp(),
      faith = rule(TileYield, 'religion:tile/yield/holy-site');

    expect(faith.validate(land, player)).to.equal(false);

    new HolySite(land, game.rules);

    expect(faith.validate(land, player)).to.equal(true);

    const yielded = faith.process(land, player) as Faith;

    expect(yielded).to.be.instanceOf(Faith);
    expect(yielded.value()).to.equal(HOLY_SITE_FAITH);
    expect(faith.descriptions()).to.deep.equal([
      {
        type: 'improvement_yield',
        subject: Land,
        yield: Faith,
        value: HOLY_SITE_FAITH,
        improvement: HolySite,
      },
    ]);
  });

  it('should be named for saves and the Civilopedia', (): void => {
    const { game } = setUp();

    expect(game.classes.get('HolySite')).to.equal(HolySite);
    expect(game.availableTileImprovements.entries()).to.include(HolySite);
  });

  it('should not be offered to a Great Prophet that has spread its religion', (): void => {
    const { game, land, player } = setUp(),
      prophet = unitOf(game, player, land);

    expect(buildFor(prophet)).not.to.equal(undefined);

    game.extension(missionarySpreads).forUnit(prophet).use();

    expect(buildFor(prophet)).to.equal(undefined);
  });

  describe('a computer player’s Great Prophet', (): void => {
    it('should not set out to build one once it has spread', (): void => {
      const { centre, game, land, player, strategy } = setUp(),
        action = (tile: Tile): ActiveUnit => {
          const prophet = unitOf(game, player, tile);

          game.extension(missionarySpreads).forUnit(prophet).use();

          return new ActiveUnit(player, prophet);
        };

      expect(strategy.handles(action(land))).to.equal(false);
      expect(strategy.handles(action(centre))).to.equal(false);
    });

    it('should build one where it stands, with no city left to spread its religion to', (): void => {
      const { game, land, player, strategy } = setUp(),
        prophet = unitOf(game, player, land),
        action = new ActiveUnit(player, prophet);

      expect(strategy.handles(action)).to.equal(true);
      expect(strategy.attempt(action)).to.equal(true);
      expect(prophet.destroyed()).to.equal(true);
      expect(
        game.tileImprovements
          .getByTile(land)
          .some((improvement) => improvement instanceof HolySite)
      ).to.equal(true);
    });

    it('should spread its religion instead, while two cities on its land don’t follow it, and build with one', (): void => {
      const { beyond, game, land, player, strategy } = setUp(),
        rival = new Player(game.rules),
        prophet = unitOf(game, player, land);

      addCity(game, cityOf(rival, beyond, []));

      // One spread of its four would be all it had a use for, and it couldn't build after.
      expect(strategy.handles(new ActiveUnit(player, prophet))).to.equal(true);

      addCity(game, cityOf(rival, beyond, []));

      expect(strategy.handles(new ActiveUnit(player, prophet))).to.equal(false);
      expect(prophet.destroyed()).to.equal(false);
    });

    it('should spread to a lone city after all, with nowhere to build one', (): void => {
      const { beyond, game, land, player, strategy } = setUp(),
        action = new ActiveUnit(player, unitOf(game, player, land)),
        useMissionary = game.strategies
          .entries()
          .find((other) => other instanceof UseMissionary)!;

      addCity(game, cityOf(new Player(game.rules), beyond, []));

      // Left to the Holy Site's while there's somewhere to build.
      expect(useMissionary.handles(action)).to.equal(false);

      new HolySite(land, game.rules);
      game.turn.increment();

      expect(strategy.handles(action)).to.equal(false);
      expect(useMissionary.handles(action)).to.equal(true);
    });

    it('should leave a Missionary alone, were it offered one', (): void => {
      const { game, land, player, strategy } = setUp(),
        missionary = unitOf(game, player, land, Missionary);

      Object.assign(missionary, {
        actions: (): unknown[] => [
          new BuildHolySite(land, land, missionary, game.rules),
        ],
      });

      expect(strategy.handles(new ActiveUnit(player, missionary))).to.equal(
        false
      );
    });
  });
});
