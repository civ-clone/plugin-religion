import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import FoundedReligion from '@civ-clone/core-religion/FoundedReligion';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * The religion a unit carries: what its city followed when it was made there, whoever founded that, and whoever holds
 *  the unit since (`ReligionState#religionOfUnit`).
 */
export declare class UnitReligion extends DataObject {
  static readonly transient: string[];
  private _religion;
  private _unit;
  private _unitReligionRegistry;
  constructor(
    unit: Unit,
    religion: FoundedReligion,
    registry: UnitReligionRegistry
  );
  registry(): UnitReligionRegistry;
  religion(): FoundedReligion;
  unit(): Unit;
}
export declare class UnitReligionRegistry extends EntityRegistry<UnitReligion> {
  constructor();
  /** The religion `unit` carries, if it's recorded. */
  of(unit: Unit): FoundedReligion | null;
  /** `unit` carries `religion` from now on. */
  carry(unit: Unit, religion: FoundedReligion): void;
  forget(unit: Unit): void;
}
export declare const unitReligions: import('@civ-clone/core-game/Extension').Extension<UnitReligionRegistry>;
export default UnitReligion;
