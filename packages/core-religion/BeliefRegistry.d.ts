import { BeliefType } from './Belief';
/** Beliefs a game offers, in the order they're offered. A package of beliefs registers its own. */
export declare class BeliefRegistry {
    private _beliefs;
    entries(): BeliefType[];
    register(...beliefs: BeliefType[]): void;
}
/** The beliefs a pantheon can be founded on: classes, which a save names (`Pantheon#belief`). */
export declare const pantheonBeliefs: import("@civ-clone/core-game/Extension").Extension<BeliefRegistry>;
/**
 * The beliefs a religion can be founded with, held by one religion each: classes, which a save names
 *  (`HeldBelief#belief`).
 */
export declare const religionBeliefs: import("@civ-clone/core-game/Extension").Extension<BeliefRegistry>;
export default BeliefRegistry;
