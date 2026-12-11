import PantheonOffered from '@civ-clone/core-religion/PantheonOffered';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import ReligionEnhancementOffered from '@civ-clone/core-religion/ReligionEnhancementOffered';
import ReligionOffered from '@civ-clone/core-religion/ReligionOffered';
import ReligionState from '../lib/state';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Strategy from '@civ-clone/core-strategy/Strategy';

/**
 * A computer player asked whether to found a pantheon or a religion founds it, on the beliefs it wants most
 *  (`ReligionState#chooseBeliefs`), and the first religion, as `FoundPantheonNow` and `FoundReligionNow` do before each turn; or, if it can't, says not now; asked what to enhance its
 *  religion with, it answers the same way. Either way the question is answered: a computer player's turn ends at the first one no strategy answers.
 */
export class AnswerFoundingQuestion extends Strategy {
  private _state: ReligionState;

  constructor(ruleRegistry: RuleRegistry, state: ReligionState) {
    super(ruleRegistry);

    this._state = state;
  }

  handles(action: PlayerAction): boolean {
    return (
      action instanceof PantheonOffered ||
      action instanceof ReligionOffered ||
      action instanceof ReligionEnhancementOffered
    );
  }

  attempt(action: PlayerAction): boolean {
    const player = action.player();

    if (action instanceof PantheonOffered) {
      const [belief] = this._state.chooseBeliefs(
        [null],
        action.beliefs(),
        player
      );

      if (belief === undefined || !action.choose(belief)) {
        action.decline();
      }

      return true;
    }

    if (action instanceof ReligionOffered) {
      const beliefs = this._state.chooseBeliefs(
          action.picks(),
          action.beliefs(),
          player
        ),
        [religion] = action.religions();

      if (religion === undefined || !action.choose(beliefs, religion)) {
        action.decline();
      }

      return true;
    }

    if (action instanceof ReligionEnhancementOffered) {
      if (
        !action.choose(
          this._state.chooseBeliefs(action.picks(), action.beliefs(), player)
        )
      ) {
        action.decline();
      }

      return true;
    }

    return false;
  }
}

export default AnswerFoundingQuestion;
