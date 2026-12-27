import Action from '@civ-clone/core-unit/Action';
import { PathFinderRegistry } from '@civ-clone/core-world-path/PathFinderRegistry';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Tile from '@civ-clone/core-world/Tile';
import Turn from '@civ-clone/core-turn-based-game/Turn';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * A computer player's unit with something to do in or beside a city: it does it there (`act`), or walks to the nearest
 *  place it has a path to (`places`), or stays where it is (`stays`), and is otherwise left to the other strategies.
 *  What it does is found once for each square it stands on with the moves it has there.
 */
export declare abstract class Errand extends Strategy {
  private _pathFinders;
  private _plans;
  private _turn;
  constructor(
    ruleRegistry: RuleRegistry,
    pathFinders: PathFinderRegistry,
    turn: Turn
  );
  /** Whether `unit` is one this is for. */
  protected abstract runs(unit: Unit): boolean;
  /** What `unit` does from where it stands, if anything. */
  protected abstract act(unit: Unit): Action | null;
  /** Where `unit` would go, the best first. */
  protected abstract places(unit: Unit): Tile[];
  /** Whether `unit`, with nothing to do and nowhere to go, stays where it is. */
  protected stays(unit: Unit): boolean;
  handles(action: PlayerAction): boolean;
  attempt(action: PlayerAction<Unit>): boolean;
  private plan;
  private move;
}
export default Errand;
