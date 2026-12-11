import PlayerAction from '@civ-clone/core-player/PlayerAction';
import ReligionState from '../lib/state';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Strategy from '@civ-clone/core-strategy/Strategy';
/**
 * A computer player asked whether to found a pantheon or a religion founds it, on the beliefs it wants most
 *  (`ReligionState#chooseBeliefs`), and the first religion, as `FoundPantheonNow` and `FoundReligionNow` do before each turn; or, if it can't, says not now; asked what to enhance its
 *  religion with, it answers the same way. Either way the question is answered: a computer player's turn ends at the first one no strategy answers.
 */
export declare class AnswerFoundingQuestion extends Strategy {
  private _state;
  constructor(ruleRegistry: RuleRegistry, state: ReligionState);
  handles(action: PlayerAction): boolean;
  attempt(action: PlayerAction): boolean;
}
export default AnswerFoundingQuestion;
