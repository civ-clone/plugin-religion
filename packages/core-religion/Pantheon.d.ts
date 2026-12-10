import { BeliefType } from './Belief';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
/** A player's pantheon: the belief they founded it on, and on which turn. A player has one at most. */
export declare class Pantheon extends DataObject {
    static readonly transient: string[];
    private _belief;
    private _pantheonRegistry;
    private _player;
    private _turn;
    constructor(player: Player, belief: BeliefType, turn: number, registry: PantheonRegistry);
    belief(): BeliefType;
    player(): Player;
    registry(): PantheonRegistry;
    turn(): number;
}
export declare class PantheonRegistry extends EntityRegistry<Pantheon> {
    constructor();
    /** The belief `player`'s pantheon holds, if they have one. */
    beliefOf(player: Player): BeliefType | null;
    byBelief(belief: BeliefType): Pantheon[];
    byPlayer(player: Player): Pantheon | null;
}
/** Each player's pantheon, saved with the game. */
export declare const pantheons: import("@civ-clone/core-game/Extension").Extension<PantheonRegistry>;
export default Pantheon;
