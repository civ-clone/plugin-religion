import {
  BurningZealBelief,
  FirstMissionBelief,
  HumbleOrdersBelief,
  RetoldTalesBelief,
} from '@civ-clone/base-religion-beliefs/Beliefs';
import FoundedReligion, {
  foundedReligions,
} from '@civ-clone/core-religion/FoundedReligion';
import {
  MISSIONARY_FAITH_COST,
  MISSIONARY_PRESSURE,
  MISSIONARY_SPREADS,
  RETOLD_TALES_SPREADS,
} from '../numbers';
import ReligionState, { stateOf } from '../lib/state';
import UnitReligion, { unitReligions } from '../UnitReligion';
import ActiveUnit from '@civ-clone/base-player-action-active-unit/ActiveUnit';
import { Action as UnitActionRule } from '@civ-clone/core-unit/Rules/Action';
import BuildMissionary from '../Strategies/BuildMissionary';
import BuyMissionary from '../Strategies/BuyMissionary';
import BuyWithFaith from '@civ-clone/core-religion/BuyWithFaith';
import BeforeTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn';
import City from '@civ-clone/core-city/City';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import CityGrowth from '@civ-clone/core-city-growth/CityGrowth';
import Founded from '@civ-clone/core-religion/Rules/Founded';
import Game from '@civ-clone/core-game/Game';
import GreatProphet from '../GreatProphet';
import HeldBelief from '@civ-clone/core-religion/HeldBelief';
import LandMass from '@civ-clone/core-world/LandMass';
import Missionary from '../Missionary';
import Path from '@civ-clone/core-world-path/Path';
import PathFinder from '@civ-clone/core-world-path/PathFinder';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Religion from '@civ-clone/core-religion/Religion';
import SpreadReligion from '@civ-clone/core-religion/SpreadReligion';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import UnitCreated from '@civ-clone/core-unit/Rules/Created';
import UnitDestroyed from '@civ-clone/core-unit/Rules/Destroyed';
import Effect from '@civ-clone/core-rule/Effect';
import EnhanceReligion from '@civ-clone/core-religion/EnhanceReligion';
import UseMissionary from '../Strategies/UseMissionary';
import { expect } from 'chai';
import { gameForLoad } from '@civ-clone/core-save-game/gameForLoad';
import { getAdditionalData } from '../registerAdditionalData';
import { hydrate } from '@civ-clone/core-save-game/hydrate';
import register from '../registerRules';
import { registerClasses } from '@civ-clone/core-save-game/registerClasses';
import { save } from '@civ-clone/core-save-game/save';

class OwnReligion extends Religion {}
class TheirReligion extends Religion {}

let ids = 0;

// Squares that are all beside each other, on one land.
const tilesOf = (game: Game, count: number): Tile[] => {
  const tiles: Tile[] = [];

  for (let made = 0; made < count; made++) {
    const id = ++ids;

    tiles.push(
      Object.assign(Object.create(Tile.prototype), {
        distanceFrom: (): number => 1,
        getNeighbours: (): Tile[] =>
          tiles.filter((tile) => tile !== tiles[made]),
        id: (): string => `Tile-${id}`,
        isLand: (): boolean => true,
        isNeighbourOf: (other: Tile): boolean =>
          other !== tiles[made] && tiles.includes(other),
        isWater: (): boolean => false,
      }) as Tile
    );
  }

  game.landMasses.register(new LandMass(tiles));

  return tiles;
};

