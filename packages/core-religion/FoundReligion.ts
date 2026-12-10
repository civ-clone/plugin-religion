import FoundingOffer from './FoundingOffer';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import { ReligionType } from './Religion';

/**
 * A standing offer to found a religion, which the player takes when they choose (`perform`). What founding costs and
 *  does is the rules package's, handed in as `found`.
 *
 * Its value is the offer (`FoundingOffer`), whose id stays the same for as long as the religion and the cost do: the
 *  renderer's worker matches what a page sends to the player's actions by the id of each one's value, and a page keeps
 *  an action it was sent until one with another value replaces it. The religion and the cost are its keys too, for the
 *  page to show.
 */
export class FoundReligion extends PlayerAction<FoundingOffer> {
  static readonly transient = ['_found'];

  private _found: (player: Player, religion: ReligionType) => void;

  constructor(
    player: Player,
    offer: FoundingOffer,
    found: (player: Player, religion: ReligionType) => void
  ) {
    super(player, offer);

    this._found = found;

    this.addKey('religion', 'cost');
  }

  cost(): number {
    return this.value().cost();
  }

  perform(): void {
    this._found(this.player(), this.value().religion());
  }

  religion(): ReligionType {
    return this.value().religion();
  }
}

export default FoundReligion;
