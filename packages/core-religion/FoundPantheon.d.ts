import { BeliefType } from './Belief';
import PantheonOffer from './PantheonOffer';
import OfferId from './OfferId';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
/**
 * A standing offer to found a pantheon on one of the offered beliefs, which the player takes when they choose one
 *  (`choose`). What founding it costs and does is the rules package's, handed in as `found`.
 *
 * Its value is the offer's id (`OfferId`), sent to a client as `{ offer }`, which stays the same for as long as the
 *  beliefs and the cost do, as a `FoundReligion`'s does; the offer itself is `offered()`, and stays in the game. The
 *  beliefs and the cost are its keys too, for the page to show.
 */
export declare class FoundPantheon extends PlayerAction<OfferId> {
  static readonly transient: string[];
  private _offer;
  private _found;
  constructor(
    player: Player,
    offer: PantheonOffer,
    found: (player: Player, belief: BeliefType) => boolean
  );
  beliefs(): BeliefType[];
  /** Founds the pantheon on `belief`, if it's offered: whether it was founded. */
  choose(belief: BeliefType): boolean;
  /**
   * The id of the offer, as a key of its own, which its value (`OfferId`, sent as `{ offer }`) holds too: a client sends
   *  it back to take this offer.
   */
  offer(): string;
  cost(): number;
  /** The offer it stands for, which stays in the game: its value is only the offer's id (`OfferId`). */
  offered(): PantheonOffer;
}
export default FoundPantheon;
