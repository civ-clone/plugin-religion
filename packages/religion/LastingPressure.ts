import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import FoundedReligion from '@civ-clone/core-religion/FoundedReligion';
import { defineExtension } from '@civ-clone/core-game/Extension';

/**
 * How much of a religion's pressure on a city doesn't fade (`PRESSURE_FADE`): what Missionaries and Great Prophets have
 *  spread there. A save from before this has none, so what they spread then fades as the rest does.
 */
export class LastingPressure extends DataObject {
  static readonly transient = ['_lastingPressureRegistry'];

  private _city: City;
  private _lastingPressureRegistry: LastingPressureRegistry;
  private _religion: FoundedReligion;
  private _value: number;

  constructor(
    city: City,
    religion: FoundedReligion,
    registry: LastingPressureRegistry,
    value: number = 0
  ) {
    super();

    this._city = city;
    this._religion = religion;
    this._lastingPressureRegistry = registry;
    this._value = value;

    this.addKey('city', 'religion', 'value');
  }

  add(value: number): void {
    this._value += value;
  }

  city(): City {
    return this._city;
  }

  registry(): LastingPressureRegistry {
    return this._lastingPressureRegistry;
  }

  religion(): FoundedReligion {
    return this._religion;
  }

  value(): number {
    return this._value;
  }
}

export class LastingPressureRegistry extends EntityRegistry<LastingPressure> {
  constructor() {
    super(LastingPressure);
  }

  /** How much of `religion`'s pressure on `city` lasts: none, unless something has spread it there. */
  of(city: City, religion: FoundedReligion): number {
    return (
      this.entries()
        .find(
          (lasting) =>
            lasting.city() === city && lasting.religion() === religion
        )
        ?.value() ?? 0
    );
  }

  /** Adds `value` to how much of `religion`'s pressure on `city` lasts. */
  add(city: City, religion: FoundedReligion, value: number): void {
    const existing = this.entries().find(
      (lasting) => lasting.city() === city && lasting.religion() === religion
    );

    if (existing) {
      existing.add(value);

      return;
    }

    this.register(new LastingPressure(city, religion, this, value));
  }

  /** Forgets what lasts in `city`: for a city that is no more. */
  forget(city: City): void {
    this.unregister(
      ...this.entries().filter((lasting) => lasting.city() === city)
    );
  }
}

export const lastingPressures = defineExtension('religion:lasting-pressure', {
  create: () => new LastingPressureRegistry(),
  disposition: 'state',
  collaborator: '_lastingPressureRegistry',
});

export default LastingPressure;
