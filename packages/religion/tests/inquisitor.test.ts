import {
  Action as UnitActionRule,
  hasMovesLeft,
} from '@civ-clone/core-unit/Rules/Action';
import FoundedReligion, {
  foundedReligions,
} from '@civ-clone/core-religion/FoundedReligion';
import {
  FOUNDING_PRESSURE,
  HOLY_CITY_MULTIPLIER,
  HOLY_GRANARIES_FOOD,
  GREAT_PROPHET_FAITH,
  INQUISITORS_AT_ONCE,
  INQUISITOR_FAITH_COST,
  MISSIONARY_FAITH_COST,
  NEIGHBOUR_PRESSURE,
  PRESSURE_FADE,
  PRESSURE_PER_CITIZEN,
  TURNS_SAVED_FOR_PROPHET,
} from '../numbers';
import {
  HolyGranariesBelief,
  HumbleOrdersBelief,
  PilgrimRoadsBelief,
} from '@civ-clone/base-religion-beliefs/Beliefs';
import ReligionState, { stateOf } from '../lib/state';
import ActiveUnit from '@civ-clone/base-player-action-active-unit/ActiveUnit';
import BeforeTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn';
import BuildRule from '@civ-clone/core-city-build/Rules/Build';
import { Borobudur } from '../Wonders';
import BuyInquisitor from '../Strategies/BuyInquisitor';
import City from '@civ-clone/core-city/City';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import CityGrowth from '@civ-clone/core-city-growth/CityGrowth';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Enhancement from '@civ-clone/core-religion/Enhancement';
import ExtinguishHolyCity from '../Strategies/ExtinguishHolyCity';
import ExtinguishReligion from '../ExtinguishReligion';
import ExtinguishedHolyCity, {
  extinguishedHolyCities,
} from '../ExtinguishedHolyCity';
import FaithPrice from '../Rules/FaithPrice';
import Faith from '@civ-clone/base-yield-faith/Faith';
import Food from '@civ-clone/base-terrain-yield-food/Food';
import Game from '@civ-clone/core-game/Game';
import Generator from '@civ-clone/core-world-generator/Generator';
import GreatProphet from '../GreatProphet';
import HeldBelief from '@civ-clone/core-religion/HeldBelief';
import Inquisitor from '../Inquisitor';
import { Land, Water } from '@civ-clone/core-terrain/Types';
import Missionary from '../Missionary';
import Move from '@civ-clone/base-unit-action-move/Move';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import Path from '@civ-clone/core-world-path/Path';
import PathFinder from '@civ-clone/core-world-path/PathFinder';
import Player from '@civ-clone/core-player/Player';
import Religion from '@civ-clone/core-religion/Religion';
import RemoveHeresy from '../RemoveHeresy';
import NonCombatant from '@civ-clone/base-unit-trait-non-combatant/NonCombatant';
import Strategy from '@civ-clone/core-strategy/Strategy';
import BuyMissionary from '../Strategies/BuyMissionary';
import SpreadReligion from '@civ-clone/core-religion/SpreadReligion';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Unit from '@civ-clone/core-unit/Unit';
import UnitCreated from '@civ-clone/core-unit/Rules/Created';
import UnitDestroyed from '@civ-clone/core-unit/Rules/Destroyed';
import UseInquisitor from '../Strategies/UseInquisitor';
import UseMissionary from '../Strategies/UseMissionary';
import ValidateMove from '@civ-clone/core-unit/Rules/ValidateMove';
import Yield from '@civ-clone/core-yield/Yield';
import World from '@civ-clone/core-world/World';
import { cityReligion, getAdditionalData } from '../registerAdditionalData';
import Tiles from '@civ-clone/core-city/Rules/Tiles';
import Tileset from '@civ-clone/core-world/Tileset';
import { expect } from 'chai';
import { gameForLoad } from '@civ-clone/core-save-game/gameForLoad';
import { hydrate } from '@civ-clone/core-save-game/hydrate';
import { lastingPressures } from '../LastingPressure';
import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';
import register from '../registerRules';
import religionReport from '../lib/report';
import { registerClasses } from '@civ-clone/core-save-game/registerClasses';
import { save } from '@civ-clone/core-save-game/save';

class OwnReligion extends Religion {}
class TheirReligion extends Religion {}
class ThirdReligion extends Religion {}

// The players', which the report names them by.
class Civilization {}

class Plains extends Land {}
class Sea extends Water {}

// A world of plains, with sea at each `#` of `rows`.
class PlainsGenerator extends Generator {
  rows: string[] = [];

  async generate(): Promise<Terrain[]> {
    return new Array(this.height() * this.width())
      .fill(0)
      .map(
        (_, index): Terrain =>
          this.rows[Math.floor(index / this.width())]?.[
            index % this.width()
          ] === '#'
            ? new Sea()
            : new Plains()
      );
  }
}

// The shortest way there by land, as a rule set's path finder finds it.
class LandPathFinder extends PathFinder {
  // How many paths have been looked for.
  static searches = 0;

  generate(): Path {
    const from = new Map<Tile, Tile | null>([[this.start(), null]]),
      queue = [this.start()];

    LandPathFinder.searches++;

    for (const tile of queue) {
      tile
        .getNeighbours()
        .filter((next) => next.terrain() instanceof Land && !from.has(next))
        .forEach((next) => {
          from.set(next, tile);
          queue.push(next);
        });
    }

    if (!from.has(this.end())) {
      return null as never;
    }

    const tiles: Tile[] = [];

    for (
      let tile: Tile | null = this.end();
      tile !== null;
      tile = from.get(tile)!
    ) {
      tiles.unshift(tile);
    }

    const path = new Path(tiles[0]);

    tiles.slice(1).forEach((tile) => path.push(tile));
    path.setMovementCost(path.length);

    return path;
  }
}

