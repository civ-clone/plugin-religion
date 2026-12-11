import { BeliefKind, BeliefType } from './Belief';
import FoundingOffer from './FoundingOffer';
import OfferId from './OfferId';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import { ReligionType } from './Religion';
/**
 * A standing offer to found a religion, which the player takes when they choose (`choose`, with one of the offered
 *  religions and one of the offered beliefs, or `perform` where none are). What founding costs and does is the rules
 *  package's, handed in as `found`.
 *
 * Its value is the offer (`FoundingOffer`), whose id stays the same for as long as the religions, the cost and the
 *  beliefs do: the renderer's worker matches what a page sends to the player's actions by the id of each one's value,
 *  and a page keeps an action it was sent until one with another value replaces it. The religions, the cost and the
 *  beliefs are its keys too, for the page to show.
 */
export declare class FoundReligion extends PlayerAction<OfferId> {
  static readonly transient: string[];
  private _offer;
  private _found;
  constructor(
    player: Player,
    offer: FoundingOffer,
    found: (
      player: Player,
      religion: ReligionType,
      beliefs: BeliefType[]
    ) => boolean
  );
  beliefs(): BeliefType[];
  /**
   * Founds `religion`, one of those offered, with `beliefs`, one of each kind offered (`picks`), or with none where none
   *  are: whether it was founded. A single belief, or null, is taken as a list of it, or of none, as a choice was made
   *  before beliefs had kinds. With no religion named, the first offered.
   */
  choose(
    beliefs: BeliefType | BeliefType[] | null,
    religion?: ReligionType
  ): boolean;
  /** The founder beliefs offered, as a key of their own, for a client to show apart. */
  founderBeliefs(): BeliefType[];
  /** The follower beliefs offered, as a key of their own. */
  followerBeliefs(): BeliefType[];
  /** The kinds of belief chosen, one of each. */
  picks(): (BeliefKind | null)[];
  /**
   * The id of the offer (its value's), as a key of its own: a client sends it back to take this offer. The value goes
   *  to a page only as a reference, which it can't follow to an offer made since it was last sent the whole player,
   *  as one is each time another player founds, so the id goes as a plain key too.
   */
  offer(): string;
  cost(): number;
  /** Founds the first religion offered with no belief, where none is offered. */
  perform(): void;
  /**
   * The first religion offered.
   *
   * @deprecated The player chooses among every religion offered: see `religions`.
   */
  religion(): ReligionType;
  /**
   * The religions the player may choose from, as a key of its own, as `offer` is: the page can't follow the value to an
   *  offer made since it was last sent the whole player.
   */
  religions(): ReligionType[];
  /** The offer it stands for, which stays in the game: its value is only the offer's id (`OfferId`). */
  offered(): FoundingOffer;
}
export default FoundReligion;
