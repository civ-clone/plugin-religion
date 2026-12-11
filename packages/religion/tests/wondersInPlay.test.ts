import { BOROBUDUR_MISSIONARIES, HAGIA_SOPHIA_PROPHETS } from '../numbers';
import { Borobudur, HagiaSophia } from '../Wonders';
import { builtOnceRule } from '@civ-clone/base-wonder/lib/buildRules';
import City from '@civ-clone/core-city/City';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import Created from '@civ-clone/core-unit/Rules/Created';
import Effect from '@civ-clone/core-rule/Effect';
import FoundedReligion, {
  foundedReligions,
} from '@civ-clone/core-religion/FoundedReligion';
import Game from '@civ-clone/core-game/Game';
import Generator from '@civ-clone/core-world-generator/Generator';
import GreatProphet from '../GreatProphet';
import Missionary from '../Missionary';
import Monotheism from '@civ-clone/base-science-advance-monotheism/Monotheism';
import Player from '@civ-clone/core-player/Player';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import Religion from '@civ-clone/core-religion/Religion';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Unit from '@civ-clone/core-unit/Unit';
import World from '@civ-clone/core-world/World';
import Wonder from '@civ-clone/core-wonder/Wonder';
import Yield from '@civ-clone/core-yield/Yield';
import { expect } from 'chai';
import register from '../registerRules';
import { wonderBuiltRules } from '@civ-clone/base-wonder/lib/lifecycleRules';

class Plains extends Terrain {}

class OtherReligion extends Religion {}

class TestReligion extends Religion {}

// A world of plains, for real cities to stand on and real units to be made on.
class PlainsGenerator extends Generator {
  async generate(): Promise<Terrain[]> {
    return new Array(this.height() * this.width())
      .fill(0)
      .map((): Terrain => new Plains());
  }
}

/**
 * A real game with the Wonder rules every set has: Civilization II's, as `civ2-wonder` registers them from
 *  `base-wonder` (a Wonder is built once in the world; a completed one is registered in `game.wonders`), registered
 *  before the add-on, as a set is. Civilization's (`civ1-wonder`) are the same rules, written out in that package;
 *  neither set's package can be installed here, as each depends on others from git. Two cities of one player who knows
 *  Monotheism, each building, the first the holy city of the religion they founded, and the units the rules make, as a
 *  set's `Created` rule sees them.
 */
const setUp = async () => {
  const game = new Game(),
    made: Unit[] = [];

  game.rules.register(
    builtOnceRule('civ2-wonder', game.wonders, game.cityImprovements),
    ...wonderBuiltRules(game.cityBuilds, game.wonders, game.engine),
    new Created(new Effect((unit: Unit): number => made.push(unit)))
  );

  register(game);

  const world = await new World(
      new PlainsGenerator(3, 3),
      game.rules,
      game.landMasses
    ).build(),
    player = new Player(game.rules),
    research = new PlayerResearch(player, game.advances, game.rules),
    cityAt = (x: number, name: string): [City, CityBuild] => {
      const city = new City(player, world.get(x, 1), name, game.rules),
        cityBuild = new CityBuild(
          city,
          game.availableCityBuildItems,
          game.rules
        );

      game.cities.register(city);
      game.cityBuilds.register(cityBuild);

      return [city, cityBuild];
    };

  game.playerResearch.register(research);
  research.addAdvance(Monotheism);

  const [city, cityBuild] = cityAt(0, 'First'),
    [, otherBuild] = cityAt(2, 'Second'),
    founded = game.extension(foundedReligions);

  founded.register(new FoundedReligion(TestReligion, player, city, 1, founded));

  return { city, cityBuild, founded, game, made, otherBuild, player };
};

// As `setUp`, with the second city the holy city of a religion too, so Borobudur is offered there until it's built.
const setUpTwoHolyCities = async () => {
  const context = await setUp();

  context.founded.register(
    new FoundedReligion(
      OtherReligion,
      new Player(context.game.rules),
      context.otherBuild.city(),
      1,
      context.founded
    )
  );

  return context;
};

// Whether `cityBuild` is offered `WonderType`.
const offered = (cityBuild: CityBuild, WonderType: typeof Wonder): boolean =>
  cityBuild.available().some((buildItem) => buildItem.item() === WonderType);

// Builds `WonderType` in `cityBuild`'s city, with all the shields it needs, through the build's own completion.
const complete = (cityBuild: CityBuild, WonderType: typeof Wonder): Wonder => {
  cityBuild.build(WonderType);
  cityBuild.add(new Yield(cityBuild.cost().value()));

  return cityBuild.check() as Wonder;
};

describe('religious Wonders, with the sets’ Wonder rules', (): void => {
  (
    [
      [Borobudur, Missionary, BOROBUDUR_MISSIONARIES],
      [HagiaSophia, GreatProphet, HAGIA_SOPHIA_PROPHETS],
    ] as [typeof Wonder, typeof Missionary, number][]
  ).forEach(([WonderType, UnitType, count]) =>
    it(`${WonderType.name} should be built once in the world, and make its units in its city, once`, async (): Promise<void> => {
      // Both cities holy cities, so each is offered Borobudur until it's built.
      const { city, cityBuild, game, made, otherBuild, player } =
        await setUpTwoHolyCities();

      expect(offered(cityBuild, WonderType)).to.equal(true);
      expect(offered(otherBuild, WonderType)).to.equal(true);

      const built = complete(cityBuild, WonderType);

      expect(built).to.be.instanceOf(WonderType);
      expect(game.wonders.getByCity(city)).to.eql([built]);

      // The set's rule: built, it's offered nowhere again.
      expect(offered(otherBuild, WonderType)).to.equal(false);
      expect(offered(cityBuild, WonderType)).to.equal(false);

      // Made by `Unit.build`, each its own type only, in the city, its player's, homed there.
      expect(made.length).to.equal(count);
      made.forEach((unit) => {
        expect(unit.constructor).to.equal(UnitType);
        expect(unit.tile()).to.equal(city.tile());
        expect(unit.player()).to.equal(player);
        expect(unit.city()).to.equal(city);
      });

      // Completing nothing more makes nothing more.
      expect(cityBuild.check()).to.equal(null);
      expect(made.length).to.equal(count);
    })
  );

  it('Borobudur should be offered only in a holy city, and its rule say why not elsewhere', async (): Promise<void> => {
    const { cityBuild, otherBuild } = await setUp(),
      refusedBy = (build: CityBuild): (string | null)[] =>
        build.unavailable().find(({ item }) => item === Borobudur)?.refusedBy ??
        [];

    expect(offered(cityBuild, Borobudur)).to.equal(true);
    expect(refusedBy(cityBuild)).to.eql([]);
    expect(offered(otherBuild, Borobudur)).to.equal(false);
    expect(refusedBy(otherBuild)).to.eql([
      'religion:city/build/requires-holy-city/Borobudur',
    ]);
    expect(() => otherBuild.build(Borobudur)).to.throw(TypeError);
  });
});