// Two players, each the founder of a religion whose holy city is theirs, on one land.
const setUp = async (rows: string[] = []) => {
  const game = new Game(),
    moves = { asFarAs: Infinity, valid: true };

  register(game);
  // As every rule set has one: what a city can work, here its own tile alone.
  game.rules.register(
    new Tiles(new Effect((city: City): Tileset => new Tileset(city.tile())))
  );
  game.rules.register(
    new UnitCreated(
      new Effect((unit: Unit): void => game.units.register(unit))
    ),
    new UnitDestroyed(
      new Effect((unit: Unit): void => {
        unit.setDestroyed();
        game.units.unregister(unit);
      })
    ),
    new UnitActionRule(
      hasMovesLeft,
      new Criterion((_: Unit, to: Tile, from: Tile): boolean =>
        to.isNeighbourOf(from)
      ),
      new Effect((unit: Unit, to: Tile, from: Tile): Move => {
        const move = new Move(from, to, unit, game.rules);

        // Offered, as the path finder has it, but it can't be made.
        return to.x() > moves.asFarAs
          ? Object.assign(move, { validate: (): boolean => false })
          : move;
      })
    ),
    new ValidateMove(new Effect((): boolean => moves.valid)),
    new Moved(
      new Effect((unit: Unit): void =>
        unit.moves().set(unit.moves().value() - 1)
      )
    )
  );
  game.pathFinders.register(LandPathFinder);

  const generator = new PlainsGenerator(12, 12);

  generator.rows = rows;

  const world = await new World(generator, game.rules, game.landMasses).build(),
    state = stateOf(game) as ReligionState,
    [player, other] = [0, 1].map(() => {
      const player = new Player(game.rules);

      game.players.register(player);

      return player;
    }),
    addCity = (x: number, y: number, owner: Player): City => {
      const city = new City(
        owner,
        world.get(x, y),
        `${x},${y}`,
        game.rules,
        game.workedTiles
      );

      game.cities.register(city);
      game.cityGrowth.register(
        Object.assign(Object.create(CityGrowth.prototype), {
          city: (): City => city,
          destroyed: (): boolean => false,
          id: (): string => `CityGrowth-${city.id()}`,
          size: (): number => 4,
        }) as CityGrowth
      );
      game.cityBuilds.register(
        new CityBuild(city, game.availableCityBuildItems, game.rules)
      );

      return city;
    },
    press = (city: City, religion: FoundedReligion, citizens: number): void => {
      state.pressures().add(city, religion, citizens * PRESSURE_PER_CITIZEN);
      state.refresh(city);
    },
    found = (founder: Player, Type: typeof Religion, holy: City) => {
      const religion = new FoundedReligion(
        Type,
        founder,
        holy,
        1,
        game.extension(foundedReligions)
      );

      game.extension(foundedReligions).register(religion);
      press(holy, religion, 40);

      return religion;
    },
    enhance = (religion: FoundedReligion): void =>
      state
        .enhancements()
        .register(new Enhancement(religion, 1, state.enhancements())),
    make = <T extends typeof Unit>(
      Type: T,
      city: City,
      x: number,
      y: number,
      owner: Player = city.player()
    ): InstanceType<T> => {
      const unit = new (Type as any)(city, owner, world.get(x, y), game.rules);

      unit.moves().set(2);

      return unit;
    },
    offered = <T>(unit: Unit, to: City, Order: new (...args: any[]) => T) =>
      (unit
        .actions(to.tile())
        .find((action) => (action as unknown) instanceof Order) ??
        null) as T | null,
    strategy = <T>(Type: new (...args: any[]) => T): T =>
      game.strategies
        .entries()
        .find((candidate) => (candidate as unknown) instanceof Type) as T,
    turn = (who: Player): void => {
      game.rules.process(TurnStart, who);
    },
    city = addCity(2, 2, player),
    theirs = addCity(9, 9, other),
    own = found(player, OwnReligion, city),
    foreign = found(other, TheirReligion, theirs);

  return {
    addCity,
    city,
    enhance,
    foreign,
    found,
    game,
    make,
    moves,
    offered,
    other,
    own,
    player,
    press,
    state,
    strategy,
    theirs,
    turn,
    world,
  };
};

// A religion by its class's name: a failed check on the thing itself would print the whole game it's in.
const nameOf = (religion: FoundedReligion): string => religion.religion().name;

// Where `thing` stands, for the same reason.
const at = (thing: { tile(): Tile }): string =>
  `${thing.tile().x()},${thing.tile().y()}`;

const items = (state: ReligionState, city: City): unknown[] =>
  state.purchasesIn(city).map((purchase) => purchase.item());

