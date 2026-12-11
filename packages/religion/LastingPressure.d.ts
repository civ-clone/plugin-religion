import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import FoundedReligion from '@civ-clone/core-religion/FoundedReligion';
/**
 * How much of a religion's pressure on a city doesn't fade (`PRESSURE_FADE`): what Missionaries and Great Prophets have
 *  spread there. A save from before this has none, so what they spread then fades as the rest does.
 */
export declare class LastingPressure extends DataObject {
  static readonly transient: string[];
  private _city;
  private _lastingPressureRegistry;
  private _religion;
  private _value;
  constructor(
    city: City,
    religion: FoundedReligion,
    registry: LastingPressureRegistry,
    value?: number
  );
  add(value: number): void;
  city(): City;
  registry(): LastingPressureRegistry;
  religion(): FoundedReligion;
  value(): number;
}
export declare class LastingPressureRegistry extends EntityRegistry<LastingPressure> {
  constructor();
  /** How much of `religion`'s pressure on `city` lasts: none, unless something has spread it there. */
  of(city: City, religion: FoundedReligion): number;
  /** Adds `value` to how much of `religion`'s pressure on `city` lasts. */
  add(city: City, religion: FoundedReligion, value: number): void;
  /** Forgets what lasts in `city`: for a city that is no more. */
  forget(city: City): void;
}
export declare const lastingPressures: import('@civ-clone/core-game/Extension').Extension<LastingPressureRegistry>;
export default LastingPressure;
