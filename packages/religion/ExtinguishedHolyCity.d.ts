import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import FoundedReligion from '@civ-clone/core-religion/FoundedReligion';
/**
 * A religion that has no holy city any more: the city it was founded in (`FoundedReligion#holyCity`) is an ordinary one,
 *  for good, and on which turn that was. The religion carries on elsewhere.
 */
export declare class ExtinguishedHolyCity extends DataObject {
  static readonly transient: string[];
  private _extinguishedHolyCityRegistry;
  private _religion;
  private _turn;
  constructor(
    religion: FoundedReligion,
    turn: number,
    registry: ExtinguishedHolyCityRegistry
  );
  registry(): ExtinguishedHolyCityRegistry;
  religion(): FoundedReligion;
  turn(): number;
}
export declare class ExtinguishedHolyCityRegistry extends EntityRegistry<ExtinguishedHolyCity> {
  constructor();
  has(religion: FoundedReligion): boolean;
}
export declare const extinguishedHolyCities: import('@civ-clone/core-game/Extension').Extension<ExtinguishedHolyCityRegistry>;
export default ExtinguishedHolyCity;
