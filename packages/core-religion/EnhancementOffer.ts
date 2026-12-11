import { BeliefKind, BeliefType, fillsPicks, kindOf } from './Belief';
import { DataObject, typeNameOf } from '@civ-clone/core-data-object/DataObject';
import FoundedReligion from './FoundedReligion';
import Unit from '@civ-clone/core-unit/Unit';

/**
 * What a religion's founder is offered to enhance it with, by the unit that would be used up doing so: the beliefs no
 *  religion holds yet, and what it is to take of them (`picks`), which is what completes its set, as Civilization V's
 *  has a founder, two follower and an enhancer belief. It is a `ReligionEnhancementOffered`'s value, and its id names
 *  that offer, as a `FoundingOffer`'s does. Never saved.
 */
export class EnhancementOffer extends DataObject {
  private _beliefs: BeliefType[];
  private _picks: BeliefKind[];
  private _religion: FoundedReligion;
  private _unit: Unit;

  constructor(
    religion: FoundedReligion,
    unit: Unit,
    beliefs: BeliefType[],
    picks: BeliefKind[]
  ) {
    super();

    this._religion = religion;
    this._unit = unit;
    this._beliefs = [...beliefs];
    this._picks = [...picks];

    this.addKey('beliefs', 'picks', 'religion', 'unit');
  }

  /** Whether `chosen` fills the picks from the beliefs offered: as many of each kind as offered, if fewer. */
  accepts(chosen: BeliefType[]): boolean {
    return fillsPicks(this._picks, this._beliefs, chosen);
  }

  beliefs(): BeliefType[] {
    return [...this._beliefs];
  }

  /** The beliefs offered of `kind`. */
  beliefsOf(kind: BeliefKind | null): BeliefType[] {
    return this._beliefs.filter((belief) => kindOf(belief) === kind);
  }

  /** The offered belief named `name`, if one is: a client names its choice by the class's name, as it's sent. */
  named(name: string): BeliefType | null {
    return this._beliefs.find((belief) => typeNameOf(belief) === name) ?? null;
  }

  /** The kind of each belief to take, one each: a kind twice is two of it. */
  picks(): BeliefKind[] {
    return [...this._picks];
  }

  religion(): FoundedReligion {
    return this._religion;
  }

  /** The unit enhancing it, used up when it is. */
  unit(): Unit {
    return this._unit;
  }
}

export default EnhancementOffer;
