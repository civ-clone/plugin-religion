import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Unit from '@civ-clone/core-unit/Unit';
import { defineExtension } from '@civ-clone/core-game/Extension';

/** How many times a missionary has spread its religion: it is used up after as many as its player may (`ReligionState#missionarySpreads`). */
export class MissionarySpreads extends DataObject {
  static readonly transient = ['_missionarySpreadsRegistry'];

  private _missionarySpreadsRegistry: MissionarySpreadsRegistry;
  private _unit: Unit;
  private _used: number;

  constructor(
    unit: Unit,
    registry: MissionarySpreadsRegistry,
    used: number = 0
  ) {
    super();

    this._missionarySpreadsRegistry = registry;
    this._unit = unit;
    this._used = used;

    this.addKey('unit', 'used');
  }

  registry(): MissionarySpreadsRegistry {
    return this._missionarySpreadsRegistry;
  }

  unit(): Unit {
    return this._unit;
  }

  use(): number {
    return ++this._used;
  }

  used(): number {
    return this._used;
  }
}

export class MissionarySpreadsRegistry extends EntityRegistry<MissionarySpreads> {
  constructor() {
    super(MissionarySpreads);
  }

  forUnit(unit: Unit): MissionarySpreads {
    const existing = this.entries().find((spreads) => spreads.unit() === unit);

    if (existing) {
      return existing;
    }

    const spreads = new MissionarySpreads(unit, this);

    this.register(spreads);

    return spreads;
  }
}

export const missionarySpreads = defineExtension(
  'religion:missionary-spreads',
  {
    create: () => new MissionarySpreadsRegistry(),
    disposition: 'state',
    collaborator: '_missionarySpreadsRegistry',
  }
);

export default MissionarySpreads;
