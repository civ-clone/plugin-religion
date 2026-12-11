import { Action as UnitActionRule } from '@civ-clone/core-unit/Rules/Action';
import ActiveUnit from '@civ-clone/base-player-action-active-unit/ActiveUnit';
import City from '@civ-clone/core-city/City';
import CityGrowth from '@civ-clone/core-city-growth/CityGrowth';
import FoundedReligion from '@civ-clone/core-religion/FoundedReligion';
import Game from '@civ-clone/core-game/Game';
import LandMass from '@civ-clone/core-world/LandMass';
import { MISSIONARY_PRESSURE } from '../numbers';
import Missionary from '../Missionary';
import Player from '@civ-clone/core-player/Player';
import Religion from '@civ-clone/core-religion/Religion';
import ReligionState from '../lib/state';
import SpreadReligion from '@civ-clone/core-religion/SpreadReligion';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import UseMissionary from '../Strategies/UseMissionary';
import { expect } from 'chai';
import { foundedReligions } from '@civ-clone/core-religion/FoundedReligion';
import register from '../registerRules';
import { stateOf } from '../lib/state';

class TestReligion extends Religion {}

let ids = 0;

// Stand-ins for the squares the rules read: whether it's land, and its neighbours.
const tileOf = (): Tile => {
  const id = ++ids,
    neighbours: Tile[] = [],
    tile = Object.assign(Object.create(Tile.prototype), {
      distanceFrom: (other: Tile): number =>
        other === tile ? 0 : neighbours.includes(other) ? 1 : 2,
      getNeighbours: (): Tile[] => neighbours,
      id: (): string => `Tile-${id}`,
      isLand: (): boolean => true,
      isNeighbourOf: (other: Tile): boolean => neighbours.includes(other),
      isWater: (): boolean => false,
      neighbours,
    });

  return tile as Tile;
};

const neighbour = (a: Tile, b: Tile): void => {
  (a as unknown as { neighbours: Tile[] }).neighbours.push(b);
  (b as unknown as { neighbours: Tile[] }).neighbours.push(a);
};

// A city of size 3 on `tile`, registered with its size, which what it follows is worked out from.
const cityOf = (game: Game, player: Player, tile: Tile): City => {
  const id = ++ids,
    city = Object.assign(Object.create(City.prototype), {
      destroyed: (): boolean => false,
      id: (): string => `City-${id}`,
      player: (): Player => player,
      tile: (): Tile => tile,
    }) as City;

  game.cities.register(city);
  game.cityGrowth.register(
    Object.assign(Object.create(CityGrowth.prototype), {
      city: (): City => city,
      destroyed: (): boolean => false,
      id: (): string => `CityGrowth-${id}`,
      size: (): number => 3,
    }) as CityGrowth
  );

  return city;
};

// A Missionary standing on `tile`, with a move left, asking the game's rules what it can do.
const missionaryOf = (game: Game, player: Player, tile: Tile): Unit => {
  const id = ++ids,
    state = { destroyed: false, moves: 1 },
    unit = Object.assign(Object.create(Missionary.prototype), {
      action: (action: { perform(): void }): void => action.perform(),
      actions: (to: Tile = tile): unknown[] =>
        game.rules.process(UnitActionRule, unit, to, tile),
      // Homed nowhere: no Wonder adds to its spreads.
      city: (): null => null,
      destroy: (): void => {
        state.destroyed = true;
      },
      destroyed: (): boolean => state.destroyed,
      id: (): string => `Unit-${id}`,
      moves: () => ({
        set: (moves: number): void => {
          state.moves = moves;
        },
        value: (): number => state.moves,
      }),
      player: (): Player => player,
      tile: (): Tile => tile,
    });

  return unit;
};

// A player who founded a religion, whose Missionary stands on a square between their own city, which follows it with
//  a citizen who doesn't yet, and another player's, which follows none, each beside it, on one land.
const setUp = () => {
  const game = new Game();

  register(game);

  const state = stateOf(game) as ReligionState,
    player = new Player(game.rules),
    here = tileOf(),
    ownTile = tileOf(),
    theirTile = tileOf();

  neighbour(here, ownTile);
  neighbour(here, theirTile);
  game.landMasses.register(new LandMass([here, ownTile, theirTile]));

  const own = cityOf(game, player, ownTile),
    religion = new FoundedReligion(
      TestReligion,
      player,
      own,
      1,
      game.extension(foundedReligions)
    );

  game.extension(foundedReligions).register(religion);
  // Most of its citizens follow it, not all: Spread religion is offered there.
  state.pressures().add(own, religion, 12000);

  return {
    game,
    here,
    missionary: missionaryOf(game, player, here),
    own,
    player,
    religion,
    state,
    strategy: game.strategies
      .entries()
      .find((strategy) => strategy instanceof UseMissionary) as UseMissionary,
    theirTile,
  };
};

const spreadsTo = (unit: Unit, tile: Tile): boolean =>
  unit.actions(tile).some((action) => action instanceof SpreadReligion);

describe('UseMissionary', (): void => {
  it('should spend no spread on a city following its religion already, though one is offered there', (): void => {
    const { missionary, own, player, religion, state, strategy } = setUp();

    expect(state.majority(own)).to.equal(religion);
    expect(spreadsTo(missionary, own.tile())).to.equal(true);
    expect(strategy.handles(new ActiveUnit(player, missionary))).to.equal(
      false
    );
    expect(missionary.moves().value()).to.equal(1);
  });

  it('should spread to a city beside it that doesn’t follow its religion, rather than one that does', (): void => {
    const { game, missionary, player, religion, state, strategy, theirTile } =
        setUp(),
      theirs = cityOf(game, new Player(game.rules), theirTile),
      action = new ActiveUnit(player, missionary),
      pressureOn = (city: City): number =>
        state
          .pressures()
          .forCity(city)
          .find((pressure) => pressure.religion() === religion)
          ?.value() ?? 0;

    expect(strategy.handles(action)).to.equal(true);
    expect(strategy.attempt(action)).to.equal(true);
    expect(pressureOn(theirs)).to.equal(MISSIONARY_PRESSURE);
    expect(missionary.moves().value()).to.equal(0);
  });

  it('should not count a spread that didn’t happen as done, nor try it again on that square this turn', (): void => {
    const { game, missionary, player, strategy, theirTile } = setUp(),
      action = new ActiveUnit(player, missionary);

    cityOf(game, new Player(game.rules), theirTile);
    // Its orders come to nothing.
    Object.assign(missionary, { action: (): void => {} });

    expect(strategy.handles(action)).to.equal(true);
    expect(strategy.attempt(action)).to.equal(false);
    expect(strategy.handles(action)).to.equal(false);
  });
});
