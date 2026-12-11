import PlayerAction from '@civ-clone/core-player/PlayerAction';
import ReligionState from '../lib/state';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Strategy from '@civ-clone/core-strategy/Strategy';
/**
 * A computer player founds a religion as soon as they can: the first of those left, in the order the game has them, so a
 *  game plays out the same each time, with the beliefs it wants most of those left. Founding is a standing offer, which a
 *  computer player isn't asked about, so this looks for it before each turn: in the religion's own state, not among the
 *  player's actions, which would make every one of them to find it.
 */
export declare class FoundReligionNow extends Strategy {
  private _state;
  constructor(ruleRegistry: RuleRegistry, state: ReligionState);
  handles(action: PlayerAction): boolean;
  attempt(action: PlayerAction): boolean;
}
export default FoundReligionNow;
