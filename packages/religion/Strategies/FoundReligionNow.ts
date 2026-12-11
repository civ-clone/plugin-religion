import BeforeTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn';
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
export class FoundReligionNow extends Strategy {
  private _state: ReligionState;

  constructor(ruleRegistry: RuleRegistry, state: ReligionState) {
    super(ruleRegistry);

    this._state = state;
  }

  handles(action: PlayerAction): boolean {
    return (
      action instanceof BeforeTurn &&
      this._state.offerFor(action.player()) !== null
    );
  }

  attempt(action: PlayerAction): boolean {
    if (!(action instanceof BeforeTurn)) {
      return false;
    }

    const religion = this._state.offerFor(action.player()),
      beliefs = this._state.foundingChoice(action.player());

    return (
      religion !== null &&
      this._state.found(action.player(), religion, beliefs) !== null
    );
  }
}

export default FoundReligionNow;
