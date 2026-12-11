import { BeliefKind, BeliefType } from './Belief';
import EnhancementOffer from './EnhancementOffer';
import FoundedReligion from './FoundedReligion';
import MandatoryPlayerAction from '@civ-clone/core-player/MandatoryPlayerAction';
import Player from '@civ-clone/core-player/Player';
/**
 * A question a religion's founder must answer before their turn ends, once a unit of theirs has set out to enhance it
 *  (`EnhanceReligion`): enhance it with the beliefs chosen (`choose`), one for each of the offer's picks, or not now
 *  (`decline`), which keeps the unit. What enhancing does, and what declining keeps, are the rules package's, handed in
 *  as `enhance` and `decline`.
 *
 * Its value is the offer, and `offer` its id, which a client sends back to answer it, as a `ReligionOffered`'s.
 */
export declare class ReligionEnhancementOffered extends MandatoryPlayerAction<EnhancementOffer> {
  static readonly transient: string[];
  private _decline;
  private _enhance;
  constructor(
    player: Player,
    offer: EnhancementOffer,
    enhance: (
      player: Player,
      offer: EnhancementOffer,
      beliefs: BeliefType[]
    ) => boolean,
    decline: (player: Player) => void
  );
  beliefs(): BeliefType[];
  /**
   * Enhances the religion with `beliefs`, if they fill the offer's picks: whether it was enhanced. A single belief, or
   *  null, is a list of it, or of none.
   */
  choose(beliefs: BeliefType | BeliefType[] | null): boolean;
  /** Not now: the question is answered, and the unit is kept. */
  decline(): void;
  enhancerBeliefs(): BeliefType[];
  followerBeliefs(): BeliefType[];
  founderBeliefs(): BeliefType[];
  /** The offer's id, as a key of its own: see `FoundReligion#offer`. */
  offer(): string;
  picks(): BeliefKind[];
  /** The founded religion it would enhance, as a key of its own. */
  religion(): FoundedReligion;
}
export default ReligionEnhancementOffered;
