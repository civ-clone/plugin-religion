import { LandMassRegistry } from '@civ-clone/core-world/LandMassRegistry';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import ReligionState from '../lib/state';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Strategy from '@civ-clone/core-strategy/Strategy';
/**
 * A computer player who founded a religion buys an Inquisitor of it with faith: one for each of their cities worth
 *  removing other religions from (`ReligionState#worthCleansing`), and one to guard their holy city once another religion's
 *  Missionary or Great Prophet has spread it in any of their cities, up to INQUISITORS_AT_ONCE. In a city on the same
 *  land as the one it's for, unless one they have there already goes to it.
 *
 * None while they save for the Great Prophet that ends a holy city they've taken (`ReligionState#savingForProphet`).
 */
export declare class BuyInquisitor extends Strategy {
  #private;
  private _landMasses;
  private _state;
  constructor(
    ruleRegistry: RuleRegistry,
    landMasses: LandMassRegistry,
    state: ReligionState
  );
  handles(action: PlayerAction): boolean;
  attempt(action: PlayerAction): boolean;
}
export default BuyInquisitor;
