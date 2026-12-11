import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
/** What a player founds: a pantheon or a religion. */
export type FoundingKind = 'pantheon' | 'religion';
/**
 * That a player has been asked whether to found a pantheon or a religion, and answered: from then on it's a standing
 *  offer (`ReligionState#asked`). Saved, so a load doesn't ask again; a save from before it was has none, and each
 *  player who can still found is asked once more.
 */
export declare class FoundingAsked extends DataObject {
  static readonly transient: string[];
  private _foundingAskedRegistry;
  private _kind;
  private _player;
  constructor(
    player: Player,
    kind: FoundingKind,
    registry: FoundingAskedRegistry
  );
  kind(): FoundingKind;
  player(): Player;
  registry(): FoundingAskedRegistry;
}
export declare class FoundingAskedRegistry extends EntityRegistry<FoundingAsked> {
  private _byPlayer;
  constructor();
  /** Whether `player` has been asked whether to found `kind`. */
  has(player: Player, kind: FoundingKind): boolean;
  /** `player` has been asked whether to found `kind`, and answered: once only. */
  add(player: Player, kind: FoundingKind): void;
}
export declare const foundingAsked: import('@civ-clone/core-game/Extension').Extension<FoundingAskedRegistry>;
export default FoundingAsked;
