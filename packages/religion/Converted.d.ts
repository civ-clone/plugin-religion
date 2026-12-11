import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import FoundedReligion from '@civ-clone/core-religion/FoundedReligion';
/** That `city` has followed `religion`, once: Welcome Gifts and Convert Offerings give only the first time. */
export declare class Converted extends DataObject {
  static readonly transient: string[];
  private _city;
  private _convertedRegistry;
  private _religion;
  constructor(
    city: City,
    religion: FoundedReligion,
    registry: ConvertedRegistry
  );
  city(): City;
  registry(): ConvertedRegistry;
  religion(): FoundedReligion;
}
export declare class ConvertedRegistry extends EntityRegistry<Converted> {
  constructor();
  /** Records that `city` follows `religion`: whether it is the first time. */
  convert(city: City, religion: FoundedReligion): boolean;
  /** Forgets `city`, destroyed. */
  forget(city: City): void;
}
export declare const converted: import('@civ-clone/core-game/Extension').Extension<ConvertedRegistry>;
export default Converted;
