import { CityRegistry } from '@civ-clone/core-city/CityRegistry';
import { PathFinderRegistry } from '@civ-clone/core-world-path/PathFinderRegistry';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import ReligionState from '../lib/state';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * A computer player's Missionary spreads their religion where it stands, if it can, and otherwise sets off for the
 *  nearest city that doesn't follow it, a step at a time, to stand beside it or in it. With nowhere to go it is left to
 *  the set's strategies.
 */
export declare class UseMissionary extends Strategy {
  private _cities;
  private _pathFinders;
  private _state;
  constructor(
    ruleRegistry: RuleRegistry,
    cities: CityRegistry,
    pathFinders: PathFinderRegistry,
    state: ReligionState
  );
  handles(action: PlayerAction): boolean;
  attempt(action: PlayerAction<Unit>): boolean;
  private step;
}
export default UseMissionary;
