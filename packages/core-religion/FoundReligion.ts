import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import { ReligionType } from './Religion';

/**
 * A standing offer to found a religion, `value()` the one that would be founded, which the player takes when they
 *  choose (`perform`). What founding costs and does is the rules package's, handed in as `found`.
 */
export class FoundReligion extends PlayerAction<ReligionType> {
  static readonly transient = ['_found'];

  private _found: (player: Player, religion: ReligionType) => void;

  constructor(
    player: Player,
    religion: ReligionType,
    found: (player: Player, religion: ReligionType) => void
  ) {
    super(player, religion);

    this._found = found;
  }

  perform(): void {
    this._found(this.player(), this.value());
  }
}

export default FoundReligion;
