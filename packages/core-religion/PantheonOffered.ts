import { BeliefType } from './Belief';
import MandatoryPlayerAction from '@civ-clone/core-player/MandatoryPlayerAction';
import PantheonOffer from './PantheonOffer';
import Player from '@civ-clone/core-player/Player';

/**
 * The first time a player can found a pantheon, a question they must answer before their turn ends: found it on one of
 *  the offered beliefs (`choose`), or not now (`decline`), after which it stands as a `FoundPantheon` they can take
 *  later. What founding costs and does, and what declining keeps, are the rules package's, handed in as `found` and
 *  `decline`.
 *
 * Its value is the offer, as a `FoundPantheon`'s is, and `offer` its id, which a client sends back to answer it.
 */
export class PantheonOffered extends MandatoryPlayerAction<PantheonOffer> {
  static readonly transient = ['_found', '_decline'];

  private _decline: (player: Player) => void;
  private _found: (player: Player, belief: BeliefType) => boolean;

  constructor(
    player: Player,
    offer: PantheonOffer,
    found: (player: Player, belief: BeliefType) => boolean,
    decline: (player: Player) => void
  ) {
    super(player, offer);

    this._decline = decline;
    this._found = found;

    this.addKey('beliefs', 'cost', 'offer');
  }

  beliefs(): BeliefType[] {
    return this.value().beliefs();
  }

  /** Founds the pantheon on `belief`, if it's offered: whether it was founded. */
  choose(belief: BeliefType): boolean {
    return (
      this.value().beliefs().includes(belief) &&
      this._found(this.player(), belief)
    );
  }

  cost(): number {
    return this.value().cost();
  }

  /** Not now: the question is answered, and the offer stands for later. */
  decline(): void {
    this._decline(this.player());
  }

  /** The offer's id, as a key of its own: see `FoundPantheon#offer`. */
  offer(): string {
    return this.value().id();
  }
}

export default PantheonOffered;