describe('Inquisitors', (): void => {
  describe('buying', (): void => {
    it('should be with faith alone, by anyone whose city follows a religion, once that is enhanced', async (): Promise<void> => {
      const {
          addCity,
          city,
          enhance,
          foreign,
          game,
          own,
          player,
          press,
          state,
        } = await setUp(),
        stranger = new Player(game.rules),
        converted = addCity(2, 9, stranger),
        bare = addCity(5, 9, stranger);

      press(converted, own, 40);
      [player, stranger].forEach((who) =>
        state.store(who).add(INQUISITOR_FAITH_COST)
      );

      expect(items(state, city)).to.eql([Missionary]);
      expect(items(state, converted)).to.eql([Missionary]);

      // Another's enhanced changes nothing here.
      enhance(foreign);

      expect(items(state, city)).to.eql([Missionary]);

      enhance(own);

      expect(items(state, city)).to.eql([Missionary, Inquisitor]);
      expect(items(state, converted)).to.eql([Missionary, Inquisitor]);
      expect(items(state, bare)).to.eql([]);
      expect(
        game.availableCityBuildItems.entries().includes(Inquisitor as never)
      ).to.equal(false);

      const purchase = state.purchasesIn(converted)[1],
        bought = state.buy(stranger, purchase) as unknown as Unit;

      expect(bought).to.be.instanceOf(Inquisitor);
      expect(at(bought)).to.equal(at(converted));
      expect(state.religionOfUnit(bought)).to.equal(own);
      expect(state.store(stranger).value()).to.equal(0);
    });

    it('should cost 100, or 30% less of a religion holding Humble Orders, and be offered at exactly that', async (): Promise<void> => {
      const { city, enhance, game, own, player, state } = await setUp(),
        price = (): number | undefined =>
          state
            .purchasesIn(city)
            .find((purchase) => purchase.item() === Inquisitor)
            ?.cost();

      enhance(own);
      state.store(player).add(99);

      expect(price()).to.equal(undefined);

      state.store(player).add(1);

      expect(price()).to.equal(100);

      state
        .heldBeliefs()
        .register(new HeldBelief(own, HumbleOrdersBelief, state.heldBeliefs()));
      state.store(player).spend(30);

      expect(price()).to.equal(70);

      // As the rules price an Inquisitor, whatever they make of the rest.
      game.rules.register(
        new FaithPrice(
          new Criterion(
            (_: number, __: Player, item: Function): boolean =>
              item === Inquisitor
          ),
          new Effect((): number => 0.5)
        )
      );

      expect(price()).to.equal(35);
    });
  });

  describe('Remove Heresy', (): void => {
    it('should leave nothing of any other religion, what Missionaries spread included, and use it up', async (): Promise<void> => {
      const { addCity, city, foreign, found, game, make, offered, own, press } =
          await setUp(),
        religionState = stateOf(game)!,
        stranger = new Player(game.rules),
        third = found(stranger, ThirdReligion, addCity(11, 0, stranger)),
        inquisitor = make(Inquisitor, city, 3, 2),
        lasting = game.extension(lastingPressures);

      press(city, third, 100);
      press(city, foreign, 200);
      lasting.add(city, foreign, 200 * PRESSURE_PER_CITIZEN);
      lasting.add(city, own, 5);

      expect(religionState.majority(city)).to.equal(foreign);

      // It took the religion its city followed as it was made: make it its player's own.
      religionState.unitReligions().carry(inquisitor, own);

      const order = offered(inquisitor, city, RemoveHeresy)!,
        removes = getAdditionalData(game)
          .find((entry) => entry.key() === 'removes')!
          .data(order as never);

      expect(removes).to.eql(['TheirReligion', 'ThirdReligion']);

      inquisitor.action(order);

      expect(inquisitor.destroyed()).to.equal(true);
      expect(
        religionState
          .pressures()
          .forCity(city)
          .map((pressure) => nameOf(pressure.religion()))
      ).to.eql(['OwnReligion']);
      expect(
        lasting
          .entries()
          .filter((entry) => entry.city() === city)
          .map((entry) => [nameOf(entry.religion()), entry.value()])
      ).to.eql([['OwnReligion', 5]]);
      expect(religionState.majority(city)).to.equal(own);
      expect(religionState.unitReligions().entries().length).to.equal(0);
    });

    it('should not come back the next turn without new pressure', async (): Promise<void> => {
      const {
          addCity,
          foreign,
          make,
          offered,
          own,
          player,
          press,
          state,
          turn,
        } = await setUp(),
        // Beyond the holy city of the other's religion.
        far = addCity(0, 0, player);

      press(far, own, 5);
      press(far, foreign, 5);

      const inquisitor = make(Inquisitor, far, 0, 0);

      state.unitReligions().carry(inquisitor, own);
      inquisitor.action(offered(inquisitor, far, RemoveHeresy)!);
      turn(player);

      expect(state.followersOf(far, foreign)).to.equal(0);
    });

    it('should be offered only for its player’s own city with someone following another religion, in it or beside it', async (): Promise<void> => {
      const {
          addCity,
          city,
          foreign,
          make,
          offered,
          other,
          own,
          player,
          press,
        } = await setUp(),
        near = addCity(4, 2, other),
        inquisitor = make(Inquisitor, city, 3, 2);

      expect(offered(inquisitor, city, RemoveHeresy)).to.equal(null);

      press(near, foreign, 40);

      expect(offered(inquisitor, near, RemoveHeresy)).to.equal(null);

      press(city, foreign, 40);

      expect(offered(inquisitor, city, RemoveHeresy)?.religion()).to.equal(own);
      expect(
        offered(make(Inquisitor, city, 5, 5, player), city, RemoveHeresy)
      ).to.equal(null);
      expect(
        offered(make(Missionary, city, 3, 2), city, RemoveHeresy)
      ).to.equal(null);
      inquisitor.moves().set(0);
      expect(offered(inquisitor, city, RemoveHeresy)).to.equal(null);
    });

    it('should leave a holy city its player took holy, and still pressing its own religion on itself', async (): Promise<void> => {
      const {
        foreign,
        make,
        offered,
        own,
        player,
        press,
        state,
        theirs,
        turn,
      } = await setUp();

      theirs.capture(player);
      press(theirs, own, 60);

      const inquisitor = make(Inquisitor, theirs, 9, 9);

      inquisitor.action(offered(inquisitor, theirs, RemoveHeresy)!);

      expect(state.followersOf(theirs, foreign)).to.equal(0);
      expect(state.pressures().forCity(theirs)).to.have.length(1);
      expect(state.holyTo(theirs).map(nameOf)).to.eql(['TheirReligion']);

      turn(player);

      const pressed = (): number =>
          state
            .pressures()
            .forCity(theirs)
            .find((pressure) => pressure.religion() === foreign)
            ?.value() ?? 0,
        first = pressed();

      // Though it follows another.
      expect(state.majority(theirs)).to.equal(own);
      expect(first).to.be.greaterThan(0);
      turn(player);
      expect(pressed()).to.equal(first * 2);
    });
  });

  describe('standing guard', (): void => {
    it('should keep other religions’ Missionaries and Great Prophets from spreading in its player’s city, in it or beside it', async (): Promise<void> => {
      const { city, make, offered, other, own, player, state, theirs } =
          await setUp(),
        foreign = [
          make(Missionary, theirs, 1, 1),
          make(GreatProphet, theirs, 1, 1),
        ],
        spreadable = (): boolean[] =>
          foreign.map((unit) => offered(unit, city, SpreadReligion) !== null);

      expect(spreadable()).to.eql([true, true]);

      const away = make(Inquisitor, city, 5, 5);

      expect(spreadable()).to.eql([true, true]);
      expect(
        state.worthSpreading(other, state.religionOf(other)!, city)
      ).to.equal(true);

      away.destroy();

      const beside = make(Inquisitor, city, 3, 3);

      expect(spreadable()).to.eql([false, false]);
      expect(
        state.worthSpreading(other, state.religionOf(other)!, city)
      ).to.equal(false);

      beside.destroy();

      expect(spreadable()).to.eql([true, true]);

      // Another player's guards nothing here.
      const theirOwn = make(Inquisitor, city, 3, 3, other);

      expect(spreadable()).to.eql([true, true]);
      theirOwn.destroy();

      // And its own religion's may.
      make(Inquisitor, city, 2, 2);
      state.pressures().add(city, state.religionOf(other)!, 100000);

      expect(
        offered(make(Missionary, city, 3, 3, player), city, SpreadReligion)
      ).to.equal(null);
      state.pressures().forget(city);
      expect(state.guarded(city, own)).to.equal(false);
    });

    it('should not stop the pressure of the cities near', async (): Promise<void> => {
      const {
          addCity,
          city,
          foreign,
          make,
          other,
          player,
          press,
          state,
          turn,
        } = await setUp(),
        near = addCity(5, 2, other);

      press(near, foreign, 40);
      make(Inquisitor, city, 2, 2);
      turn(player);

      expect(
        state
          .pressures()
          .forCity(city)
          .some((pressure) => pressure.religion() === foreign)
      ).to.equal(true);
    });
  });
});

