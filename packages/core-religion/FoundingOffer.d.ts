import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { BeliefKind, BeliefType } from './Belief';
import { ReligionType } from './Religion';
/**
 * What a player is offered to found: the religions they may choose from, at a cost, and the beliefs it may be founded
 *  with, one of each kind offered (`picks`), as Civilization V founds with a founder and a follower belief; none,
 *  where a game offers no religion beliefs, and one where they have no kind, as before beliefs had kinds. It is a `FoundReligion`'s value,
 *  and its id names that offer: the rules package keeps one for as long as the religions, the cost and the beliefs
 *  stay the same, and makes another when any changes, so a client holding an older offer can tell that it has gone.
 *  Never saved: an offer is made again from the game's state when the player's actions are next asked for.
 */
export declare class FoundingOffer extends DataObject {
  private _beliefs;
  private _cost;
  private _picks;
  private _religions;
  /**
   * `religions` may be one religion, as an offer was before a player chose among them, but not none: with no religion
   *  left there's nothing to found, and no offer.
   */
  constructor(
    religions: ReligionType | ReligionType[],
    cost: number,
    beliefs?: BeliefType[]
  );
  /** Whether `chosen` is one belief of each kind offered, each one it offers. */
  accepts(chosen: BeliefType[]): boolean;
  /** Every belief offered, of every kind. */
  beliefs(): BeliefType[];
  /** The beliefs offered of `kind`, or of none for null. */
  beliefsOf(kind: BeliefKind | null): BeliefType[];
  /** The founder beliefs offered. */
  founderBeliefs(): BeliefType[];
  /** The follower beliefs offered. */
  followerBeliefs(): BeliefType[];
  /** The kinds of belief a religion founded now is founded with, one of each: none where no belief is offered. */
  picks(): (BeliefKind | null)[];
  /** The offered belief named `name`, if one is: a client names its choice by the class's name, as it's sent. */
  named(name: string): BeliefType | null;
  cost(): number;
  /**
   * The first religion offered, which a choice that names none founds.
   *
   * @deprecated Offers hold every religion left: see `religions`.
   */
  religion(): ReligionType;
  /** The offered religion named `name`, if one is: a client names its choice by the class's name, as it's sent. */
  religionNamed(name: string): ReligionType | null;
  /** The religions the player may choose from: every one not yet founded, in the order the game has them. */
  religions(): ReligionType[];
}
export default FoundingOffer;
