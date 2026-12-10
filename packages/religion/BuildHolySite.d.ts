import Action from '@civ-clone/core-unit/Action';
/**
 * A Great Prophet builds a Holy Site on the square it stands on, at once, and is used up, as Civilization V's does.
 *  The improvement is built as any other: the rule set's `Built` rules put it on the square.
 */
export declare class BuildHolySite extends Action {
    perform(): void;
}
export default BuildHolySite;
