import { BeliefType } from './Belief';
import MandatoryPlayerAction from '@civ-clone/core-player/MandatoryPlayerAction';
import PantheonOffer from './PantheonOffer';
import OfferId from './OfferId';
import Player from '@civ-clone/core-player/Player';
/**
 * The first time a player can found a pantheon, a question they must answer before their turn ends: found it on one of
 *  the offered beliefs (`choose`), or not now (`decline`), after which it stands as a `FoundPantheon` they can take
 *  later. What founding costs and does, and what declining keeps, are the rules package's, handed in as `found` and
 *  `decline`.
 *
 * Its value is the offer's id (`OfferId`), as a `FoundPantheon`'s is, and `offer` that id too, which a client sends
 *  back to answer it. The offer itself is `offered()`.
 */
export declare class PantheonOffered extends MandatoryPlayerAction<OfferId> {
  static readonly transient: string[];
  private _offer;
  private _decline;
  private _found;
  constructor(
    player: Player,
    offer: PantheonOffer,
    found: (player: Player, belief: BeliefType) => boolean,
    decline: (player: Player) => void
  );
  beliefs(): BeliefType[];
  /** Founds the pantheon on `belief`, if it's offered: whether it was founded. */
  choose(belief: BeliefType): boolean;
  cost(): number;
  /** Not now: the question is answered, and the offer stands for later. */
  decline(): void;
  /** The offer's id, as a key of its own: see `FoundPantheon#offer`. */
  offer(): string;
  /** The offer it stands for, which stays in the game: its value is only the offer's id (`OfferId`). */
  offered(): PantheonOffer;
}
export default PantheonOffered;
