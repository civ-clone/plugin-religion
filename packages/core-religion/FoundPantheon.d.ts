import { BeliefType } from './Belief';
import PantheonOffer from './PantheonOffer';
import OfferId from './OfferId';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
/**
 * A standing offer to found a pantheon on one of the offered beliefs, which the player takes when they choose one
 *  (`choose`). What founding it costs and does is the rules package's, handed in as `found`.
 *
 * Its value is the offer (`PantheonOffer`), whose id stays the same for as long as the beliefs and the cost do, as a
 *  `FoundReligion`'s does. The beliefs and the cost are its keys too, for the page to show.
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
   * The id of the offer (its value's), as a key of its own: a client sends it back to take this offer. The value goes
   *  to a page only as a reference, which it can't follow to an offer made since it was last sent the whole player,
   *  as one is each time another player founds, so the id goes as a plain key too.
   */
  offer(): string;
  cost(): number;
  /** The offer it stands for, which stays in the game: its value is only the offer's id (`OfferId`). */
  offered(): PantheonOffer;
}
export default FoundPantheon;
