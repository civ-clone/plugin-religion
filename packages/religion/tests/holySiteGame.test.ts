import UseMissionary from '../Strategies/UseMissionary';
import {
  builtRules,
  removedRules,
} from '@civ-clone/base-tile-improvement/lib/lifecycle';
import ActiveUnit from '@civ-clone/base-player-action-active-unit/ActiveUnit';
import BuildHolySite from '../BuildHolySite';
import Built from '@civ-clone/core-tile-improvement/Rules/Built';
import City from '@civ-clone/core-city/City';
import CityGrowth from '@civ-clone/core-city-growth/CityGrowth';
import CityYield from '@civ-clone/core-city/Rules/Yield';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Faith from '@civ-clone/base-yield-faith/Faith';
import FoundedReligion from '@civ-clone/core-religion/FoundedReligion';
import Game from '@civ-clone/core-game/Game';
import Generator from '@civ-clone/core-world-generator/Generator';
import GreatProphet from '../GreatProphet';
import { HOLY_SITE_FAITH } from '../numbers';
import HolySite from '../HolySite';
import { Land } from '@civ-clone/core-terrain/Types';
import Move from '@civ-clone/base-unit-action-move/Move';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import Path from '@civ-clone/core-world-path/Path';
import PathFinder from '@civ-clone/core-world-path/PathFinder';
import PlaceHolySite from '../Strategies/PlaceHolySite';
import Player from '@civ-clone/core-player/Player';
import Priority from '@civ-clone/core-rule/Priority';
import Religion from '@civ-clone/core-religion/Religion';
import ReligionState from '../lib/state';
import Removed from '@civ-clone/core-tile-improvement/Rules/Removed';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
import Tiles from '@civ-clone/core-city/Rules/Tiles';
import Tileset from '@civ-clone/core-world/Tileset';
import {
  Action as UnitActionRule,
  hasMovesLeft,
} from '@civ-clone/core-unit/Rules/Action';
import Unit from '@civ-clone/core-unit/Unit';
import UnitDestroyed from '@civ-clone/core-unit/Rules/Destroyed';
import ValidateMove from '@civ-clone/core-unit/Rules/ValidateMove';
import WorkedTile from '@civ-clone/core-city/WorkedTile';
import World from '@civ-clone/core-world/World';
import Yield from '@civ-clone/core-yield/Yield';
import { Academy } from '@civ-clone/base-great-improvement/Improvements';
import { CanImprove } from '@civ-clone/base-unit-action-rules/lib/CanImprove';
import Irrigation from '@civ-clone/base-tile-improvement-irrigation/Irrigation';
import Mine from '@civ-clone/base-tile-improvement-mine/Mine';
import Pillageable from '@civ-clone/base-unit-action-pillage/Rules/Pillageable';
import Road from '@civ-clone/base-tile-improvement-road/Road';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import { expect } from 'chai';
import { foundedReligions } from '@civ-clone/core-religion/FoundedReligion';
import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';
import register from '../registerRules';
import { stateOf } from '../lib/state';
import EnhanceReligionNow from '../Strategies/EnhanceReligionNow';
import HeldBelief from '@civ-clone/core-religion/HeldBelief';
import ReligionEnhancementOffered from '@civ-clone/core-religion/ReligionEnhancementOffered';
import { kindOf } from '@civ-clone/core-religion/Belief';
import Missionary from '../Missionary';
import { missionarySpreads } from '../MissionarySpreads';
import registerReligionBeliefs from '@civ-clone/base-religion-beliefs/registerBeliefs';

// The add-on in a game of the engine's own pieces: a world of real squares, a real city working them, a real Great
//  Prophet, and the tile improvements' `Built` and `Removed` rules every rule set registers (base-tile-improvement's).
//  Civ1's and Civ2's rule sets (civ1-city, civ2-city) aren't published to npm, so the little they'd add is stood in for
//  here, each as they have it: a city's squares, what its worked squares give it, a unit's moves and its end.

