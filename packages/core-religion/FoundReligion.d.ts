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
export declare class FoundReligion extends PlayerAction<undefined> {
  static readonly transient: string[];
  private _cost;
  private _found;
  private _religion;
  constructor(
    player: Player,
    religion: ReligionType,
    cost: number,
    found: (player: Player, religion: ReligionType) => void
  );
  cost(): number;
  perform(): void;
  religion(): ReligionType;
}
export default FoundReligion;
