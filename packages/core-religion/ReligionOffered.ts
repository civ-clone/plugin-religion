import { BeliefType } from './Belief';
import FoundingOffer from './FoundingOffer';
import MandatoryPlayerAction from '@civ-clone/core-player/MandatoryPlayerAction';
import Player from '@civ-clone/core-player/Player';
import { ReligionType } from './Religion';

/**
 * The first time a player can found a religion, a question they must answer before their turn ends: found one (`choose`,
 *  with one of the offered religions and one of the offered beliefs, or none where none are), or not now (`decline`), after which it stands as a
 *  `FoundReligion` they can take later. What founding costs and does, and what declining keeps, are the rules
 *  package's, handed in as `found` and `decline`.
 *
 * Its value is the offer, as a `FoundReligion`'s is, and `offer` its id, which a client sends back to answer it.
 */
export class ReligionOffered extends MandatoryPlayerAction<FoundingOffer> {
  static readonly transient = ['_found', '_decline'];

  private _decline: (player: Player) => void;
  private _found: (
    player: Player,
    religion: ReligionType,
    belief: BeliefType | null
  ) => boolean;

  constructor(
    player: Player,
    offer: FoundingOffer,
    found: (
      player: Player,
      religion: ReligionType,
      belief: BeliefType | null
    ) => boolean,
    decline: (player: Player) => void
  ) {
    super(player, offer);

    this._decline = decline;
    this._found = found;

    this.addKey('beliefs', 'religions', 'cost', 'offer');
  }

  beliefs(): BeliefType[] {
    return this.value().beliefs();
  }

  /**
   * Founds `religion`, one of those offered, with `belief`, if it's offered, or with none where none are: whether it was
   *  founded. Where beliefs are offered, one must be chosen. With no religion named, the first offered.
   */
  choose(
    belief: BeliefType | null,
    religion: ReligionType = this.value().religion()
  ): boolean {
    const offered = this.value().beliefs();

    if (
      !this.value().religions().includes(religion) ||
      (belief === null ? offered.length > 0 : !offered.includes(belief))
    ) {
      return false;
    }

    return this._found(this.player(), religion, belief);
  }

  cost(): number {
    return this.value().cost();
  }

  /** Not now: the question is answered, and the offer stands for later. */
  decline(): void {
    this._decline(this.player());
  }

  /** The offer's id, as a key of its own: see `FoundReligion#offer`. */
  offer(): string {
    return this.value().id();
  }

  /**
   * The first religion offered.
   *
   * @deprecated The player chooses among every religion offered: see `religions`.
   */
  religion(): ReligionType {
    return this.value().religion();
  }

  /**
   * The religions the player may choose from, as a key of its own, as `offer` is: the page can't follow the value to an
   *  offer made since it was last sent the whole player.
   */
  religions(): ReligionType[] {
    return this.value().religions();
  }
}

export default ReligionOffered;
