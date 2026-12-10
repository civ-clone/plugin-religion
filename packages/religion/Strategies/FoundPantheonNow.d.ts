import PlayerAction from '@civ-clone/core-player/PlayerAction';
import ReligionState from '../lib/state';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Strategy from '@civ-clone/core-strategy/Strategy';
/**
 * A computer player founds a pantheon as soon as they can, on the first belief left to them, in the order the beliefs
 *  are offered. As founding a religion is, a pantheon is a standing offer, which this looks for before each turn, in
 *  the religion's own state.
 */
export declare class FoundPantheonNow extends Strategy {
    private _state;
    constructor(ruleRegistry: RuleRegistry, state: ReligionState);
    handles(action: PlayerAction): boolean;
    attempt(action: PlayerAction): boolean;
}
export default FoundPantheonNow;
