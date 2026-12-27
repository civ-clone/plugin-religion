import Action from '@civ-clone/core-unit/Action';
import ActiveUnit from '@civ-clone/base-player-action-active-unit/ActiveUnit';
import Move from '@civ-clone/base-unit-action-move/Move';
import Path from '@civ-clone/core-world-path/Path';
import { PathFinderRegistry } from '@civ-clone/core-world-path/PathFinderRegistry';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Tile from '@civ-clone/core-world/Tile';
import Turn from '@civ-clone/core-turn-based-game/Turn';
import Unit from '@civ-clone/core-unit/Unit';

// The most steps it takes in a turn: on railroads a move may cost nothing, and a turn must still end.
const STEPS_A_TURN = 30;

// How many places a path is looked for to, nearest first, before giving up for where it stands.
const PATHS_TRIED = 4;

// How many turns it leaves a place alone after finding no path to it, or after a move towards it couldn't be made: the
//  path finder may allow what the rules don't, such as a square another player's unit holds.
const BLOCKED_TURNS = 5;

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
 * A computer player's unit with something to do in or beside a city: it does it there (`act`), or walks to the first
 *  place it has a path to (`places`), or stays where it is (`stays`), and is otherwise left to the other strategies.
 *  What it does is found once for each square it stands on with the moves it has there.
 *
 * It keeps to the place it chose, and the path it found, until it's there, the place is no longer one it would go to, or
 *  one of a better kind is: choosing again at each square could turn it back and forth between two places whose paths
 *  bend round a bay (as `UseMissionary` has it).
 */
export abstract class Errand extends Strategy {
  // The places each unit leaves alone, with the turn it may try them again from.
  private _blocked = new WeakMap<Unit, Map<Tile, number>>();
  private _pathFinders: PathFinderRegistry;
  private _plans = new WeakMap<Unit, Plan>();
  // Where each unit is going, and the path it found there.
  private _routes = new WeakMap<Unit, { path: Tile[]; place: Tile }>();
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

  /** Where `unit` would go, by kind, the best kind first, and the best of each first. */
  protected abstract places(unit: Unit): Tile[][];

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

      // It took it nowhere and cost nothing, so it didn't happen: it isn't tried again here this turn, nor its way there
      //  for a few.
      if (todo === plan.move) {
        const route = this._routes.get(unit);

        if (route !== undefined) {
          this.block(unit, route.place);
        }
      }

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

  private move(unit: Unit, kinds: Tile[][]): Action | null {
    const route = this._routes.get(unit),
      blocked = this.blocked(unit);
    let tried = 0;

    for (const places of kinds) {
      if (
        route !== undefined &&
        route.place !== unit.tile() &&
        places.includes(route.place) &&
        !blocked.has(route.place)
      ) {
        const move = this.along(unit, route.path);

        if (move !== null) {
          return move;
        }
      }

      for (const place of places) {
        // The best place left is where it is.
        if (place === unit.tile()) {
          this._routes.delete(unit);

          return null;
        }

        if (blocked.has(place)) {
          continue;
        }

        if (tried++ >= PATHS_TRIED) {
          return null;
        }

        const move = this.towards(unit, place);

        if (move !== null) {
          return move;
        }

        this.block(unit, place);
      }
    }

    return null;
  }

  // Finds a path to `place`, keeps it, and gives the first step on it.
  private towards(unit: Unit, place: Tile): Move | null {
    const found = Path.for(unit, unit.tile(), place, this._pathFinders);

    if (!found) {
      return null;
    }

    const path = [
      unit.tile(),
      ...found.entries().filter((tile) => tile !== unit.tile()),
    ];

    this._routes.set(unit, { path, place });

    return this.along(unit, path);
  }

  // The next step on a path already found, from where `unit` stands on it.
  private along(unit: Unit, path: Tile[]): Move | null {
    const here = path.indexOf(unit.tile()),
      next = path[here + 1];

    if (here === -1 || next === undefined || !next.isNeighbourOf(unit.tile())) {
      return null;
    }

    return (
      (unit.actions(next).find((action) => action.constructor === Move) as
        | Move
        | undefined) ?? null
    );
  }

  private block(unit: Unit, place: Tile): void {
    this._routes.delete(unit);
    this.blocked(unit).set(place, this._turn.value() + BLOCKED_TURNS);
  }

  // The places `unit` leaves alone for now, forgetting those it may try again.
  private blocked(unit: Unit): Map<Tile, number> {
    const blocked = this._blocked.get(unit) ?? new Map<Tile, number>(),
      turn = this._turn.value();

    blocked.forEach((until, place) => {
      if (until <= turn) {
        blocked.delete(place);
      }
    });

    this._blocked.set(unit, blocked);

    return blocked;
  }
}

export default Errand;
