import Action from '@civ-clone/core-unit/Action';
import Errand from './Errand';
import { LandMassRegistry } from '@civ-clone/core-world/LandMassRegistry';
import { PathFinderRegistry } from '@civ-clone/core-world-path/PathFinderRegistry';
import ReligionState from '../lib/state';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Tile from '@civ-clone/core-world/Tile';
import Turn from '@civ-clone/core-turn-based-game/Turn';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * A computer player's Inquisitor removes other religions from the nearest of their cities on its land that is worth it
 *  (`ReligionState#worthCleansing`), and with none that is, or that it can reach, stands guard: in their holy city, or else in the nearest of their
 *  cities following its religion, that no other Inquisitor of theirs guards. One of another's religion than the one they
 *  founded, which would remove their own, is left to the set's strategies.
 */
export declare class UseInquisitor extends Errand {
  private _landMasses;
  private _state;
  constructor(
    ruleRegistry: RuleRegistry,
    landMasses: LandMassRegistry,
    pathFinders: PathFinderRegistry,
    turn: Turn,
    state: ReligionState
  );
  protected runs(unit: Unit): boolean;
  protected act(unit: Unit): Action | null;
  protected places(unit: Unit): Tile[][];
  protected stays(unit: Unit): boolean;
  private posts;
  private cities;
}
export default UseInquisitor;
