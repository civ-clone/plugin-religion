import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
/**
 * That `improvement` was bought with faith: it sells for nothing, so faith can't be turned into gold. Saved with the
 *  game, and forgotten once the improvement is destroyed, sold or not.
 */
export declare class FaithBought extends DataObject {
  static readonly transient: string[];
  private _faithBoughtRegistry;
  private _improvement;
  constructor(improvement: CityImprovement, registry: FaithBoughtRegistry);
  improvement(): CityImprovement;
  registry(): FaithBoughtRegistry;
}
export declare class FaithBoughtRegistry extends EntityRegistry<FaithBought> {
  private _byImprovement;
  constructor();
  /** Records that `improvement` was bought with faith. */
  add(improvement: CityImprovement): void;
  /** Forgets `improvement`, destroyed. */
  forget(improvement: CityImprovement): void;
  /** Whether `improvement` was bought with faith. */
  has(improvement: CityImprovement): boolean;
}
export declare const faithBought: import('@civ-clone/core-game/Extension').Extension<FaithBoughtRegistry>;
export default FaithBought;
