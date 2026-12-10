import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
/** How much faith a player has. */
export declare class FaithStore extends DataObject {
    static readonly transient: string[];
    private _faithStoreRegistry;
    private _player;
    private _value;
    constructor(player: Player, registry: FaithStoreRegistry, value?: number);
    add(value: number): void;
    player(): Player;
    registry(): FaithStoreRegistry;
    /** Takes `value` from the store, if it has that much. Returns whether it did. */
    spend(value: number): boolean;
    value(): number;
}
export declare class FaithStoreRegistry extends EntityRegistry<FaithStore> {
    constructor();
    /** The player's store, made the first time it is asked for, so a game loaded from before has one too. */
    forPlayer(player: Player): FaithStore;
}
/** Each player's faith, saved with the game. */
export declare const faithStores: import("@civ-clone/core-game/Extension").Extension<FaithStoreRegistry>;
export default FaithStore;
