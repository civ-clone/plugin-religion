import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
/**
 * How many Great Prophets have been born to a player: all of them, which the names given count, and those born of their
 *  faith, which make the next dearer. A save from before this has none.
 */
export declare class ProphetsBorn extends DataObject {
  static readonly transient: string[];
  private _ofFaith;
  private _player;
  private _prophetsBornRegistry;
  private _total;
  constructor(
    player: Player,
    registry: ProphetsBornRegistry,
    total?: number,
    ofFaith?: number
  );
  add(ofFaith: boolean): void;
  ofFaith(): number;
  player(): Player;
  registry(): ProphetsBornRegistry;
  total(): number;
}
export declare class ProphetsBornRegistry extends EntityRegistry<ProphetsBorn> {
  constructor();
  /** Counts one more born to `player`, of their faith or not. */
  add(player: Player, ofFaith: boolean): void;
  /** How many have been born of `player`'s faith. */
  ofFaith(player: Player): number;
  /** How many have been born to everyone. */
  total(): number;
  private byPlayer;
}
export declare const prophetsBorn: import('@civ-clone/core-game/Extension').Extension<ProphetsBornRegistry>;
export default ProphetsBorn;
