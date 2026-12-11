import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import FoundedReligion from '@civ-clone/core-religion/FoundedReligion';
import { defineExtension } from '@civ-clone/core-game/Extension';

/** That `city` has followed `religion`, once: Welcome Gifts and Convert Offerings give only the first time. */
export class Converted extends DataObject {
  static readonly transient = ['_convertedRegistry'];

  private _city: City;
  private _convertedRegistry: ConvertedRegistry;
  private _religion: FoundedReligion;

  constructor(
    city: City,
    religion: FoundedReligion,
    registry: ConvertedRegistry
  ) {
    super();

    this._city = city;
    this._convertedRegistry = registry;
    this._religion = religion;

    this.addKey('city', 'religion');
  }

  city(): City {
    return this._city;
  }

  registry(): ConvertedRegistry {
    return this._convertedRegistry;
  }

  religion(): FoundedReligion {
    return this._religion;
  }
}

export class ConvertedRegistry extends EntityRegistry<Converted> {
  constructor() {
    super(Converted);
  }

  /** Records that `city` follows `religion`: whether it is the first time. */
  convert(city: City, religion: FoundedReligion): boolean {
    if (
      this.entries().some(
        (converted) =>
          converted.city() === city && converted.religion() === religion
      )
    ) {
      return false;
    }

    this.register(new Converted(city, religion, this));

    return true;
  }

  /** Forgets `city`, destroyed. */
  forget(city: City): void {
    this.unregister(
      ...this.entries().filter((converted) => converted.city() === city)
    );
  }
}

export const converted = defineExtension('religion:converted', {
  create: () => new ConvertedRegistry(),
  disposition: 'state',
  collaborator: '_convertedRegistry',
});

export default Converted;
