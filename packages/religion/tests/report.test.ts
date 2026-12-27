import religionReport, { setAlsoMet, setSeenCityMeets } from '../lib/report';
import City from '@civ-clone/core-city/City';
import FoundedReligion, {
  foundedReligions,
} from '@civ-clone/core-religion/FoundedReligion';
import Game from '@civ-clone/core-game/Game';
import Interaction from '@civ-clone/core-diplomacy/Interaction';
import Player from '@civ-clone/core-player/Player';
import RelationRecord from '@civ-clone/core-diplomacy/Records/RelationRecord';
import Religion from '@civ-clone/core-religion/Religion';
import ReligionState from '../lib/state';
import Tile from '@civ-clone/core-world/Tile';
import { cityMajorities } from '@civ-clone/core-religion/CityMajority';
import { expect } from 'chai';
import { religions } from '@civ-clone/core-religion/ReligionRegistry';

class Ours extends Religion {}
class Theirs extends Religion {}
class Spare extends Religion {}
class Fondness extends RelationRecord {
  value(): number {
    return 1;
  }
}

class OurCivilization {}
class TheirCivilization {}

let ids = 0;

// A city of `player`'s, on a square of its own, named for its id.
const cityOf = (player: Player, original: Player = player): City => {
  const id = ++ids,
    tile = {};

  return Object.assign(Object.create(City.prototype), {
    destroyed: (): boolean => false,
    id: (): string => `City-${id}`,
    name: (): string => `City ${id}`,
    originalPlayer: (): Player => original,
    player: (): Player => player,
    tile: (): object => tile,
    yields: (): never[] => [],
  }) as City;
};

// Two players, each with a city and a religion it follows; `us` has seen their own squares, and theirs if `seeTheirs`.
const setUp = (seeTheirs = false) => {
  const game = new Game(),
    state = new ReligionState(game, () => 1),
    us = new Player(game.rules),
    them = new Player(game.rules),
    ourCity = cityOf(us),
    ourOtherCity = cityOf(us),
    theirCity = cityOf(them),
    founded = game.extension(foundedReligions),
    ours = new FoundedReligion(Ours, us, ourCity, 3, founded),
    theirs = new FoundedReligion(Theirs, them, theirCity, 5, founded),
    seenTiles = () =>
      [ourCity, ourOtherCity, ...(seeTheirs ? [theirCity] : [])].map((city) =>
        city.tile()
      );

  // Their civilizations, which the report names them by.
  Object.assign(us, { civilization: () => new OurCivilization() });
  Object.assign(them, { civilization: () => new TheirCivilization() });
  game.players.register(us, them);
  game.cities.register(ourCity, ourOtherCity, theirCity);
  game.extension(religions).register(Ours, Theirs, Spare);
  founded.register(ours, theirs);
  game.extension(cityMajorities).record(ourCity, ours);
  game.extension(cityMajorities).record(theirCity, theirs);
  // `us`'s world: the squares they've seen.
  (game.playerWorlds as unknown as { getByPlayer: Function }).getByPlayer = (
    player: Player
  ) =>
    player === us
      ? {
          getByTile: (tile: Tile) => (seenTiles().includes(tile) ? tile : null),
        }
      : null;

  return { game, ourCity, ourOtherCity, state, them, theirCity, us };
};

describe('religionReport', (): void => {
  afterEach((): void => {
    setSeenCityMeets(() => true);
    setAlsoMet(() => false);
  });

  it("should count the player's cities following their religion and none, and name only their own holy city", (): void => {
    const { game, ourCity, state, us } = setUp(),
      report = religionReport(us, state, game),
      [ours, theirs] = report.religions;

    expect(ours).to.deep.include({
      religion: 'Ours',
      founder: 'OurCivilization',
      own: true,
      turn: 3,
      cities: 1,
      ownCities: 1,
      holyCity: { name: ourCity.name(), civilization: 'OurCivilization' },
    });
    expect(theirs).to.include({
      religion: 'Theirs',
      own: false,
      cities: 1,
      ownCities: 0,
      holyCity: null,
    });
    expect(report.citiesWithoutReligion).to.equal(1);
    // Two players holding cities can have two religions: both are founded.
    expect(report.religionsAllowed).to.equal(2);
    expect(report.religionsLeft).to.equal(0);
    expect(report.foundingRefusal).to.equal('founded');
  });

  it("shouldn't name a founder the player hasn't met", (): void => {
    const { game, state, us } = setUp();

    expect(religionReport(us, state, game).religions[1].founder).to.equal(null);
  });

  it("shouldn't count the records the rules keep of a pair as meeting", (): void => {
    const { game, state, them, us } = setUp();

    game.interactions.register(new Fondness(us, them));

    expect(religionReport(us, state, game).religions[1].founder).to.equal(null);
  });

  it('should name a founder the player has dealt with', (): void => {
    const { game, state, them, us } = setUp();

    game.interactions.register(new Interaction(us, them));

    expect(religionReport(us, state, game).religions[1].founder).to.equal(
      'TheirCivilization'
    );
  });

  it("should name a founder whose city the player has seen, only under rules where that's meeting them", (): void => {
    const { game, state, us } = setUp(true);

    expect(religionReport(us, state, game).religions[1].founder).not.to.equal(
      null
    );

    setSeenCityMeets(() => false);

    expect(religionReport(us, state, game).religions[1].founder).to.equal(null);
  });

  it("shouldn't name a rival's holy city, though its square is seen", (): void => {
    const { game, state, us } = setUp(true);

    expect(religionReport(us, state, game).religions[1].holyCity).to.equal(
      null
    );
  });

  it('should name a founder whose city, founded but now held by another, the player has seen', (): void => {
    const { game, state, them, us } = setUp(),
      lost = cityOf(us, them);

    game.cities.register(lost);

    expect(religionReport(us, state, game).religions[1].founder).to.equal(
      'TheirCivilization'
    );
  });

  it('should name a founder the renderer counts as met by other means, as by an embassy the rules give', (): void => {
    const { game, state, them, us } = setUp();

    setAlsoMet((player, other) => player === us && other === them);

    expect(religionReport(us, state, game).religions[1].founder).to.equal(
      'TheirCivilization'
    );
  });

  it("shouldn't count a destroyed city as following a religion", (): void => {
    const { game, state, theirCity, us } = setUp();

    Object.assign(theirCity, { destroyed: (): boolean => true });

    expect(religionReport(us, state, game).religions[1].cities).to.equal(0);
  });

  it('should leave no more religions to found than there are left unfounded', (): void => {
    const { game, state, us } = setUp();

    // Six players holding cities can have four religions: two are founded, and only one is left unfounded.
    for (let i = 0; i < 4; i++) {
      const player = new Player(game.rules);

      game.players.register(player);
      game.cities.register(cityOf(player));
    }

    const report = religionReport(us, state, game);

    expect(report.religionsAllowed).to.equal(4);
    expect(report.religionsLeft).to.equal(1);
  });
});
