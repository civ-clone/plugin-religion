import { BeliefKind, BeliefType } from './Belief';
import EnhancementOffer from './EnhancementOffer';
import FoundedReligion from './FoundedReligion';
import { ReligionType } from './Religion';
import MandatoryPlayerAction from '@civ-clone/core-player/MandatoryPlayerAction';
import OfferId from './OfferId';
import Player from '@civ-clone/core-player/Player';

/**
 * A question a religion's founder must answer before their turn ends, once a unit of theirs has set out to enhance it
 *  (`EnhanceReligion`): enhance it with the beliefs chosen (`choose`), one for each of the offer's picks, or not now
 *  (`decline`), which keeps the unit. What enhancing does, and what declining keeps, are the rules package's, handed in
 *  as `enhance` and `decline`.
 *
 * Its value is the offer's id (`OfferId`), and `offer` that id too, which a client sends back to answer it, as a
 *  `ReligionOffered`'s. The offer itself is `offered()`.
 */
export class ReligionEnhancementOffered extends MandatoryPlayerAction<OfferId> {
  static readonly transient = ['_enhance', '_decline', '_offer'];

  private _offer: EnhancementOffer;

  private _decline: (player: Player) => void;
  private _enhance: (
    player: Player,
    offer: EnhancementOffer,
    beliefs: BeliefType[]
  ) => boolean;

  constructor(
    player: Player,
    offer: EnhancementOffer,
    enhance: (
      player: Player,
      offer: EnhancementOffer,
      beliefs: BeliefType[]
    ) => boolean,
    decline: (player: Player) => void
  ) {
    super(player, new OfferId(offer.id()));

    this._offer = offer;

    this._decline = decline;
    this._enhance = enhance;

    this.addKey(
      'beliefs',
      'founderBeliefs',
      'followerBeliefs',
      'enhancerBeliefs',
      'picks',
      'religionType',
      'offer'
    );
  }

  beliefs(): BeliefType[] {
    return this._offer.beliefs();
  }

  /**
   * Enhances the religion with `beliefs`, if they fill the offer's picks: whether it was enhanced. A single belief, or
   *  null, is a list of it, or of none.
   */
  choose(beliefs: BeliefType | BeliefType[] | null): boolean {
    const chosen =
      beliefs === null ? [] : Array.isArray(beliefs) ? [...beliefs] : [beliefs];

    if (!this._offer.accepts(chosen)) {
      return false;
    }

    return this._enhance(this.player(), this._offer, chosen);
  }

  /** Not now: the question is answered, and the unit is kept. */
  decline(): void {
    this._decline(this.player());
  }

  enhancerBeliefs(): BeliefType[] {
    return this._offer.beliefsOf('enhancer');
  }

  followerBeliefs(): BeliefType[] {
    return this._offer.beliefsOf('follower');
  }

  founderBeliefs(): BeliefType[] {
    return this._offer.beliefsOf('founder');
  }

  /** The offer's id, as a key of its own: see `FoundReligion#offer`. */
  offer(): string {
    return this._offer.id();
  }

  picks(): BeliefKind[] {
    return this._offer.picks();
  }

  /** The founded religion it would enhance. */
  religion(): FoundedReligion {
    return this._offer.religion();
  }

  /**
   * Which religion that is, as a key of its own: a class, which a client is sent by its name, where the founded
   *  religion would be a reference to something it is never sent.
   */
  religionType(): ReligionType {
    return this._offer.religion().religion();
  }

  /** The offer it stands for, which stays in the game: its value is only the offer's id (`OfferId`). */
  offered(): EnhancementOffer {
    return this._offer;
  }
}

export default ReligionEnhancementOffered;
