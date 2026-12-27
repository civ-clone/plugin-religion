import Action from '@civ-clone/core-unit/Action';
import { PathFinderRegistry } from '@civ-clone/core-world-path/PathFinderRegistry';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Tile from '@civ-clone/core-world/Tile';
import Turn from '@civ-clone/core-turn-based-game/Turn';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * A computer player's unit with something to do in or beside a city: it does it there (`act`), or walks to the first
 *  place it has a path to (`places`), or stays where it is (`stays`), and is otherwise left to the other strategies.
 *  What it does is found once for each square it stands on with the moves it has there.
 *
 * It keeps to the place it chose, and the path it found, until it's there, the place is no longer one it would go to, or
 *  one of a better kind is: choosing again at each square could turn it back and forth between two places whose paths
 *  bend round a bay (as `UseMissionary` has it).
 */
export declare abstract class Errand extends Strategy {
  private _blocked;
  private _pathFinders;
  private _plans;
  private _routes;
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
  /** Where `unit` would go, by kind, the best kind first, and the best of each first. */
  protected abstract places(unit: Unit): Tile[][];
  /** Whether `unit`, with nothing to do and nowhere to go, stays where it is. */
  protected stays(unit: Unit): boolean;
  /** Whether `unit` waits where it is for a way to somewhere it would go, for a while, rather than doing anything else. */
  protected waits(unit: Unit): boolean;
  handles(action: PlayerAction): boolean;
  attempt(action: PlayerAction<Unit>): boolean;
  private plan;
  private move;
  private towards;
  private along;
  private block;
  private isBlocked;
  private staying;
}
export default Errand;