describe('extinguishing a holy city', (): void => {
  it('should end that city’s being holy for good, its followers taking up the prophet’s religion, and use the prophet up', async (): Promise<void> => {
    const context = await setUp(),
      { addCity, foreign, game, make, offered, other, own, player } = context,
      { press, state, theirs, turn } = context,
      elsewhere = addCity(9, 2, other);

    press(elsewhere, foreign, 40);
    state
      .heldBeliefs()
      .register(
        new HeldBelief(foreign, PilgrimRoadsBelief, state.heldBeliefs())
      );
    game.extension(lastingPressures).add(theirs, foreign, 7);

    const prophet = make(GreatProphet, context.city, 8, 8);

    // Not while it's still theirs.
    expect(offered(prophet, theirs, ExtinguishReligion)).to.equal(null);

    theirs.capture(player);

    const followed = state.followersOf(theirs, foreign),
      order = offered(prophet, theirs, ExtinguishReligion)!;

    expect(order.religion()).to.equal(foreign);
    prophet.action(order);

    expect(prophet.destroyed()).to.equal(true);
    expect(state.followersOf(theirs, own)).to.equal(followed);
    expect(state.majority(theirs)).to.equal(own);
    expect(state.holyCityOf(foreign)).to.equal(null);
    expect(state.holyTo(theirs).length).to.equal(0);
    expect(cityReligion(theirs, game).holyCityOf).to.equal(null);
    // It carries on elsewhere, and its founder's still.
    expect(state.majority(elsewhere)).to.equal(foreign);
    expect(state.religionOf(other)).to.equal(foreign);

    // All that held them to the old one holds them to the new, for good.
    expect(game.extension(lastingPressures).of(theirs, foreign)).to.equal(0);
    expect(game.extension(lastingPressures).of(theirs, own)).to.equal(
      40 * PRESSURE_PER_CITIZEN
    );

    // Nothing of the old is left there but what the cities near press.
    for (let turns = 0; turns < 30; turns++) {
      turn(player);
    }

    expect(state.majority(theirs)).to.equal(own);

    // Taken back, it's still holy to nobody.
    theirs.capture(other);

    expect(state.holyTo(theirs).length).to.equal(0);

    // Their next prophet is born elsewhere.
    state.store(other).add(GREAT_PROPHET_FAITH + FOUNDING_PRESSURE);
    turn(other);

    const born = game.units
      .getByPlayer(other)
      .find((unit) => unit instanceof GreatProphet)!;

    expect(born).to.be.instanceOf(GreatProphet);
    expect(state.canEnhance(born)).to.equal(false);
  });

  it('should leave its founder, who takes it back, nothing a holy city has', async (): Promise<void> => {
    const context = await setUp(),
      { addCity, city, foreign, game, other, own, player } = context,
      { press, state, theirs, turn } = context,
      near = addCity(9, 5, other),
      needsHolyCity = game.rules
        .get(BuildRule)
        .find(
          (rule) =>
            rule.id() === 'religion:city/build/requires-holy-city/Borobudur'
        )!,
      made = (Type: typeof Yield): number => reduceYield(theirs.yields(), Type),
      on = (city: City): number =>
        state
          .pressures()
          .forCity(city)
          .find((pressure) => pressure.religion() === foreign)
          ?.value() ?? 0,
      // What a turn of `owner`'s does to `foreign`'s hold on `city`.
      aTurnOn = (city: City, owner: Player): number => {
        const before = on(city);

        turn(owner);

        return on(city) - before;
      },
      has = () => ({
        borobudur: (
          needsHolyCity.process(theirs, Borobudur) as { validate(): boolean }
        ).validate(),
        faith: made(Faith),
        food: made(Food),
        reported: religionReport(other, state, game).religions.find(
          ({ own }) => own
        )!.holyCity,
      });

    [player, other].forEach((player) =>
      Object.assign(player, { civilization: () => new Civilization() })
    );
    [PilgrimRoadsBelief, HolyGranariesBelief].forEach((belief) =>
      state
        .heldBeliefs()
        .register(new HeldBelief(foreign, belief, state.heldBeliefs()))
    );
    press(near, foreign, 40);

    expect(has()).to.eql({
      borobudur: true,
      // What any city following a religion gathers, and Pilgrim Roads' for its two.
      faith: 2,
      food: HOLY_GRANARIES_FOOD,
      reported: { name: '9,9', civilization: 'Civilization' },
    });
    // `near` goes, so only `theirs` presses it.
    state.pressures().forget(near);
    state.refresh(near);

    expect(aTurnOn(city, player)).to.equal(
      NEIGHBOUR_PRESSURE * HOLY_CITY_MULTIPLIER
    );
    // It doesn't fade in its own holy city, and is pressed there.
    state.pressures().forget(theirs);
    press(theirs, foreign, 5);
    expect(aTurnOn(theirs, other)).to.equal(
      NEIGHBOUR_PRESSURE * HOLY_CITY_MULTIPLIER
    );

    state.extinguish(theirs, foreign, own);
    state.pressures().forget(city);
    state.refresh(city);
    // It follows its founder's religion again, as any other city of theirs may.
    press(theirs, foreign, 200);
    press(near, foreign, 40);

    expect(state.majority(theirs)).to.equal(foreign);
    expect(has()).to.eql({
      borobudur: false,
      faith: 1,
      food: 0,
      reported: null,
    });

    state.pressures().forget(near);
    state.refresh(near);

    expect(aTurnOn(city, player)).to.equal(NEIGHBOUR_PRESSURE);
    state.pressures().forget(theirs);
    press(theirs, foreign, 5);
    expect(aTurnOn(theirs, other)).to.equal(
      -5 * PRESSURE_PER_CITIZEN * PRESSURE_FADE
    );
  });

  it('should need a prophet that hasn’t spread, of a player who founded a religion', async (): Promise<void> => {
    const { city, game, make, offered, player, state, theirs } = await setUp(),
      prophet = make(GreatProphet, city, 8, 8),
      stranger = new Player(game.rules),
      foundless = make(GreatProphet, city, 8, 8, stranger);

    theirs.capture(player);
    prophet.action(offered(prophet, theirs, SpreadReligion)!);
    prophet.moves().set(2);

    expect(offered(prophet, theirs, ExtinguishReligion)).to.equal(null);
    expect(
      offered(make(Missionary, city, 8, 8), theirs, ExtinguishReligion)
    ).to.equal(null);

    theirs.capture(stranger);

    expect(offered(foundless, theirs, ExtinguishReligion)).to.equal(null);
    expect(state.holyTo(theirs)).to.have.length(1);
  });

  it('should be saved, and its class with it', async (): Promise<void> => {
    const { game } = await setUp(),
      saved = new Game();

    expect(game.classes.get('ExtinguishedHolyCity')).to.equal(
      ExtinguishedHolyCity
    );
    expect(game.classes.get('Inquisitor')).to.equal(Inquisitor);

    saved.engine.registerPlugins({ '@civ-clone/religion': 'test' });
    registerClasses(saved);
    saved.classes.register(OwnReligion, ExtinguishedHolyCity, FoundedReligion);

    const religion = new FoundedReligion(
        OwnReligion,
        new Player(saved.rules),
        null as never,
        1,
        saved.extension(foundedReligions)
      ),
      ended = saved.extension(extinguishedHolyCities);

    saved.extension(foundedReligions).register(religion);
    ended.register(new ExtinguishedHolyCity(religion, 9, ended));

    const loaded = gameForLoad(saved);

    hydrate(save(saved, { createdAt: 0, name: 'test' }), loaded);

    const [entry] = loaded.extension(extinguishedHolyCities).entries();

    expect(entry.turn()).to.equal(9);
    expect(
      loaded
        .extension(extinguishedHolyCities)
        .has(loaded.extension(foundedReligions).entries()[0])
    ).to.equal(true);
  });
});