class TestReligion extends Religion {}

class Plains extends Land {}

// A world of plains, `size` squares a side.
class PlainsGenerator extends Generator {
  async generate(): Promise<Terrain[]> {
    return new Array(this.height() * this.width())
      .fill(0)
      .map((): Terrain => new Plains());
  }
}

// The shortest way there, a square at a time, as a rule set's path finder finds it on open land.
class StraightPathFinder extends PathFinder {
  generate(): Path {
    const path = new Path(this.start());
    let at = this.start();

    while (at !== this.end()) {
      [at] = at
        .getNeighbours()
        .sort(
          (a, b) => a.distanceFrom(this.end()) - b.distanceFrom(this.end())
        );
      path.push(at);
    }

    path.setMovementCost(path.length);

    return path;
  }
}

const setUp = async () => {
  const game = new Game(),
    moves = { valid: true },
    player = new Player(game.rules);

  register(game);

  game.rules.register(
    ...builtRules([], game.tileImprovements),
    ...removedRules('test:tile-improvement/removed', game.tileImprovements),
    // A square's yields as the player sees them change too, as base-player's `updatePlayerTiles` has it for each
    //  player who knows the square.
    ...[Built, Removed].map(
      (Changed) =>
        new Changed(
          new Effect((tile: Tile): void => tile.clearYieldCache(player))
        )
    ),
    // A city works the squares beside it (Civ1's are a fat cross: these are enough here).
    new Tiles(
      new Effect(
        (city: City): Tileset =>
          new Tileset(city.tile(), ...city.tile().getNeighbours())
      )
    ),
    // What each worked square gives its city: its own yields, as civ1-city's `civ1-city:city/yield/worked-tiles` and
    //  civ2-city's have it.
    new CityYield(
      'test:city/yield/worked-tiles',
      new Priority(0),
      new Effect((city: City): Yield[] =>
        city
          .tilesWorked()
          .entries()
          .flatMap((tile) =>
            city.tileYields(tile).map(
              (tileYield: Yield) =>
                new (tileYield.constructor as typeof Yield)(
                  tileYield.value(),
                  `${tile.id()}: ${tileYield
                    .values()
                    .map(([, provider]) => provider)
                    .join('-')}`
                )
            )
          )
      )
    ),
    new UnitDestroyed(new Effect((unit: Unit): void => unit.setDestroyed())),
    new UnitActionRule(
      hasMovesLeft,
      new Criterion((unit: Unit, to: Tile, from: Tile): boolean =>
        to.isNeighbourOf(from)
      ),
      new Effect(
        (unit: Unit, to: Tile, from: Tile): Move =>
          new Move(from, to, unit, game.rules)
      )
    ),
    // `moves.valid` false, as a square another player's unit holds is.
    new ValidateMove(new Effect((): boolean => moves.valid)),
    new Moved(
      new Effect((unit: Unit): void =>
        unit.moves().set(unit.moves().value() - 1)
      )
    )
  );
  game.pathFinders.register(StraightPathFinder);

  const world = await new World(
      new PlainsGenerator(7, 7),
      game.rules,
      game.landMasses
    ).build(),
    state = stateOf(game) as ReligionState,
    addCity = (tile: Tile, owner: Player = player): City => {
      const city = new City(owner, tile, 'City', game.rules, game.workedTiles);

      game.cities.register(city);
      // Its size, which what it follows is worked out from.
      game.cityGrowth.register(
        Object.assign(Object.create(CityGrowth.prototype), {
          city: (): City => city,
          destroyed: (): boolean => false,
          id: (): string => `CityGrowth-${city.id()}`,
          size: (): number => 1,
        }) as CityGrowth
      );

      return city;
    },
    city = addCity(world.get(2, 2)),
    religion = new FoundedReligion(
      TestReligion,
      player,
      city,
      1,
      game.extension(foundedReligions)
    ),
    prophetAt = (tile: Tile): GreatProphet => {
      const prophet = new GreatProphet(city, player, tile, game.rules);

      game.units.register(prophet);
      prophet.moves().set(1);

      return prophet;
    },
    work = (tile: Tile): void =>
      game.workedTiles.register(new WorkedTile(tile, city)),
    strategy = game.strategies
      .entries()
      .find((strategy) => strategy instanceof PlaceHolySite) as PlaceHolySite,
    holySiteOn = (tile: Tile): boolean =>
      game.tileImprovements
        .getByTile(tile)
        .some((improvement) => improvement instanceof HolySite);

  game.extension(foundedReligions).register(religion);
  state.pressures().add(city, religion, 1000000);

  return {
    addCity,
    city,
    game,
    holySiteOn,
    moves,
    player,
    prophetAt,
    strategy,
    work,
    world,
  };
};

