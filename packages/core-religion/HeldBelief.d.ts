import { BeliefType } from './Belief';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import FoundedReligion from './FoundedReligion';
/**
 * A belief a founded religion holds, chosen when it was founded. Kept beside the religion, not on it, so that a save
 *  made before religions held beliefs loads as it was.
 */
export declare class HeldBelief extends DataObject {
    static readonly transient: string[];
    private _belief;
    private _heldBeliefRegistry;
    private _religion;
    constructor(religion: FoundedReligion, belief: BeliefType, registry: HeldBeliefRegistry);
    belief(): BeliefType;
    registry(): HeldBeliefRegistry;
    religion(): FoundedReligion;
}
export declare class HeldBeliefRegistry extends EntityRegistry<HeldBelief> {
    constructor();
    /** The beliefs `religion` holds. */
    byReligion(religion: FoundedReligion): BeliefType[];
    /** Whether any religion holds `belief`. */
    isHeld(belief: BeliefType): boolean;
    /** Whether `religion` holds `belief`: false for no religion. */
    holds(religion: FoundedReligion | null, belief: BeliefType): boolean;
}
/** The beliefs each founded religion holds, saved with the game. */
export declare const heldBeliefs: import("@civ-clone/core-game/Extension").Extension<HeldBeliefRegistry>;
export default HeldBelief;