describe('a computer player', (): void => {
  // Their unit's turn, or turns, until it's done or none of `strategy` is left to it.
  const play = (
    game: Game,
    unit: Unit,
    strategy: UseInquisitor | ExtinguishHolyCity,
    turns: number
  ): void => {
    for (let turn = 0; turn < turns && !unit.destroyed(); turn++) {
      game.turn.increment();
      unit.moves().set(2);

      for (
        let asked = 0;
        asked < 10 && !unit.destroyed() && unit.moves().value() > 0;
        asked++
      ) {
        const action = new ActiveUnit(unit.player(), unit);

        if (!strategy.handles(action) || !strategy.attempt(action)) {
          break;
        }
      }
    }
  };

  it('should buy an Inquisitor for a city of theirs following another religion, and use it there', async (): Promise<void> => {
    const context = await setUp(),
      { addCity, enhance, foreign, game, own, player, press, state } = context,
      strategy = context.strategy(BuyInquisitor),
      action = new BeforeTurn(player, null as never),
      converted = addCity(7, 3, player);

    press(converted, foreign, 40);
    state.store(player).add(INQUISITOR_FAITH_COST * 3);

    expect(strategy.handles(action)).to.equal(false);

    enhance(own);

    expect(strategy.handles(action)).to.equal(true);
    expect(strategy.attempt(action)).to.equal(true);
    // One is on its way.
    expect(strategy.handles(action)).to.equal(false);

    const [inquisitor] = state.inquisitors();

    expect(at(inquisitor)).to.equal(at(context.city));

    play(game, inquisitor, context.strategy(UseInquisitor), 6);

    expect(inquisitor.destroyed()).to.equal(true);
    expect(state.followersOf(converted, foreign)).to.equal(0);
    expect(strategy.handles(action)).to.equal(false);
  });

  it('should not spend one on a single citizen of many', async (): Promise<void> => {
    const { addCity, foreign, own, player, press, state } = await setUp(),
      city = addCity(7, 3, player);

    press(city, own, 30);
    press(city, foreign, 10);

    expect(state.followersOf(city, foreign)).to.equal(1);
    expect(state.heretical(city, own)).to.equal(false);

    press(city, foreign, 20);

    expect(state.followersOf(city, foreign)).to.equal(2);
    expect(state.heretical(city, own)).to.equal(true);
  });

  it('should buy one to guard their holy city once another religion’s been preached in any of theirs, and station it there', async (): Promise<void> => {
    const context = await setUp(),
      { addCity, city, enhance, foreign, game, own, player, press, state } =
        context,
      strategy = context.strategy(BuyInquisitor),
      action = new BeforeTurn(player, null as never),
      home = addCity(7, 3, player);

    enhance(own);
    press(home, own, 40);
    state.store(player).add(INQUISITOR_FAITH_COST);

    expect(strategy.handles(action)).to.equal(false);

    game.extension(lastingPressures).add(home, foreign, 1);

    expect(strategy.attempt(action)).to.equal(true);
    state.inquisitors()[0].destroy();

    // Sent home from the other city, and there it stays.
    const guard = context.make(Inquisitor, home, 7, 3);

    play(game, guard, context.strategy(UseInquisitor), 6);

    expect(at(guard)).to.equal(at(city));

    play(game, guard, context.strategy(UseInquisitor), 3);

    expect(at(guard)).to.equal(at(city));
    expect(guard.moves().value()).to.equal(0);

    // A second guards the other city.
    const second = context.make(Inquisitor, home, 3, 3);

    play(game, second, context.strategy(UseInquisitor), 6);

    expect(at(second)).to.equal(at(home));
  });

  it('should leave one of another’s religion alone, and stay put where its way is blocked', async (): Promise<void> => {
    const context = await setUp(),
      { city, foreign, game, make, moves, player, press, state } = context,
      strategy = context.strategy(UseInquisitor),
      inquisitor = make(Inquisitor, city, 2, 2),
      action = new ActiveUnit(player, inquisitor),
      converted = context.addCity(7, 3, player);

    press(converted, foreign, 40);
    moves.valid = false;
    game.turn.increment();

    expect(strategy.attempt(action)).to.equal(true);
    expect(at(inquisitor)).to.equal(at(city));
    expect(inquisitor.moves().value()).to.equal(0);

    state.unitReligions().carry(inquisitor, foreign);

    expect(strategy.handles(action)).to.equal(false);
  });

  it('should send a Great Prophet to extinguish a holy city they’ve taken', async (): Promise<void> => {
    const context = await setUp(),
      { city, foreign, game, make, player, state, theirs } = context,
      prophet = make(GreatProphet, city, 2, 2),
      strategy = context.strategy(ExtinguishHolyCity),
      action = new ActiveUnit(player, prophet);

    expect(strategy.handles(action)).to.equal(false);

    theirs.capture(player);
    play(game, prophet, strategy, 8);

    expect(prophet.destroyed()).to.equal(true);
    expect(state.holyCityOf(foreign)).to.equal(null);
  });

  // Two lands, a sea between them.
  const TWO_LANDS = new Array(12).fill('#.....#....#');

  it('should keep to the city it set off for, though another is nearer by a way that isn’t', async (): Promise<void> => {
    // `a` is reached from the far end of the upper wall, `b` from the far end of the lower: each step towards one
    //  brings it nearer the other.
    const context = await setUp([
        '..........',
        '..........',
        '..........',
        '####a......#',
        '##########.#',
        '#....u.....#',
        '#.##########',
        '#......b####',
      ]),
      { addCity, city, foreign, game, make, player, press, state } = context,
      inquisitor = make(Inquisitor, city, 5, 5);

    [addCity(4, 3, player), addCity(7, 7, player)].forEach((city) =>
      press(city, foreign, 40)
    );
    play(game, inquisitor, context.strategy(UseInquisitor), 10);

    expect(inquisitor.destroyed()).to.equal(true);
    expect(
      state.cities(player).filter((city) => state.heretical(city, context.own))
        .length
    ).to.equal(1);
  });

  it('should give up for a few turns on a city it can’t reach, and stand guard instead', async (): Promise<void> => {
    const context = await setUp(),
      { addCity, city, foreign, game, make, player, press, state } = context,
      unreachable = addCity(7, 3, player),
      inquisitor = make(Inquisitor, city, 4, 2),
      find = LandPathFinder.prototype.generate;

    press(unreachable, foreign, 40);
    LandPathFinder.prototype.generate = function (this: LandPathFinder) {
      const path = find.call(this);

      return this.end() === unreachable.tile() ? (null as never) : path;
    };
    LandPathFinder.searches = 0;

    try {
      play(game, inquisitor, context.strategy(UseInquisitor), 4);
    } finally {
      LandPathFinder.prototype.generate = find;
    }

    expect(at(inquisitor)).to.equal(at(city));
    // Three for the one it can't reach, less often each time, and one for its post.
    expect(LandPathFinder.searches).to.equal(4);

    // And goes once it can.
    play(game, inquisitor, context.strategy(UseInquisitor), 8);

    expect(inquisitor.destroyed()).to.equal(true);
    expect(state.followersOf(unreachable, foreign)).to.equal(0);
  });

  it('should buy one for a city on each land, whatever guards another, and none for a land with nowhere to buy one', async (): Promise<void> => {
    const context = await setUp(TWO_LANDS),
      { addCity, city, enhance, foreign, game, make, own, player } = context,
      { press, state } = context,
      strategy = context.strategy(BuyInquisitor),
      action = new BeforeTurn(player, null as never),
      heretical = addCity(9, 5, player);

    enhance(own);
    press(heretical, foreign, 40);
    game.extension(lastingPressures).add(heretical, foreign, 1);
    make(Inquisitor, city, 2, 2);
    state.store(player).add(INQUISITOR_FAITH_COST * 5);

    // The guard serves the holy city, and nothing on the other land follows theirs.
    expect(strategy.handles(action)).to.equal(false);

    const home = addCity(8, 2, player);

    press(home, own, 40);

    expect(strategy.attempt(action)).to.equal(true);
    expect(state.inquisitors()[1].tile()).to.equal(home.tile());
    expect(strategy.handles(action)).to.equal(false);
  });

  it('should have no more than so many at once with somewhere to go, nor count another’s religion’s', async (): Promise<void> => {
    const context = await setUp(),
      { addCity, city, enhance, foreign, make, own, player, press, state } =
        context,
      strategy = context.strategy(BuyInquisitor),
      action = new BeforeTurn(player, null as never);

    enhance(own);
    [2, 5, 8].forEach((y) => press(addCity(6, y, player), foreign, 40));
    state.store(player).add(INQUISITOR_FAITH_COST * 5);
    state.unitReligions().carry(make(Inquisitor, city, 2, 2), foreign);

    let bought = 0;

    while (bought < 5 && strategy.attempt(action)) {
      bought++;
    }

    expect(bought).to.equal(INQUISITORS_AT_ONCE);
  });

  it('should spend none on a holy city they’ve taken, but save for the Great Prophet that ends it', async (): Promise<void> => {
    const context = await setUp(),
      { city, enhance, foreign, game, make, own, player, state, theirs } =
        context,
      strategy = context.strategy(BuyInquisitor);

    enhance(own);
    theirs.capture(player);
    state.store(player).add(INQUISITOR_FAITH_COST);

    expect(state.heretical(theirs, own)).to.equal(true);
    expect(strategy.handles(new BeforeTurn(player, null as never))).to.equal(
      false
    );

    const inquisitor = make(Inquisitor, city, 8, 8);

    play(game, inquisitor, context.strategy(UseInquisitor), 12);

    expect(at(inquisitor)).to.equal(at(city));

    // Nor on the cities near it, which it presses, however much they have: the prophet is born, and ends it.
    const near = context.addCity(7, 7, player);

    context.press(near, foreign, 40);
    // With none already there to go.
    inquisitor.destroy();
    expect(state.worthCleansing(near, own)).to.equal(true);

    for (
      let turns = 0;
      turns < 20 && state.holyCityOf(foreign) !== null;
      turns++
    ) {
      state.store(player).add(20);
      context.turn(player);
      expect(strategy.handles(new BeforeTurn(player, null as never))).to.equal(
        false
      );
      game.units
        .getByPlayer(player)
        .filter((unit) => unit instanceof GreatProphet)
        .forEach((prophet) =>
          play(game, prophet, context.strategy(ExtinguishHolyCity), 8)
        );
    }

    expect(state.holyCityOf(foreign) === null).to.equal(true);
    // And now they buy.
    context.press(near, foreign, 200);
    state.store(player).add(INQUISITOR_FAITH_COST);
    expect(strategy.handles(new BeforeTurn(player, null as never))).to.equal(
      true
    );

    // Once it's ended, it's a city as any other.
    context.press(theirs, foreign, 200);

    expect(state.worthCleansing(theirs, own)).to.equal(true);
  });

  it('should spend it on no Missionary either, though the holy city is one more to win over', async (): Promise<void> => {
    const context = await setUp(),
      { enhance, foreign, game, own, player, state, theirs } = context,
      // As a computer player's turn begins: every strategy, not one alone.
      begin = (): Promise<boolean> =>
        game.strategies.attemptAll(new BeforeTurn(player, null as never)),
      missionaries = (): number =>
        game.units
          .getByPlayer(player)
          .filter(
            (unit) =>
              unit instanceof Missionary && !(unit instanceof GreatProphet)
          ).length;

    enhance(own);
    state.store(player).add(MISSIONARY_FAITH_COST);
    await begin();
    expect(missionaries()).to.equal(1);

    theirs.capture(player);

    let turns = 0;

    // 10 faith a turn: the 60 a Missionary costs well before the 200 the prophet does.
    for (; turns < 60 && state.holyCityOf(foreign) !== null; turns++) {
      state.store(player).add(10);
      context.turn(player);
      await begin();
      game.units
        .getByPlayer(player)
        .filter((unit) => unit instanceof GreatProphet)
        .forEach((prophet) =>
          play(game, prophet, context.strategy(ExtinguishHolyCity), 8)
        );
    }

    expect(missionaries()).to.equal(1);
    expect(state.holyCityOf(foreign) === null).to.equal(true);
    expect(turns).to.be.lessThan(30);
  });

  it('should not save for ever, as where a Great Prophet that can’t get there keeps the next from being born', async (): Promise<void> => {
    const context = await setUp(),
      { city, enhance, foreign, game, make, own, player, state, theirs } =
        context,
      bought = (): number =>
        game.units
          .getByPlayer(player)
          .filter(
            (unit) =>
              unit instanceof Missionary && !(unit instanceof GreatProphet)
          ).length;

    enhance(own);
    make(GreatProphet, city, 2, 2);
    theirs.capture(player);

    for (let turns = 0; turns < TURNS_SAVED_FOR_PROPHET; turns++) {
      state.store(player).add(10);
      context.turn(player);
      await game.strategies.attemptAll(new BeforeTurn(player, null as never));
      expect(bought()).to.equal(0);
      game.turn.increment();
    }

    await game.strategies.attemptAll(new BeforeTurn(player, null as never));

    expect(bought()).to.equal(1);
    expect(state.holyCityOf(foreign)).to.not.equal(null);
  });

  it('should buy one all the same where the holy city they’ve taken is over the sea from their own', async (): Promise<void> => {
    const context = await setUp(TWO_LANDS),
      { addCity, enhance, foreign, own, player, press, state } = context,
      converted = addCity(4, 6, player);

    enhance(own);
    context.theirs.capture(player);
    press(converted, foreign, 40);
    state.store(player).add(INQUISITOR_FAITH_COST);

    expect(
      context
        .strategy(BuyInquisitor)
        .handles(new BeforeTurn(player, null as never))
    ).to.equal(true);
  });

  it('should have a Great Prophet wait while its way to a holy city is blocked, but not for ever', async (): Promise<void> => {
    const context = await setUp(),
      { city, foreign, game, make, moves, player, state, theirs } = context,
      strategy = context.strategy(ExtinguishHolyCity),
      prophet = make(GreatProphet, city, 5, 5),
      other = make(GreatProphet, city, 5, 5),
      kept = (unit: Unit): boolean => {
        const action = new ActiveUnit(player, unit);

        game.turn.increment();
        unit.moves().set(2);

        return strategy.handles(action) && strategy.attempt(action);
      };

    theirs.capture(player);
    moves.valid = false;

    expect([1, 2, 3].map(() => kept(prophet))).to.eql([true, true, true]);
    expect(prophet.moves().value()).to.equal(0);
    expect(at(prophet)).to.equal('5,5');

    // Seven turns, tried on the first, second, fourth and eighth.
    expect(new Array(9).fill(0).filter(() => kept(other)).length).to.equal(7);

    moves.valid = true;
    play(game, prophet, strategy, 8);

    expect(state.holyCityOf(foreign) === null).to.equal(true);
  });

  it('should have a guard set out less and less for a city it can’t get to', async (): Promise<void> => {
    const context = await setUp(),
      { addCity, city, foreign, game, make, player, press } = context,
      strategy = context.strategy(UseInquisitor),
      inquisitor = make(Inquisitor, city, 2, 2);

    press(addCity(7, 2, player), foreign, 40);
    context.moves.asFarAs = 4;

    let away = 0;

    for (let turns = 0; turns < 60; turns++) {
      play(game, inquisitor, strategy, 1);
      away += at(inquisitor) === at(city) ? 0 : 1;
    }

    expect(away).to.be.lessThan(20);
  });

  it('should do each of these before a Missionary’s strategy has the unit or the faith', async (): Promise<void> => {
    const context = await setUp(),
      { city, make, player } = context,
      action = new ActiveUnit(player, make(GreatProphet, city, 7, 7)),
      priorityOf = (Type: new (...args: any[]) => Strategy): number =>
        context.strategy(Type).priority(action).value();

    [BuyInquisitor, UseInquisitor, ExtinguishHolyCity].forEach((Type) =>
      expect(priorityOf(Type)).to.be.lessThan(priorityOf(UseMissionary))
    );
    expect(priorityOf(BuyInquisitor)).to.be.lessThan(priorityOf(BuyMissionary));
  });

  it('should have a unit that can’t fight, and says its religion', async (): Promise<void> => {
    const { city, game, make } = await setUp(),
      inquisitor = make(Inquisitor, city, 2, 2);

    expect(inquisitor.hasTrait(NonCombatant)).to.equal(true);
    expect(
      getAdditionalData(game)
        .filter(
          (entry) => entry.type() === Inquisitor && entry.key() === 'religion'
        )
        .map((entry) => entry.data(inquisitor as never))
    ).to.eql(['OwnReligion']);
  });
});
