import { DataObject, typeNameOf } from '@civ-clone/core-data-object/DataObject';
import {
  BeliefKind,
  BeliefType,
  fillsPicks,
  foundingPicks,
  kindOf,
} from './Belief';
import { ReligionType } from './Religion';

/**
 * What a player is offered to found: the religions they may choose from, at a cost, and the beliefs it may be founded
 *  with, one of each kind offered (`picks`), as Civilization V founds with a founder and a follower belief; none,
 *  where a game offers no religion beliefs, and one where they have no kind, as before beliefs had kinds. It is a `FoundReligion`'s value,
 *  and its id names that offer: the rules package keeps one for as long as the religions, the cost and the beliefs
 *  stay the same, and makes another when any changes, so a client holding an older offer can tell that it has gone.
 *  Never saved: an offer is made again from the game's state when the player's actions are next asked for.
 */
export class FoundingOffer extends DataObject {
  private _beliefs: BeliefType[];
  private _cost: number;
  private _picks: (BeliefKind | null)[];
  private _religions: ReligionType[];

  /**
   * `religions` may be one religion, as an offer was before a player chose among them, but not none: with no religion
   *  left there's nothing to found, and no offer.
   */
  constructor(
    religions: ReligionType | ReligionType[],
    cost: number,
    beliefs: BeliefType[] = []
  ) {
    super();

    this._beliefs = [...beliefs];
    this._cost = cost;
    this._religions = Array.isArray(religions) ? [...religions] : [religions];

    if (this._religions.length === 0) {
      throw new TypeError('A founding offer needs a religion to found.');
    }

    // One of each kind offered, in the order a religion takes them, then one of no kind.
    this._picks = foundingPicks(this._beliefs);

    this.addKey('beliefs', 'religions', 'cost', 'picks');
  }

  /** Whether `chosen` is one belief of each kind offered, each one it offers. */
  accepts(chosen: BeliefType[]): boolean {
    return fillsPicks(this._picks, this._beliefs, chosen);
  }

  /** Every belief offered, of every kind. */
  beliefs(): BeliefType[] {
    return [...this._beliefs];
  }

  /** The beliefs offered of `kind`, or of none for null. */
  beliefsOf(kind: BeliefKind | null): BeliefType[] {
    return this._beliefs.filter((belief) => kindOf(belief) === kind);
  }

  /** The founder beliefs offered. */
  founderBeliefs(): BeliefType[] {
    return this.beliefsOf('founder');
  }

  /** The follower beliefs offered. */
  followerBeliefs(): BeliefType[] {
    return this.beliefsOf('follower');
  }

  /** The kinds of belief a religion founded now is founded with, one of each: none where no belief is offered. */
  picks(): (BeliefKind | null)[] {
    return [...this._picks];
  }

  /** The offered belief named `name`, if one is: a client names its choice by the class's name, as it's sent. */
  named(name: string): BeliefType | null {
    return this._beliefs.find((belief) => typeNameOf(belief) === name) ?? null;
  }

  cost(): number {
    return this._cost;
  }

  /**
   * The first religion offered, which a choice that names none founds.
   *
   * @deprecated Offers hold every religion left: see `religions`.
   */
  religion(): ReligionType {
    return this._religions[0];
  }

  /** The offered religion named `name`, if one is: a client names its choice by the class's name, as it's sent. */
  religionNamed(name: string): ReligionType | null {
    return (
      this._religions.find((religion) => typeNameOf(religion) === name) ?? null
    );
  }

  /** The religions the player may choose from: every one not yet founded, in the order the game has them. */
  religions(): ReligionType[] {
    return [...this._religions];
  }
}

export default FoundingOffer;
