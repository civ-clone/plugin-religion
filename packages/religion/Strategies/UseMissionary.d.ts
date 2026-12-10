import { CityRegistry } from '@civ-clone/core-city/CityRegistry';
import { LandMassRegistry } from '@civ-clone/core-world/LandMassRegistry';
import { PathFinderRegistry } from '@civ-clone/core-world-path/PathFinderRegistry';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import ReligionState from '../lib/state';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Turn from '@civ-clone/core-turn-based-game/Turn';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * A computer player's Missionary spreads their religion where it stands, if it can, and otherwise sets off for the
 *  nearest city on its own land that doesn't follow it, a step at a time, to stand beside it or in it. With nowhere to
 *  go it is left to the set's strategies.
 *
 * The step is found once for each square it stands on in a turn: asking whether this handles a unit, then acting on it,
 *  would find it twice.
 */
export declare class UseMissionary extends Strategy {
  private _cities;
  private _landMasses;
  private _pathFinders;
  private _state;
  private _steps;
  private _turn;
  constructor(
    ruleRegistry: RuleRegistry,
    cities: CityRegistry,
    landMasses: LandMassRegistry,
    pathFinders: PathFinderRegistry,
    turn: Turn,
    state: ReligionState
  );
  handles(action: PlayerAction): boolean;
  attempt(action: PlayerAction<Unit>): boolean;
  private step;
  private findStep;
}
export default UseMissionary;
