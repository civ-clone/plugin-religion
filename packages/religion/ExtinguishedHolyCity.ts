import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import FoundedReligion from '@civ-clone/core-religion/FoundedReligion';
import { defineExtension } from '@civ-clone/core-game/Extension';

/**
 * A religion that has no holy city any more: the city it was founded in (`FoundedReligion#holyCity`) is an ordinary one,
 *  for good, and on which turn that was. The religion carries on elsewhere.
 */
export class ExtinguishedHolyCity extends DataObject {
  static readonly transient = ['_extinguishedHolyCityRegistry'];

  private _extinguishedHolyCityRegistry: ExtinguishedHolyCityRegistry;
  private _religion: FoundedReligion;
  private _turn: number;

  constructor(
    religion: FoundedReligion,
    turn: number,
    registry: ExtinguishedHolyCityRegistry
  ) {
    super();

    this._religion = religion;
    this._turn = turn;
    this._extinguishedHolyCityRegistry = registry;

    this.addKey('religion', 'turn');
  }

  registry(): ExtinguishedHolyCityRegistry {
    return this._extinguishedHolyCityRegistry;
  }

  religion(): FoundedReligion {
    return this._religion;
  }

  turn(): number {
    return this._turn;
  }
}

export class ExtinguishedHolyCityRegistry extends EntityRegistry<ExtinguishedHolyCity> {
  constructor() {
    super(ExtinguishedHolyCity);
  }

  has(religion: FoundedReligion): boolean {
    return this.entries().some((ended) => ended.religion() === religion);
  }
}

export const extinguishedHolyCities = defineExtension(
  'religion:extinguished-holy-cities',
  {
    create: () => new ExtinguishedHolyCityRegistry(),
    disposition: 'state',
    collaborator: '_extinguishedHolyCityRegistry',
  }
);

export default ExtinguishedHolyCity;