// Two players, each with a city that follows the religion they founded, and a third, who founded nothing.
const setUp = () => {
  const game = new Game();

  register(game);
  game.rules.register(
    new UnitCreated(
      new Effect((unit: Unit): void => game.units.register(unit))
    ),
    new UnitDestroyed(new Effect((unit: Unit): void => unit.setDestroyed()))
  );

  const state = stateOf(game) as ReligionState,
    [here, ...tiles] = tilesOf(game, 6),
    [player, other, stranger] = [0, 1, 2].map(() => new Player(game.rules)),
    addCity = (owner: Player): City => {
      const tile = tiles.shift()!,
        id = ++ids,
        city = Object.assign(Object.create(City.prototype), {
          destroyed: (): boolean => false,
          id: (): string => `City-${id}`,
          player: (): Player => owner,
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
      follow(holy, religion);

      return religion;
    },
    follow = (city: City, religion: FoundedReligion): void => {
      state.pressures().forget(city);
      state.pressures().add(city, religion, 1000000);
      state.refresh(city);
    },
    holds = (religion: FoundedReligion, belief: any): void =>
      state
        .heldBeliefs()
        .register(new HeldBelief(religion, belief, state.heldBeliefs())),
    missionaryFrom = (
      city: City,
      Type: typeof Missionary = Missionary,
      owner: Player = city.player()
    ): Unit => {
      const unit = new Type(city, owner, here, game.rules);

      unit.moves().set(1);

      return unit;
    },
    city = addCity(player),
    theirs = addCity(other),
    own = found(player, OwnReligion, city),
    foreign = found(other, TheirReligion, theirs);

  return {
    addCity,
    city,
    follow,
    foreign,
    game,
    here,
    holds,
    missionaryFrom,
    other,
    own,
    player,
    state,
    stranger,
    theirs,
  };
};

const spreads = (game: Game, unit: Unit, city: City): SpreadReligion | null =>
  (game.rules
    .process(UnitActionRule, unit, city.tile(), unit.tile())
    .find((action: unknown) => action instanceof SpreadReligion) as
    | SpreadReligion
    | undefined) ?? null;

describe('the religion a unit carries', (): void => {
  it('should be what its city followed when it was made, whoever founded it or holds the unit since', (): void => {
    const context = setUp(),
      { addCity, city, follow, foreign, game, missionaryFrom } = context,
      { other, own, player, state, stranger } = context,
      converted = addCity(player),
      free = addCity(stranger);

    follow(converted, foreign);
    follow(free, own);

    const ofOwn = missionaryFrom(city),
      ofForeign = missionaryFrom(converted),
      ofStranger = missionaryFrom(free);

    expect(
      [ofOwn, ofForeign, ofStranger].map((unit) => state.religionOfUnit(unit))
    ).to.eql([own, foreign, own]);

    // Neither its city's later conversion nor a new owner changes it.
    follow(city, foreign);
    ofOwn.transfer(other);

    expect(state.religionOfUnit(ofOwn)).to.equal(own);
    expect(spreads(game, ofOwn, addCity(stranger))?.religion()).to.equal(own);
  });

  it('should be its player’s own for a Great Prophet, or a Missionary made where nothing was followed, or none', (): void => {
    const context = setUp(),
      { addCity, city, follow, foreign, game, missionaryFrom } = context,
      { own, player, state, stranger } = context,
      bare = addCity(player),
      nowhere = addCity(stranger);

    follow(city, foreign);

    expect(state.religionOfUnit(missionaryFrom(city, GreatProphet))).to.equal(
      own
    );
    expect(state.religionOfUnit(missionaryFrom(bare))).to.equal(own);

    const lost = missionaryFrom(nowhere);

    expect(state.religionOfUnit(lost)).to.equal(null);
    expect(spreads(game, lost, city)).to.equal(null);
  });

  it('should be the one founded, for First Mission’s', (): void => {
    const { foreign, game, holds, own, state } = setUp();

    // Whatever else its holy city follows by then.
    state.pressures().add(own.holyCity(), foreign, 100000000);
    holds(own, FirstMissionBelief);
    game.rules.process(Founded, own);

    const [missionary] = game.units.entries();

    expect(missionary).to.be.instanceOf(Missionary);
    expect(state.religionOfUnit(missionary)).to.equal(own);
  });

  it('should have the religion’s beliefs work for its Missionaries, whoever has them', (): void => {
    const context = setUp(),
      { addCity, city, follow, foreign, holds, missionaryFrom } = context,
      { own, state, stranger } = context,
      free = addCity(stranger);

    follow(free, own);
    holds(own, BurningZealBelief);
    holds(own, HumbleOrdersBelief);
    holds(own, RetoldTalesBelief);

    const theirsOfOwn = missionaryFrom(free) as Missionary;

    expect(state.pressureOf(theirsOfOwn)).to.be.greaterThan(
      MISSIONARY_PRESSURE
    );
    expect(state.spreadsOf(theirsOfOwn)).to.equal(
      MISSIONARY_SPREADS + RETOLD_TALES_SPREADS
    );
    state.store(stranger).add(42);
    expect(state.purchase(free)?.cost()).to.equal(42);

    // And not for one of another religion the founder has.
    follow(city, foreign);

    const foundersOfForeign = missionaryFrom(city) as Missionary;

    expect(state.pressureOf(foundersOfForeign)).to.equal(MISSIONARY_PRESSURE);
    expect(state.spreadsOf(foundersOfForeign)).to.equal(MISSIONARY_SPREADS);
    state.store(city.player()).add(MISSIONARY_FAITH_COST - 1);
    expect(state.purchase(city)).to.equal(null);
    state.store(city.player()).add(1);
    expect(state.purchase(city)?.cost()).to.equal(MISSIONARY_FAITH_COST);
  });

  it('should be named in what a client is sent of the unit and its order', (): void => {
    const { addCity, city, game, missionaryFrom, own, stranger } = setUp(),
      data = getAdditionalData(game),
      of = (Type: unknown, value: unknown): unknown =>
        data
          .find((entry) => entry.type() === Type && entry.key() === 'religion')!
          .data(value as never),
      missionary = missionaryFrom(city);

    expect(of(Missionary, missionary)).to.equal('OwnReligion');
    expect(
      of(SpreadReligion, spreads(game, missionary, addCity(stranger)))
    ).to.equal('OwnReligion');
    expect(of(EnhanceReligion, { religion: () => own })).to.equal(
      'OwnReligion'
    );
    expect(of(Missionary, missionaryFrom(addCity(stranger)))).to.equal(null);
  });

  it('should be saved, and forgotten once the unit is gone', (): void => {
    const { city, game, missionaryFrom, own } = setUp(),
      missionary = missionaryFrom(city);

    expect(game.classes.get('UnitReligion')).to.equal(UnitReligion);
    expect(game.extension(unitReligions).of(missionary)).to.equal(own);

    missionary.destroy();

    expect(game.extension(unitReligions).entries()).to.eql([]);

    const saved = new Game();

    saved.engine.registerPlugins({ '@civ-clone/religion': 'test' });
    registerClasses(saved);
    saved.classes.register(
      OwnReligion,
      UnitReligion,
      Missionary,
      FoundedReligion
    );

    const player = new Player(saved.rules),
      unit = new Missionary(null, player, null as never, saved.rules),
      religion = new FoundedReligion(
        OwnReligion,
        player,
        null as never,
        1,
        saved.extension(foundedReligions)
      );

    saved.extension(unitReligions).carry(unit, religion);

    const loaded = gameForLoad(saved);

    hydrate(save(saved, { createdAt: 0, name: 'test' }), loaded);

    const [carried] = loaded.extension(unitReligions).entries();

    expect(carried.religion().religion()).to.equal(OwnReligion);
    expect(carried.registry()).to.equal(loaded.extension(unitReligions));
    expect(loaded.extension(unitReligions).of(carried.unit())).to.equal(
      carried.religion()
    );
  });
});

describe('a Missionary of no recorded religion', (): void => {
  it('should keep its player’s own when it changes hands', (): void => {
    const { addCity, missionaryFrom, other, own, player, state } = setUp(),
      missionary = missionaryFrom(addCity(player));

    expect(state.unitReligions().of(missionary)).to.equal(null);
    missionary.transfer(other);
    expect(state.religionOfUnit(missionary)).to.equal(own);
  });
});

describe('who can have a Missionary', (): void => {
  it('should carry what its city followed, though the city outgrew following it as it was made', (): void => {
    const { addCity, foreign, game, missionaryFrom, player, state } = setUp(),
      city = addCity(player);

    state.pressures().add(city, foreign, 3000);
    game.cityGrowth.getByCity(city).size = () => 2;
    state.refresh(city);
    expect(state.majority(city)).to.equal(foreign);

    // Grown, its record isn't up to date until its turn's end.
    game.cityGrowth.getByCity(city).size = () => 5;
    expect(state.majority(city)).to.equal(null);
    expect(state.religionOfUnit(missionaryFrom(city))).to.equal(foreign);

    state.refresh(city);
    expect(state.unitReligions().of(missionaryFrom(city))).to.equal(null);
  });

  it('should be priced again where its city converts while building it', (): void => {
    const { addCity, follow, foreign, game, holds, own, stranger } = setUp(),
      free = addCity(stranger),
      cityBuild = new CityBuild(free, game.availableCityBuildItems, game.rules),
      cost = (): number => cityBuild.building()!.cost().value();

    game.cityBuilds.register(cityBuild);
    holds(own, HumbleOrdersBelief);
    follow(free, own);
    cityBuild.build(Missionary);

    const less = cost();

    follow(free, foreign);

    expect(cityBuild.building()?.item()).to.equal(Missionary);
    expect(cost()).to.be.greaterThan(less);
  });

  it('should be anyone with a city that follows a religion, bought with faith, and no city that follows none', (): void => {
    const { addCity, follow, own, state, stranger } = setUp(),
      free = addCity(stranger),
      bought = (): unknown[] =>
        stranger
          .actions()
          .filter((action) => action instanceof BuyWithFaith)
          .map((action) => (action as BuyWithFaith).item());

    state.store(stranger).add(MISSIONARY_FAITH_COST);

    expect(bought()).to.eql([]);

    follow(free, own);

    expect(bought()).to.eql([Missionary]);

    const missionary = state.buy(
      stranger,
      state.purchase(free)!
    ) as unknown as Unit;

    expect(state.religionOfUnit(missionary)).to.equal(own);
  });

  it('should be built in a city that follows one, and dropped by a city that comes to follow none', (): void => {
    const { addCity, follow, game, own, state, stranger } = setUp(),
      free = addCity(stranger),
      cityBuild = new CityBuild(free, game.availableCityBuildItems, game.rules),
      offered = (): boolean =>
        cityBuild.available().some((item) => item.item() === Missionary);

    game.cityBuilds.register(cityBuild);

    expect(offered()).to.equal(false);

    follow(free, own);

    expect(offered()).to.equal(true);

    cityBuild.build(Missionary);
    state.pressures().forget(free);
    state.refresh(free);

    expect(offered()).to.equal(false);
    expect(cityBuild.building()).to.equal(null);
  });
});

describe('a computer player’s Missionary of another’s religion', (): void => {
  it('should spread it, but never to a city following their own', (): void => {
    const context = setUp(),
      { addCity, city, follow, foreign, game, missionaryFrom } = context,
      { player, state, stranger } = context,
      converted = addCity(player),
      strategy = game.strategies
        .entries()
        .find((strategy) => strategy instanceof UseMissionary) as UseMissionary;

    follow(converted, foreign);

    const missionary = missionaryFrom(converted),
      action = new ActiveUnit(player, missionary);

    // It could: the city beside it doesn't follow it.
    expect(spreads(game, missionary, city)).not.to.equal(null);
    expect(strategy.handles(action)).to.equal(false);

    const free = addCity(stranger);

    game.turn.increment();

    expect(strategy.handles(action)).to.equal(true);
    expect(strategy.attempt(action)).to.equal(true);
    expect(
      state
        .pressures()
        .forCity(free)
        .map((pressure) => pressure.religion())
    ).to.eql([foreign]);
  });

  it('should take none of the places of their own', (): void => {
    const context = setUp(),
      { addCity, city, foreign, follow, game, missionaryFrom } = context,
      { player, state, stranger } = context,
      converted = addCity(player),
      buys = game.strategies
        .entries()
        .find((strategy) => strategy instanceof BuyMissionary)!,
      action = new BeforeTurn(player, null as never);

    addCity(stranger);
    follow(converted, foreign);
    [city, converted].forEach((each) =>
      game.cityBuilds.register(
        new CityBuild(each, game.availableCityBuildItems, game.rules)
      )
    );
    state.store(player).add(MISSIONARY_FAITH_COST);
    [converted, converted].forEach((from) => missionaryFrom(from));

    expect(buys.handles(action)).to.equal(true);

    [city, city].forEach((from) => missionaryFrom(from));

    expect(buys.handles(action)).to.equal(false);
  });

  it('should pass over a nearer city following their own for one farther that follows neither', (): void => {
    const context = setUp(),
      { addCity, city, follow, foreign, game, missionaryFrom } = context,
      { player, stranger } = context,
      converted = addCity(player),
      strategy = game.strategies
        .entries()
        .find((strategy) => strategy instanceof UseMissionary) as UseMissionary,
      far = addCity(stranger),
      unit = missionaryFrom(converted),
      here = unit.tile(),
      sought: Tile[] = [];

    follow(converted, foreign);
    game.extension(unitReligions).carry(unit, foreign);

    // Neither city's beside it, and its own player's is the nearer.
    [city, converted, far].forEach((each, index) =>
      Object.assign(each.tile(), {
        distanceFrom: (): number => index + 2,
        isNeighbourOf: (): boolean => false,
      })
    );
    here.isNeighbourOf = () => false;

    class SeekingPathFinder extends PathFinder {
      generate(): Path {
        sought.push(this.end());

        return new Path(this.start(), this.end());
      }
    }

    game.pathFinders.register(SeekingPathFinder);
    game.turn.increment();
    strategy.handles(new ActiveUnit(player, unit));

    expect(sought).to.eql([far.tile()]);
  });

  it('should not be bought or built, though their own is', (): void => {
    const { addCity, city, follow, foreign, game, player, state, stranger } =
        setUp(),
      buys = game.strategies
        .entries()
        .find((strategy) => strategy instanceof BuyMissionary)!,
      action = new BeforeTurn(player, null as never);

    // Somewhere for one to go.
    addCity(stranger);
    game.cityBuilds.register(
      new CityBuild(city, game.availableCityBuildItems, game.rules)
    );
    state.store(player).add(MISSIONARY_FAITH_COST);

    // A city with a unit in it builds one.
    const builds = game.strategies
        .entries()
        .find((strategy) => strategy instanceof BuildMissionary)!,
      build = new PlayerAction(player, game.cityBuilds.getByCity(city));

    game.units.getByTile = () => [{} as Unit];

    expect(buys.handles(action)).to.equal(true);
    expect(builds.handles(build)).to.equal(true);

    follow(city, foreign);

    expect(state.purchase(city)).not.to.equal(null);
    expect(buys.handles(action)).to.equal(false);
    expect(builds.handles(build)).to.equal(false);
    expect(
      game.strategies
        .entries()
        .some((other) => other instanceof BuildMissionary)
    ).to.equal(true);
  });
});
