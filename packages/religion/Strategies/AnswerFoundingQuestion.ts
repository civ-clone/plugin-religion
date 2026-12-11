import PantheonOffered from '@civ-clone/core-religion/PantheonOffered';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import ReligionOffered from '@civ-clone/core-religion/ReligionOffered';
import ReligionState from '../lib/state';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Strategy from '@civ-clone/core-strategy/Strategy';

/**
 * A computer player asked whether to found a pantheon or a religion founds it, on the first belief offered, and the
 *  first religion, as `FoundPantheonNow` and `FoundReligionNow` do before each turn; or, if it can't, says not now. Either way the
 *  question is answered: a computer player's turn ends at the first one no strategy answers.
 */
export class AnswerFoundingQuestion extends Strategy {
  private _state: ReligionState;

  constructor(ruleRegistry: RuleRegistry, state: ReligionState) {
    super(ruleRegistry);

    this._state = state;
  }

  handles(action: PlayerAction): boolean {
    return (
      action instanceof PantheonOffered || action instanceof ReligionOffered
    );
  }

  attempt(action: PlayerAction): boolean {
    if (action instanceof PantheonOffered) {
      const [belief] = action.beliefs();

      if (belief === undefined || !action.choose(belief)) {
        action.decline();
      }

      return true;
    }

    if (action instanceof ReligionOffered) {
      const [belief = null] = action.beliefs(),
        [religion] = action.religions();

      if (religion === undefined || !action.choose(belief, religion)) {
        action.decline();
      }

      return true;
    }

    return false;
  }
}

export default AnswerFoundingQuestion;