// Each turn, a move, and the computer player's strategies asked until none acts, as the AI client asks them.
const playTurns = async (
  game: Game,
  prophet: Unit,
  turns: number
): Promise<void> => {
  for (let turn = 0; turn < turns && !prophet.destroyed(); turn++) {
    game.turn.increment();
    prophet.moves().set(1);

    for (let asked = 0; asked < 10 && !prophet.destroyed(); asked++) {
      if (
        !(await game.strategies.attempt(
          new ActiveUnit(prophet.player(), prophet)
        ))
      ) {
        break;
      }
    }
  }
};

describe('the Holy Site, in a game', (): void => {
  it('should give the city working its square 6 faith more', async (): Promise<void> => {
    const { city, prophetAt, work, world } = await setUp(),
      square = world.get(3, 2),
      prophet = prophetAt(square);

    work(square);

    const before = reduceYield(city.yields(), Faith);

    prophet.action(
      prophet.actions(square).find((action) => action instanceof BuildHolySite)!
    );

    expect(prophet.destroyed()).to.equal(true);
    expect(
      city
        .tileYields(square)
        .filter((tileYield) => tileYield instanceof Faith)
        .map((tileYield) => tileYield.value())
    ).to.eql([HOLY_SITE_FAITH]);
    expect(reduceYield(city.yields(), Faith)).to.equal(
      before + HOLY_SITE_FAITH
    );
  });

  it('should give a city that doesn’t work its square nothing', async (): Promise<void> => {
    const { city, game, world } = await setUp(),
      before = reduceYield(city.yields(), Faith);

    new HolySite(world.get(3, 2), game.rules);

    expect(reduceYield(city.yields(), Faith)).to.equal(before);
  });

  it('should be taken off a square a city is founded on', async (): Promise<void> => {
    const { addCity, game, holySiteOn, world } = await setUp(),
      square = world.get(5, 5);

    new HolySite(square, game.rules);

    expect(holySiteOn(square)).to.equal(true);

    addCity(square, new Player(game.rules));

    expect(holySiteOn(square)).to.equal(false);
    expect(square.yields().some((tileYield) => tileYield instanceof Faith)).to
      .be.false;
  });

  describe('and what else is on its tile', (): void => {
    const on = (game: Game, tile: Tile): string[] =>
      game.tileImprovements
        .getByTile(tile)
        .map((improvement) => improvement.constructor.name)
        .sort();

    it('should take the place of a Mine or Irrigation, and leave a Road', async (): Promise<void> => {
      for (const Replaced of [Mine, Irrigation]) {
        const { game, prophetAt, world } = await setUp(),
          tile = world.get(3, 2),
          prophet = prophetAt(tile);

        new Road(tile, game.rules);
        new Replaced(tile, game.rules);
        prophet.action(
          prophet
            .actions(tile)
            .find((action) => action instanceof BuildHolySite)!
        );

        expect(on(game, tile)).to.eql(['HolySite', 'Road']);
      }
    });

    it('should have neither built there again, nor offered to a worker', async (): Promise<void> => {
      const { game, player, world } = await setUp(),
        tile = world.get(3, 2),
        may = (Improvement: typeof TileImprovement, at: Tile): boolean =>
          game.rules
            .process(CanImprove, at, Improvement, player)
            .every((answer) => answer);

      new HolySite(tile, game.rules);

      [Mine, Irrigation].forEach((Improvement) => {
        expect(may(Improvement, tile)).to.equal(false);
        expect(may(Improvement, world.get(3, 3))).to.equal(true);
        new Improvement(tile, game.rules);
      });
      expect(may(Road, tile)).to.equal(true);
      expect(on(game, tile)).to.eql(['HolySite']);
    });

    it('should not share its tile with a great person’s improvement', async (): Promise<void> => {
      const { game, prophetAt, world } = await setUp(),
        tile = world.get(3, 2);

      new HolySite(tile, game.rules);
      new Academy(tile, game.rules);

      expect(on(game, tile)).to.eql(['Academy']);
      expect(
        prophetAt(tile)
          .actions(tile)
          .some((action) => action instanceof BuildHolySite)
      ).to.equal(false);
    });

    it('should be alone on its tile once a game saved with both there is loaded', async (): Promise<void> => {
      const { city, game, work, world } = await setUp(),
        tile = world.get(3, 2);

      work(tile);
      new Road(tile, game.rules);
      new HolySite(tile, game.rules);

      // As a load puts them back, with no `Built` rule.
      const mine = Object.assign(Object.create(Mine.prototype), {
        id: () => 'Mine-saved',
        tile: () => tile,
      });

      game.tileImprovements.register(mine);
      expect(on(game, tile)).to.eql(['HolySite', 'Mine', 'Road']);
      game.engine.emit('save:loaded');
      expect(on(game, tile)).to.eql(['HolySite', 'Road']);
      expect(reduceYield(city.yields(), Faith)).to.be.greaterThan(0);
    });

    it('should be something a unit can pillage', async (): Promise<void> => {
      const { game, world } = await setUp();

      expect(
        game.rules
          .process(Pillageable, new HolySite(world.get(3, 2), game.rules))
          .some((answer) => answer)
      ).to.equal(true);
    });
  });

  describe('a computer player’s Great Prophet', (): void => {
    it('should sooner have one on a worked tile with no Mine to lose', async (): Promise<void> => {
      const { game, holySiteOn, prophetAt, work, world } = await setUp(),
        mined = world.get(3, 3),
        free = world.get(1, 1),
        prophet = prophetAt(mined);

      new Mine(mined, game.rules);
      work(mined);
      work(free);
      await playTurns(game, prophet, 4);

      expect(holySiteOn(free)).to.equal(true);
      expect(holySiteOn(mined)).to.equal(false);
    });

    it('should settle for a worked Mine’s place when the better tile can’t be reached', async (): Promise<void> => {
      const { game, holySiteOn, prophetAt, work, world } = await setUp(),
        mined = [world.get(3, 3), world.get(3, 1)],
        cutOff = world.get(1, 1);

      game.pathFinders.unregister(StraightPathFinder);
      game.pathFinders.register(
        class extends StraightPathFinder {
          generate(): Path {
            return this.end() === cutOff
              ? (null as unknown as Path)
              : super.generate();
          }
        }
      );
      mined.forEach((tile) => {
        new Mine(tile, game.rules);
        work(tile);
      });
      work(cutOff);

      const prophet = prophetAt(world.get(3, 2));

      await playTurns(game, prophet, 10);

      expect(prophet.destroyed()).to.equal(true);
      expect(mined.some(holySiteOn)).to.equal(true);
    });

    it('should keep to the tile it set out for, though another is nearer on the way', async (): Promise<void> => {
      const { game, holySiteOn, prophetAt, work, world } = await setUp(),
        [a, b, round] = [world.get(3, 2), world.get(3, 3), world.get(4, 2)],
        [nearA, nearB] = [world.get(3, 1), world.get(2, 3)];

      // The way to the one nearer to each leads through the other, as round a mountain.
      game.pathFinders.unregister(StraightPathFinder);
      game.pathFinders.register(
        class extends StraightPathFinder {
          generate(): Path {
            const [from, to] = [this.start(), this.end()];

            return from === a && to === nearA
              ? new Path(a, b, round, nearA)
              : from === b && to === nearB
              ? new Path(b, a, nearB)
              : from === b && to === nearA
              ? new Path(b, round, nearA)
              : super.generate();
          }
        }
      );
      [nearA, nearB].forEach(work);

      const prophet = prophetAt(a);

      await playTurns(game, prophet, 8);

      expect(prophet.destroyed()).to.equal(true);
      expect(holySiteOn(nearA)).to.equal(true);
    });

    it('should build where it stands when a move to a better tile doesn’t happen', async (): Promise<void> => {
      const { game, holySiteOn, moves, prophetAt, work, world } = await setUp(),
        here = world.get(3, 3),
        prophet = prophetAt(here);

      work(world.get(1, 1));
      moves.valid = false;
      await playTurns(game, prophet, 1);

      expect(holySiteOn(here)).to.equal(true);
    });

    it('should have one in a Mine’s place where there is nothing better', async (): Promise<void> => {
      const { game, holySiteOn, prophetAt, work, world } = await setUp(),
        mined = world.get(3, 3);

      new Mine(mined, game.rules);
      work(mined);
      await playTurns(game, prophetAt(mined), 2);

      expect(holySiteOn(mined)).to.equal(true);
    });

    it('should walk to a square its city works, and build one there', async (): Promise<void> => {
      const { game, holySiteOn, prophetAt, work, world } = await setUp(),
        worked = world.get(1, 1),
        prophet = prophetAt(world.get(5, 5));

      work(worked);
      // Three steps, and building takes a move.
      await playTurns(game, prophet, 4);

      expect(prophet.destroyed()).to.equal(true);
      // Not the nearest square it could have one on, (3, 3), which no city works.
      expect(holySiteOn(worked)).to.equal(true);
      expect(holySiteOn(world.get(3, 3))).to.equal(false);
    });

    it('should walk to the nearest square it may have one on, with none worked', async (): Promise<void> => {
      const { game, holySiteOn, prophetAt, world } = await setUp(),
        prophet = prophetAt(world.get(5, 5));

      // Straight there: two steps, and building takes a move.
      await playTurns(game, prophet, 3);

      expect(prophet.destroyed()).to.equal(true);
      expect(holySiteOn(world.get(3, 3))).to.equal(true);
    });

    it('should give up a move that doesn’t happen, and not ask to make it again', async (): Promise<void> => {
      const { game, moves, player, prophetAt, strategy, world } = await setUp(),
        from = world.get(5, 5),
        prophet = prophetAt(from),
        action = new ActiveUnit(player, prophet);

      moves.valid = false;
      game.turn.increment();

      expect(strategy.handles(action)).to.equal(true);
      expect(strategy.attempt(action)).to.equal(false);
      expect(prophet.tile()).to.equal(from);
      expect(strategy.handles(action)).to.equal(false);
      expect(prophet.destroyed()).to.equal(false);
    });

    it('should build one rather than idle when the only cities to spread to can’t be reached', async (): Promise<void> => {
      const {
          addCity,
          game,
          holySiteOn,
          moves,
          player,
          prophetAt,
          strategy,
          world,
        } = await setUp(),
        square = world.get(3, 2),
        prophet = prophetAt(square);

      // A rival's cities, which don't follow the religion, that the prophet can't walk to: two, as for one alone it
      //  would build at once.
      addCity(world.get(5, 5), new Player(game.rules));
      addCity(world.get(5, 4), new Player(game.rules));
      moves.valid = false;
      game.turn.increment();

      // The Missionary's strategy tries first, and its move doesn't happen.
      expect(strategy.handles(new ActiveUnit(player, prophet))).to.equal(false);
      expect(
        await game.strategies.attempt(new ActiveUnit(player, prophet))
      ).to.equal(false);

      // Then the other. Once the Missionary's strategy leaves both alone, the prophet builds where it stands.
      await playTurns(game, prophet, 2);

      expect(prophet.destroyed()).to.equal(true);
      expect(holySiteOn(square)).to.equal(true);
    });
  });

  describe('a computer player’s Great Prophet that has spread its religion', (): void => {
    it('should be let go once it has had nowhere to spread it for ten turns, so another can be born', async (): Promise<void> => {
      const { game, holySiteOn, prophetAt, world } = await setUp(),
        square = world.get(3, 2),
        prophet = prophetAt(square);

      game.extension(missionarySpreads).forUnit(prophet).use();
      await playTurns(game, prophet, 10);

      expect(prophet.destroyed()).to.equal(false);

      await playTurns(game, prophet, 1);

      expect(prophet.destroyed()).to.equal(true);
      expect(holySiteOn(square)).to.equal(false);
    });

    it('should be let go when every move towards the last city is refused', async (): Promise<void> => {
      const { addCity, game, moves, prophetAt, world } = await setUp(),
        prophet = prophetAt(world.get(3, 2));

      addCity(world.get(5, 5), new Player(game.rules));
      moves.valid = false;
      game.extension(missionarySpreads).forUnit(prophet).use();
      await playTurns(game, prophet, 10);

      expect(prophet.destroyed()).to.equal(false);

      await playTurns(game, prophet, 3);

      expect(prophet.destroyed()).to.equal(true);
    });

    it('should wait afresh once it changes hands, or after turns it isn’t asked', async (): Promise<void> => {
      const { game, player, prophetAt, world } = await setUp(),
        prophet = prophetAt(world.get(3, 2)),
        rival = new Player(game.rules);

      game.extension(missionarySpreads).forUnit(prophet).use();
      await playTurns(game, prophet, 9);
      prophet.transfer(rival);
      await playTurns(game, prophet, 9);
      prophet.transfer(player);
      await playTurns(game, prophet, 9);
      game.turn.increment();
      game.turn.increment();
      await playTurns(game, prophet, 10);

      expect(prophet.destroyed()).to.equal(false);

      await playTurns(game, prophet, 1);

      expect(prophet.destroyed()).to.equal(true);
    });

    it('should leave alone a Missionary that has spread, and a Great Prophet that hasn’t, however long they wait', async (): Promise<void> => {
      const { city, game, player, prophetAt, world } = await setUp(),
        missionary = new Missionary(city, player, world.get(3, 2), game.rules),
        useMissionary = game.strategies
          .entries()
          .find((strategy) => strategy instanceof UseMissionary)!,
        prophet = prophetAt(world.get(2, 2));

      // Nowhere left to build, so it isn't left to the Holy Site's strategy.
      city
        .tiles()
        .entries()
        .forEach((tile) => new HolySite(tile, game.rules));
      game.units.register(missionary);
      game.extension(missionarySpreads).forUnit(missionary).use();

      for (let turn = 0; turn < 20; turn++) {
        game.turn.increment();
        [missionary, prophet].forEach((unit) => {
          unit.moves().set(1);

          expect(useMissionary.handles(new ActiveUnit(player, unit))).to.equal(
            false
          );
        });
      }
    });

    it('should go on to a city that turns up meanwhile', async (): Promise<void> => {
      const { addCity, game, player, prophetAt, world } = await setUp(),
        prophet = prophetAt(world.get(3, 2)),
        spreads = game.extension(missionarySpreads).forUnit(prophet);

      spreads.use();
      await playTurns(game, prophet, 8);

      const met = addCity(world.get(4, 3), new Player(game.rules));

      await playTurns(game, prophet, 1);

      expect(prophet.destroyed()).to.equal(false);
      expect(spreads.used()).to.equal(2);

      // Won over, it leaves the Prophet waiting again, from the start.
      const state = stateOf(game) as ReligionState;

      state.pressures().add(met, state.religionOf(player)!, 10000000);
      await playTurns(game, prophet, 9);

      expect(prophet.destroyed()).to.equal(false);
    });
  });

  // Enhancing, with the beliefs the plugin ships (`registerBeliefs`), not a test's own: the religion founded with the
  //  first founder and follower beliefs, as a computer player founds it.
  describe('a computer player’s Great Prophet, with a religion to enhance', (): void => {
    const enhancing = async () => {
      const context = await setUp(),
        { game, player } = context,
        state = stateOf(game) as ReligionState,
        religion = state.religionOf(player)!,
        held = state.heldBeliefs();

      registerReligionBeliefs(game);
      held.register(
        ...state
          .foundingChoice(player)
          .map((belief) => new HeldBelief(religion, belief, held))
      );

      return { ...context, religion, state };
    };

    // The beliefs that fill an enhancement's picks: an enhancer, and a follower where one is left.
    const expectEnhanced = (
      state: ReligionState,
      religion: FoundedReligion,
      followersLeft: number
    ): void => {
      const kinds = state.heldBeliefs().byReligion(religion).map(kindOf);

      expect(state.enhancements().isEnhanced(religion)).to.equal(true);
      expect(kinds.filter((kind) => kind === 'enhancer').length).to.equal(1);
      expect(kinds.filter((kind) => kind === 'follower').length).to.equal(
        1 + Math.min(1, followersLeft)
      );
    };

    it('should walk to the holy city and enhance the religion there, before building a Holy Site', async (): Promise<void> => {
      const { game, prophetAt, religion, state, world } = await enhancing(),
        followersLeft = state
          .religionBeliefsLeft()
          .filter((belief) => kindOf(belief) === 'follower').length,
        prophet = prophetAt(world.get(5, 5));

      // Two steps to beside the city at (2, 2), and enhancing takes none.
      await playTurns(game, prophet, 3);

      expect(prophet.destroyed()).to.equal(true);
      expectEnhanced(state, religion, followersLeft);
      expect(
        game.tileImprovements
          .entries()
          .some((improvement) => improvement instanceof HolySite)
      ).to.equal(false);
    });

    it('should leave a Prophet that has spread its religion to the other strategies', async (): Promise<void> => {
      const { game, player, prophetAt, world } = await enhancing(),
        prophet = prophetAt(world.get(2, 3)),
        enhanceNow = game.strategies
          .entries()
          .find(
            (strategy) => strategy instanceof EnhanceReligionNow
          ) as EnhanceReligionNow;

      game.extension(missionarySpreads).forUnit(prophet).use();

      expect(enhanceNow.handles(new ActiveUnit(player, prophet))).to.equal(
        false
      );
    });

    it('should be tried before the Holy Site’s and the Missionary’s strategies', async (): Promise<void> => {
      const { game, player, prophetAt, world } = await enhancing(),
        prophet = prophetAt(world.get(2, 3)),
        [first] = game.strategies.ordered(new ActiveUnit(player, prophet));

      expect(first).to.be.instanceOf(EnhanceReligionNow);
    });

    it('should answer the question a Prophet that set out raises, through the game’s strategies', async (): Promise<void> => {
      const { game, player, prophetAt, religion, state, world } =
          await enhancing(),
        followersLeft = state
          .religionBeliefsLeft()
          .filter((belief) => kindOf(belief) === 'follower').length,
        prophet = prophetAt(world.get(2, 3));

      state.requestEnhancement(prophet);

      const [question] = player
        .mandatoryActions()
        .filter(
          (action): action is ReligionEnhancementOffered =>
            action instanceof ReligionEnhancementOffered
        );

      expect(await game.strategies.attempt(question)).to.equal(true);
      expect(prophet.destroyed()).to.equal(true);
      expectEnhanced(state, religion, followersLeft);
      expect(
        player
          .mandatoryActions()
          .some((action) => action instanceof ReligionEnhancementOffered)
      ).to.equal(false);
    });
  });
});
