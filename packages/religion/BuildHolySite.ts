import Action from '@civ-clone/core-unit/Action';
import HolySite from './HolySite';

/**
 * A Great Prophet builds a Holy Site on the square it stands on, at once, and is used up, as Civilization V's does.
 *  The improvement is built as any other: the rule set's `Built` rules put it on the square.
 */
export class BuildHolySite extends Action {
  perform(): void {
    new HolySite(this.from(), this.ruleRegistry());

    this.unit().destroy();
  }
}

export default BuildHolySite;
