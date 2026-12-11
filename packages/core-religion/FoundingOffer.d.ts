import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { BeliefType } from './Belief';
import { ReligionType } from './Religion';
/**
 * What a player is offered to found: the religions they may choose from, at a cost, and the beliefs it may be founded
 *  with, one of which they choose too (none, where a game offers no religion beliefs). It is a `FoundReligion`'s value,
 *  and its id names that offer: the rules package keeps one for as long as the religions, the cost and the beliefs
 *  stay the same, and makes another when any changes, so a client holding an older offer can tell that it has gone.
 *  Never saved: an offer is made again from the game's state when the player's actions are next asked for.
 */
export declare class FoundingOffer extends DataObject {
  private _beliefs;
  private _cost;
  private _religions;
  /** `religions` may be one religion, as an offer was before a player chose among them. */
  constructor(
    religions: ReligionType | ReligionType[],
    cost: number,
    beliefs?: BeliefType[]
  );
  beliefs(): BeliefType[];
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
