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
 * A computer player's Great Prophet that hasn't spread its religion goes to a holy city of another's that its player has
 *  taken, on its land, and extinguishes it: after enhancing its own religion, and before spreading it, which would leave
 *  it unable to. So it waits a while where its way is blocked.
 */
export declare class ExtinguishHolyCity extends Errand {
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
  protected waits(): boolean;
  protected places(unit: Unit): Tile[][];
}
export default ExtinguishHolyCity;
