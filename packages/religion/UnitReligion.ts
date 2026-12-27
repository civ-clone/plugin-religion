import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import FoundedReligion from '@civ-clone/core-religion/FoundedReligion';
import Unit from '@civ-clone/core-unit/Unit';
import { defineExtension } from '@civ-clone/core-game/Extension';

/**
 * The religion a unit carries: what its city followed when it was made there, whoever founded that, and whoever holds
 *  the unit since (`ReligionState#religionOfUnit`).
 */
export class UnitReligion extends DataObject {
  static readonly transient = ['_unitReligionRegistry'];

  private _religion: FoundedReligion;
  private _unit: Unit;
  private _unitReligionRegistry: UnitReligionRegistry;

  constructor(
    unit: Unit,
    religion: FoundedReligion,
    registry: UnitReligionRegistry
  ) {
    super();

    this._religion = religion;
    this._unit = unit;
    this._unitReligionRegistry = registry;

    this.addKey('religion', 'unit');
  }

  registry(): UnitReligionRegistry {
    return this._unitReligionRegistry;
  }

  religion(): FoundedReligion {
    return this._religion;
  }

  unit(): Unit {
    return this._unit;
  }
}

export class UnitReligionRegistry extends EntityRegistry<UnitReligion> {
  constructor() {
    super(UnitReligion);
  }

  /** The religion `unit` carries, if it's recorded. */
  of(unit: Unit): FoundedReligion | null {
    return (
      this.entries()
        .find((carried) => carried.unit() === unit)
        ?.religion() ?? null
    );
  }

  /** `unit` carries `religion` from now on. */
  carry(unit: Unit, religion: FoundedReligion): void {
    this.forget(unit);
    this.register(new UnitReligion(unit, religion, this));
  }

  forget(unit: Unit): void {
    this.unregister(
      ...this.entries().filter((carried) => carried.unit() === unit)
    );
  }
}

export const unitReligions = defineExtension('religion:unit-religions', {
  create: () => new UnitReligionRegistry(),
  disposition: 'state',
  collaborator: '_unitReligionRegistry',
});

export default UnitReligion;
