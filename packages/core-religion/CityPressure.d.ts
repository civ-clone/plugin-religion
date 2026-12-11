import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import FoundedReligion from './FoundedReligion';
/**
 * How strongly a religion presses on a city: what the city's followers are worked out from (`followers`). A rules
 *  package decides what adds to it: a holy city, its neighbours, a missionary.
 */
export declare class CityPressure extends DataObject {
  static readonly transient: string[];
  private _city;
  private _cityPressureRegistry;
  private _religion;
  private _value;
  constructor(
    city: City,
    religion: FoundedReligion,
    registry: CityPressureRegistry,
    value?: number
  );
  add(value: number): void;
  city(): City;
  registry(): CityPressureRegistry;
  religion(): FoundedReligion;
  value(): number;
}
export declare class CityPressureRegistry extends EntityRegistry<CityPressure> {
  private _byCity;
  constructor();
  /** Every religion's pressure on `city`, strongest first: none for a city no religion has reached. */
  forCity(city: City): CityPressure[];
  /** Adds `value` to `religion`'s pressure on `city`, made the first time it has any. */
  add(city: City, religion: FoundedReligion, value: number): CityPressure;
  /** Forgets every religion's pressure on `city`: for a city that is no more. */
  forget(city: City): void;
}
/** Each religion's pressure on each city, saved with the game. */
export declare const cityPressures: import('@civ-clone/core-game/Extension').Extension<CityPressureRegistry>;
export default CityPressure;
