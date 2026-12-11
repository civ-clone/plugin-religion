import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import FoundedReligion from './FoundedReligion';
import { defineExtension } from '@civ-clone/core-game/Extension';

/**
 * How strongly a religion presses on a city: what the city's followers are worked out from (`followers`). A rules
 *  package decides what adds to it: a holy city, its neighbours, a missionary.
 */
export class CityPressure extends DataObject {
  static readonly transient = ['_cityPressureRegistry'];

  private _city: City;
  private _cityPressureRegistry: CityPressureRegistry;
  private _religion: FoundedReligion;
  private _value: number;

  constructor(
    city: City,
    religion: FoundedReligion,
    registry: CityPressureRegistry,
    value: number = 0
  ) {
    super();

    this._city = city;
    this._religion = religion;
    this._cityPressureRegistry = registry;
    this._value = value;

    this.addKey('city', 'religion', 'value');
  }

  add(value: number): void {
    this._value += value;
  }

  city(): City {
    return this._city;
  }

  registry(): CityPressureRegistry {
    return this._cityPressureRegistry;
  }

  religion(): FoundedReligion {
    return this._religion;
  }

  value(): number {
    return this._value;
  }
}

export class CityPressureRegistry extends EntityRegistry<CityPressure> {
  // Each city's pressures: a pressure's city never changes.
  private _byCity = this.index((pressure) => pressure.city());

  constructor() {
    super(CityPressure);
  }

  /** Every religion's pressure on `city`, strongest first: none for a city no religion has reached. */
  forCity(city: City): CityPressure[] {
    return this._byCity.get(city).sort((a, b) => b.value() - a.value());
  }

  /** Adds `value` to `religion`'s pressure on `city`, made the first time it has any. */
  add(city: City, religion: FoundedReligion, value: number): CityPressure {
    const existing = this._byCity
      .get(city)
      .find((pressure) => pressure.religion() === religion);

    if (existing) {
      existing.add(value);

      return existing;
    }

    const pressure = new CityPressure(city, religion, this, value);

    this.register(pressure);

    return pressure;
  }

  /** Forgets every religion's pressure on `city`: for a city that is no more. */
  forget(city: City): void {
    this.forCity(city).forEach((pressure) => this.unregister(pressure));
  }
}

/** Each religion's pressure on each city, saved with the game. */
export const cityPressures = defineExtension('core-religion:pressure', {
  create: () => new CityPressureRegistry(),
  disposition: 'state',
  collaborator: '_cityPressureRegistry',
});

export default CityPressure;
