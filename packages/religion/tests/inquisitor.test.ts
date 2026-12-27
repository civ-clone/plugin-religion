import {
  Action as UnitActionRule,
  hasMovesLeft,
} from '@civ-clone/core-unit/Rules/Action';
import FoundedReligion, {
  foundedReligions,
} from '@civ-clone/core-religion/FoundedReligion';
import {
  FOUNDING_PRESSURE,
  GREAT_PROPHET_FAITH,
  INQUISITOR_FAITH_COST,
  PRESSURE_PER_CITIZEN,
} from '../numbers';
import {
  HumbleOrdersBelief,
  PilgrimRoadsBelief,
} from '@civ-clone/base-religion-beliefs/Beliefs';
import ReligionState, { stateOf } from '../lib/state';
import ActiveUnit from '@civ-clone/base-player-action-active-unit/ActiveUnit';
import BeforeTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn';
import BuyInquisitor from '../Strategies/BuyInquisitor';
import City from '@civ-clone/core-city/City';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import CityGrowth from '@civ-clone/core-city-growth/CityGrowth';
import CityYield from '@civ-clone/core-city/Rules/Yield';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Enhancement from '@civ-clone/core-religion/Enhancement';
import ExtinguishHolyCity from '../Strategies/ExtinguishHolyCity';
import ExtinguishReligion from '../ExtinguishReligion';
import ExtinguishedHolyCity, {
  extinguishedHolyCities,
} from '../ExtinguishedHolyCity';
import Game from '@civ-clone/core-game/Game';
import Generator from '@civ-clone/core-world-generator/Generator';
import GreatProphet from '../GreatProphet';
import HeldBelief from '@civ-clone/core-religion/HeldBelief';
import Inquisitor from '../Inquisitor';
import { Land } from '@civ-clone/core-terrain/Types';
import Missionary from '../Missionary';
import Move from '@civ-clone/base-unit-action-move/Move';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import Path from '@civ-clone/core-world-path/Path';
import PathFinder from '@civ-clone/core-world-path/PathFinder';
import Player from '@civ-clone/core-player/Player';
import Religion from '@civ-clone/core-religion/Religion';
import RemoveHeresy from '../RemoveHeresy';
import SpreadReligion from '@civ-clone/core-religion/SpreadReligion';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Unit from '@civ-clone/core-unit/Unit';
import UnitCreated from '@civ-clone/core-unit/Rules/Created';
import UnitDestroyed from '@civ-clone/core-unit/Rules/Destroyed';
import UseInquisitor from '../Strategies/UseInquisitor';
import ValidateMove from '@civ-clone/core-unit/Rules/ValidateMove';
import World from '@civ-clone/core-world/World';
import { cityReligion, getAdditionalData } from '../registerAdditionalData';
import { expect } from 'chai';
import { gameForLoad } from '@civ-clone/core-save-game/gameForLoad';
import { hydrate } from '@civ-clone/core-save-game/hydrate';
import { lastingPressures } from '../LastingPressure';
import register from '../registerRules';
import { registerClasses } from '@civ-clone/core-save-game/registerClasses';
import { save } from '@civ-clone/core-save-game/save';

class OwnReligion extends Religion {}
class TheirReligion extends Religion {}
class ThirdReligion extends Religion {}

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

// Two players, each the founder of a religion whose holy city is theirs, on one land.
const setUp = async () => {
  const game = new Game(),
    moves = { valid: true };

  register(game);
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
      new Effect(
        (unit: Unit, to: Tile, from: Tile): Move =>
          new Move(from, to, unit, game.rules)
      )
    ),
    new ValidateMove(new Effect((): boolean => moves.valid)),
    new Moved(
      new Effect((unit: Unit): void =>
        unit.moves().set(unit.moves().value() - 1)
      )
    )
  );
  game.pathFinders.register(StraightPathFinder);

  const world = await new World(
      new PlainsGenerator(12, 12),
      game.rules,
      game.landMasses
    ).build(),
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
      expect(bought.tile()).to.equal(converted.tile());
      expect(state.religionOfUnit(bought)).to.equal(own);
      expect(state.store(stranger).value()).to.equal(0);
    });

    it('should cost 100, or 30% less of a religion holding Humble Orders, and be offered at exactly that', async (): Promise<void> => {
      const { city, enhance, own, player, state } = await setUp(),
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
          .map((pressure) => pressure.religion())
      ).to.eql([own]);
      expect(
        lasting
          .entries()
          .filter((entry) => entry.city() === city)
          .map((entry) => [entry.religion(), entry.value()])
      ).to.eql([[own, 5]]);
      expect(religionState.majority(city)).to.equal(own);
      expect(religionState.unitReligions().entries()).to.eql([]);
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
      expect(state.holyTo(theirs)).to.eql([foreign]);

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
    expect(state.holyTo(theirs)).to.eql([]);
    expect(cityReligion(theirs, game).holyCityOf).to.equal(null);
    // It carries on elsewhere, and its founder's still.
    expect(state.majority(elsewhere)).to.equal(foreign);
    expect(state.religionOf(other)).to.equal(foreign);

    // What they follow now lasts, and nothing of the old is left there but what the cities near press.
    for (let turns = 0; turns < 30; turns++) {
      turn(player);
    }

    expect(state.majority(theirs)).to.equal(own);

    // Taken back, it's still holy to nobody.
    theirs.capture(other);

    expect(state.holyTo(theirs)).to.eql([]);

    // Their next prophet is born elsewhere.
    state.store(other).add(GREAT_PROPHET_FAITH + FOUNDING_PRESSURE);
    turn(other);

    const born = game.units
      .getByPlayer(other)
      .find((unit) => unit instanceof GreatProphet)!;

    expect(born).to.be.instanceOf(GreatProphet);
    expect(state.canEnhance(born)).to.equal(false);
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

    expect(inquisitor.tile()).to.equal(context.city.tile());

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

    expect(guard.tile()).to.equal(city.tile());

    play(game, guard, context.strategy(UseInquisitor), 3);

    expect(guard.tile()).to.equal(city.tile());
    expect(guard.moves().value()).to.equal(0);

    // A second guards the other city.
    const second = context.make(Inquisitor, home, 3, 3);

    play(game, second, context.strategy(UseInquisitor), 6);

    expect(second.tile()).to.equal(home.tile());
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
    expect(inquisitor.tile()).to.equal(city.tile());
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
});
