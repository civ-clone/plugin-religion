import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import { ReligionType } from './Religion';

/**
 * A standing offer to found a religion, which the player takes when they choose (`perform`). What founding costs and
 *  does is the rules package's, handed in as `found`.
 *
 * It has no value: the renderer's worker matches what a page sends to the player's actions by the id of each one's
 *  value, and a new offer is made each time the actions are asked for. What it offers is in its keys instead, for the
 *  page to show: the religion, and what founding it costs.
 */
export class FoundReligion extends PlayerAction<undefined> {
  static readonly transient = ['_found'];

  private _cost: number;
  private _found: (player: Player, religion: ReligionType) => void;
  private _religion: ReligionType;

  constructor(
    player: Player,
    religion: ReligionType,
    cost: number,
    found: (player: Player, religion: ReligionType) => void
  ) {
    super(player, undefined);

    this._cost = cost;
    this._found = found;
    this._religion = religion;

    this.addKey('religion', 'cost');
  }

  cost(): number {
    return this._cost;
  }

  perform(): void {
    this._found(this.player(), this._religion);
  }

  religion(): ReligionType {
    return this._religion;
  }
}

export default FoundReligion;
