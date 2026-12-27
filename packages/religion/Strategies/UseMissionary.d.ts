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
 * A computer player's Missionary spreads the religion it carries where it stands, if it can, and otherwise sets off for the
 *  nearest city on its own land that doesn't follow it, to stand beside it or in it. With nowhere to go it is left to
 *  the set's strategies.
 *
 * It keeps to the city it chose, and the path it found, until it gets there, the city follows its religion or is gone,
 *  or the path is blocked: choosing again at each square could turn it back and forth between two cities whose paths
 *  bend round a bay. Each step, and each spread, is found once for each square it stands on in a turn, as asking
 *  whether this handles a unit, then acting on it, would find it twice. A move that doesn't happen isn't counted as
 *  done, and the city it was going to is left alone for a few turns, as the same path would be found again.
 *
 * A Great Prophet that hasn't spread, with hardly a city to spread to, is left to what it can only do first, if that has
 *  something for it (`leaveTo`). One that has spread, and has had nowhere to for IDLE_TURNS, is let go.
 */
export declare class UseMissionary extends Strategy {
  private _cities;
  private _idle;
  private _landMasses;
  private _leaves;
  private _pathFinders;
  private _blocked;
  private _routes;
  private _spreads;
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
  /** Leaves a Great Prophet with too few cities to spread to, that hasn't spread, wherever `other` has use for it. */
  leaveTo(other: (unit: Unit) => boolean): void;
  handles(action: PlayerAction): boolean;
  private left;
  private done;
  private spread;
  attempt(action: PlayerAction<Unit>): boolean;
  private blocked;
  private step;
  private findStep;
  private along;
  private towards;
  private moveTo;
}
export default UseMissionary;
