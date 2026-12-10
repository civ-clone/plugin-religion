import BeforeTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import ReligionState from '../lib/state';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Strategy from '@civ-clone/core-strategy/Strategy';

/**
 * A computer player founds a pantheon as soon as they can, on the first belief left to them, in the order the beliefs
 *  are offered. As founding a religion is, a pantheon is a standing offer, which this looks for before each turn, in
 *  the religion's own state.
 */
export class FoundPantheonNow extends Strategy {
  private _state: ReligionState;

  constructor(ruleRegistry: RuleRegistry, state: ReligionState) {
    super(ruleRegistry);

    this._state = state;
  }

  handles(action: PlayerAction): boolean {
    return (
      action instanceof BeforeTurn &&
      this._state.pantheonBeliefsFor(action.player()) !== null
    );
  }

  attempt(action: PlayerAction): boolean {
    if (!(action instanceof BeforeTurn)) {
      return false;
    }

    const [belief] = this._state.pantheonBeliefsFor(action.player()) ?? [];

    return (
      belief !== undefined &&
      this._state.foundPantheon(action.player(), belief) !== null
    );
  }
}

export default FoundPantheonNow;
