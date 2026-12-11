import { BeliefKind, BeliefType } from './Belief';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import FoundedReligion from './FoundedReligion';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * What a religion's founder is offered to enhance it with, by the unit that would be used up doing so: the beliefs no
 *  religion holds yet, and what it is to take of them (`picks`), which is what completes its set, as Civilization V's
 *  has a founder, two follower and an enhancer belief. It is a `ReligionEnhancementOffered`'s value, and its id names
 *  that offer, as a `FoundingOffer`'s does. Never saved.
 */
export declare class EnhancementOffer extends DataObject {
  private _beliefs;
  private _picks;
  private _religion;
  private _unit;
  constructor(
    religion: FoundedReligion,
    unit: Unit,
    beliefs: BeliefType[],
    picks: BeliefKind[]
  );
  /** Whether `chosen` fills the picks from the beliefs offered: as many of each kind as offered, if fewer. */
  accepts(chosen: BeliefType[]): boolean;
  beliefs(): BeliefType[];
  /** The beliefs offered of `kind`. */
  beliefsOf(kind: BeliefKind | null): BeliefType[];
  /** The offered belief named `name`, if one is: a client names its choice by the class's name, as it's sent. */
  named(name: string): BeliefType | null;
  /** The kind of each belief to take, one each: a kind twice is two of it. */
  picks(): BeliefKind[];
  religion(): FoundedReligion;
  /** The unit enhancing it, used up when it is. */
  unit(): Unit;
}
export default EnhancementOffer;
