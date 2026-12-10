import CityPressure, { CityPressureRegistry } from '../CityPressure';
import FoundedReligion, { FoundedReligionRegistry } from '../FoundedReligion';
import { followers, majority } from '../followers';
import City from '@civ-clone/core-city/City';
import Player from '@civ-clone/core-player/Player';
import Religion from '../Religion';
import { expect } from 'chai';

class First extends Religion {}
class Second extends Religion {}

// Only what `followers` reads of a city and a religion: their identity.
const city = {} as City,
  player = {} as Player,
  founded = new FoundedReligionRegistry(),
  first = new FoundedReligion(First, player, city, 1, founded),
  second = new FoundedReligion(Second, player, city, 2, founded),
  pressures = (...values: [FoundedReligion, number][]): CityPressure[] => {
    const registry = new CityPressureRegistry();

    values.forEach(([religion, value]) => registry.add(city, religion, value));

    return registry.forCity(city);
  };

describe('followers', (): void => {
  it('should follow nothing with no pressure', (): void => {
    expect(followers([], 4, 1000)).to.eql([]);
    expect(majority([], 4, 1000)).to.equal(null);
  });

  it('should share the citizens out by pressure, beside that of no religion', (): void => {
    // 4 citizens: 4000 of no religion, 4000 of the first: half each.
    expect(followers(pressures([first, 4000]), 4, 1000)).to.eql([
      { religion: first, followers: 2 },
    ]);
  });

  it('should never give more followers than the city has citizens', (): void => {
    [1, 2, 3, 7, 12].forEach((size) => {
      const shared = followers(
        pressures([first, 3333], [second, 2222]),
        size,
        1000
      );

      expect(
        shared.reduce((sum, { followers }) => sum + followers, 0)
      ).to.be.at.most(size);
    });
  });

  it('should give a size 1 city a follower once a religion outweighs no religion', (): void => {
    expect(followers(pressures([first, 999]), 1, 1000)).to.eql([]);
    expect(followers(pressures([first, 1001]), 1, 1000)).to.eql([
      { religion: first, followers: 1 },
    ]);
  });

  it('should make the city follow a religion with the most followers and at least half the city', (): void => {
    expect(majority(pressures([first, 5000]), 1, 1000)).to.equal(first);
    expect(majority(pressures([first, 1000]), 4, 1000)).to.equal(null);
    expect(
      majority(pressures([first, 9000], [second, 3000]), 4, 1000)
    ).to.equal(first);
  });

  it('should make a city with two religions tied follow neither', (): void => {
    expect(
      majority(pressures([first, 4000], [second, 4000]), 4, 1000)
    ).to.equal(null);
  });
});

describe('CityPressureRegistry', (): void => {
  it('should add to a religion`s pressure on a city, made the first time', (): void => {
    const registry = new CityPressureRegistry();

    registry.add(city, first, 10);
    registry.add(city, first, 5);
    registry.add(city, second, 20);

    expect(registry.forCity(city).map((pressure) => pressure.value())).to.eql([
      20, 15,
    ]);
  });

  it('should forget a city', (): void => {
    const registry = new CityPressureRegistry();

    registry.add(city, first, 10);
    registry.forget(city);

    expect(registry.forCity(city)).to.eql([]);
  });
});

describe('FoundedReligionRegistry', (): void => {
  it('should find a religion by its founder and by what it is', (): void => {
    const registry = new FoundedReligionRegistry(),
      founder = {} as Player,
      religion = new FoundedReligion(First, founder, city, 3, registry);

    registry.register(religion);

    expect(registry.byFounder(founder)).to.equal(religion);
    expect(registry.byReligion(First)).to.equal(religion);
    expect(registry.byReligion(Second)).to.equal(null);
  });
});
