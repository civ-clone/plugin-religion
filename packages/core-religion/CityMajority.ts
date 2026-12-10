import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import FoundedReligion from './FoundedReligion';
import { defineExtension } from '@civ-clone/core-game/Extension';

/**
 * The religion a city was last known to follow, or none: what a change is measured against, so one that comes about
 *  between looks (a city growing or shrinking) is still seen as one, when it is next looked at.
 */
export class CityMajority extends DataObject {
  static readonly transient = ['_cityMajorityRegistry'];

  private _city: City;
  private _cityMajorityRegistry: CityMajorityRegistry;
  private _religion: FoundedReligion | null;

  constructor(
    city: City,
    religion: FoundedReligion | null,
    registry: CityMajorityRegistry
  ) {
    super();

    this._city = city;
    this._cityMajorityRegistry = registry;
    this._religion = religion;

    this.addKey('city', 'religion');
  }

  city(): City {
    return this._city;
  }

  registry(): CityMajorityRegistry {
    return this._cityMajorityRegistry;
  }

  religion(): FoundedReligion | null {
    return this._religion;
  }

  set(religion: FoundedReligion | null): void {
    this._religion = religion;
  }
}

export class CityMajorityRegistry extends EntityRegistry<CityMajority> {
  constructor() {
    super(CityMajority);
  }

  /** The religion `city` was last known to follow. */
  forCity(city: City): FoundedReligion | null {
    return (
      this.entries()
        .find((majority) => majority.city() === city)
        ?.religion() ?? null
    );
  }

  /** Records what `city` follows now, and returns what it was last known to follow. */
  record(city: City, religion: FoundedReligion | null): FoundedReligion | null {
    const existing = this.entries().find(
      (majority) => majority.city() === city
    );

    if (existing === undefined) {
      if (religion !== null) {
        this.register(new CityMajority(city, religion, this));
      }

      return null;
    }

    const previous = existing.religion();

    existing.set(religion);

    return previous;
  }
}

/** What each city was last known to follow, saved with the game. */
export const cityMajorities = defineExtension('core-religion:majorities', {
  create: () => new CityMajorityRegistry(),
  disposition: 'state',
  collaborator: '_cityMajorityRegistry',
});

export default CityMajority;
