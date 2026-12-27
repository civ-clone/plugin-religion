import Action from '@civ-clone/core-unit/Action';
import ActiveUnit from '@civ-clone/base-player-action-active-unit/ActiveUnit';
import { PathFinderRegistry } from '@civ-clone/core-world-path/PathFinderRegistry';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Tile from '@civ-clone/core-world/Tile';
import Turn from '@civ-clone/core-turn-based-game/Turn';
import Unit from '@civ-clone/core-unit/Unit';
import stepTowards from '../lib/stepTowards';

// The most steps it takes in a turn: on railroads a move may cost nothing, and a turn must still end.
const STEPS_A_TURN = 30;

// How many places a path is looked for to, nearest first, before giving up for where it stands.
const PATHS_TRIED = 4;

/** What a unit does where it stands, with the moves it has, this turn. */
type Plan = {
  act: Action | null;
  move: Action | null;
  moves: number;
  stay: boolean;
  taken: number;
  tile: Tile;
  turn: number;
};

/**
 * A computer player's unit with something to do in or beside a city: it does it there (`act`), or walks to the nearest
 *  place it has a path to (`places`), or stays where it is (`stays`), and is otherwise left to the other strategies.
 *  What it does is found once for each square it stands on with the moves it has there.
 */
export abstract class Errand extends Strategy {
  private _pathFinders: PathFinderRegistry;
  private _plans = new WeakMap<Unit, Plan>();
  private _turn: Turn;

  constructor(
    ruleRegistry: RuleRegistry,
    pathFinders: PathFinderRegistry,
    turn: Turn
  ) {
    super(ruleRegistry);

    this._pathFinders = pathFinders;
    this._turn = turn;
  }

  /** Whether `unit` is one this is for. */
  protected abstract runs(unit: Unit): boolean;

  /** What `unit` does from where it stands, if anything. */
  protected abstract act(unit: Unit): Action | null;

  /** Where `unit` would go, the best first. */
  protected abstract places(unit: Unit): Tile[];

  /** Whether `unit`, with nothing to do and nowhere to go, stays where it is. */
  protected stays(unit: Unit): boolean {
    return false;
  }

  handles(action: PlayerAction): boolean {
    if (!(action instanceof ActiveUnit)) {
      return false;
    }

    const unit = action.value() as Unit;

    if (!this.runs(unit)) {
      return false;
    }

    const plan = this.plan(unit);

    return plan.act !== null || plan.move !== null || plan.stay;
  }

  attempt(action: PlayerAction<Unit>): boolean {
    const unit = action.value(),
      plan = this.plan(unit),
      todo = plan.act ?? plan.move;

    if (todo !== null) {
      const from = unit.tile(),
        moves = unit.moves().value();

      unit.action(todo);

      if (
        unit.destroyed() ||
        unit.tile() !== from ||
        unit.moves().value() < moves
      ) {
        plan.taken++;

        return true;
      }

      // It took it nowhere and cost nothing, so it didn't happen: it isn't tried again here this turn.
      plan.act = plan.move = null;
    }

    if (!plan.stay) {
      return false;
    }

    // No orders, as a unit is given to pass its turn.
    unit.moves().set(0);

    return true;
  }

  private plan(unit: Unit): Plan {
    const turn = this._turn.value(),
      tile = unit.tile(),
      moves = unit.moves().value(),
      known = this._plans.get(unit),
      taken = known?.turn === turn ? known.taken : 0;

    if (
      known !== undefined &&
      known.turn === turn &&
      known.tile === tile &&
      known.moves === moves
    ) {
      return known;
    }

    const act = this.act(unit),
      plan: Plan = {
        act,
        move:
          act === null && taken < STEPS_A_TURN
            ? this.move(unit, this.places(unit))
            : null,
        moves,
        stay: this.stays(unit),
        taken,
        tile,
        turn,
      };

    this._plans.set(unit, plan);

    return plan;
  }

  private move(unit: Unit, places: Tile[]): Action | null {
    for (const place of places.slice(0, PATHS_TRIED)) {
      // The best place left is where it is.
      if (place === unit.tile()) {
        return null;
      }

      const move = stepTowards(unit, place, this._pathFinders);

      if (move !== null) {
        return move;
      }
    }

    return null;
  }
}

export default Errand;
