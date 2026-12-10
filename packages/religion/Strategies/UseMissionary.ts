import ActiveUnit from '@civ-clone/base-player-action-active-unit/ActiveUnit';
import City from '@civ-clone/core-city/City';
import { CityRegistry } from '@civ-clone/core-city/CityRegistry';
import { LandMassRegistry } from '@civ-clone/core-world/LandMassRegistry';
import Missionary from '../Missionary';
import Move from '@civ-clone/base-unit-action-move/Move';
import Path from '@civ-clone/core-world-path/Path';
import { PathFinderRegistry } from '@civ-clone/core-world-path/PathFinderRegistry';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import ReligionState from '../lib/state';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import SpreadReligion from '@civ-clone/core-religion/SpreadReligion';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Tile from '@civ-clone/core-world/Tile';
import Turn from '@civ-clone/core-turn-based-game/Turn';
import Unit from '@civ-clone/core-unit/Unit';
import { missionaryTargets } from '../lib/targets';

// How many of the nearest cities a Missionary looks for a path to.
const PATHS_TRIED = 3;

// The most steps it takes in a turn: on railroads a move may cost nothing, and a turn must still end.
const STEPS_A_TURN = 30;

// A spread from where it stands, to its own tile's city or one beside it.
const spreadFor = (unit: Unit): SpreadReligion | null =>
  ([unit.tile(), ...unit.tile().getNeighbours()]
    .flatMap((tile) => unit.actions(tile))
    .find((action) => action instanceof SpreadReligion) as
    | SpreadReligion
    | undefined) ?? null;

/**
 * A computer player's Missionary spreads their religion where it stands, if it can, and otherwise sets off for the
 *  nearest city on its own land that doesn't follow it, to stand beside it or in it. With nowhere to go it is left to
 *  the set's strategies.
 *
 * It keeps to the city it chose, and the path it found, until it gets there, the city follows its religion or is gone,
 *  or the path is blocked: choosing again at each square could turn it back and forth between two cities whose paths
 *  bend round a bay. Each step, and each spread, is found once for each square it stands on in a turn, as asking
 *  whether this handles a unit, then acting on it, would find it twice. A move that doesn't happen isn't counted as
 *  done.
 */
export class UseMissionary extends Strategy {
  private _cities: CityRegistry;
  private _landMasses: LandMassRegistry;
  private _pathFinders: PathFinderRegistry;
  private _routes = new WeakMap<Unit, { city: City; path: Tile[] }>();
  // The spread found where the unit stands, with the moves it had: `handles` finds it, and `attempt` uses it.
  private _spreads = new WeakMap<
    Unit,
    { moves: number; spread: SpreadReligion | null; tile: Tile; turn: number }
  >();
  private _state: ReligionState;
  private _steps = new WeakMap<
    Unit,
    { move: Move | null; tile: Tile; turn: number; taken: number }
  >();
  private _turn: Turn;

  constructor(
    ruleRegistry: RuleRegistry,
    cities: CityRegistry,
    landMasses: LandMassRegistry,
    pathFinders: PathFinderRegistry,
    turn: Turn,
    state: ReligionState
  ) {
    super(ruleRegistry);

    this._cities = cities;
    this._landMasses = landMasses;
    this._pathFinders = pathFinders;
    this._state = state;
    this._turn = turn;
  }

  handles(action: PlayerAction): boolean {
    if (
      !(action instanceof ActiveUnit && action.value() instanceof Missionary)
    ) {
      return false;
    }

    const unit = action.value() as Unit;

    return this.spread(unit) !== null || this.step(unit) !== null;
  }

  // A spread from where it stands, found once for each square and the moves it has there.
  private spread(unit: Unit): SpreadReligion | null {
    const turn = this._turn.value(),
      moves = unit.moves().value(),
      known = this._spreads.get(unit);

    if (
      known !== undefined &&
      known.turn === turn &&
      known.tile === unit.tile() &&
      known.moves === moves
    ) {
      return known.spread;
    }

    const spread = spreadFor(unit);

    this._spreads.set(unit, { moves, spread, tile: unit.tile(), turn });

    return spread;
  }

  attempt(action: PlayerAction<Unit>): boolean {
    const unit = action.value(),
      spread = this.spread(unit);

    if (spread !== null) {
      this._routes.delete(unit);
      unit.action(spread);

      return true;
    }

    const step = this.step(unit);

    if (step === null) {
      return false;
    }

    const known = this._steps.get(unit),
      from = unit.tile(),
      moves = unit.moves().value();

    if (known !== undefined) {
      known.taken++;
    }

    unit.action(step);

    // A move that took it nowhere and cost nothing didn't happen: its route is dropped, and it's left to the set's
    //  strategies this turn on this square, rather than being asked to make the same move again.
    if (
      !unit.destroyed() &&
      unit.tile() === from &&
      unit.moves().value() >= moves
    ) {
      this._routes.delete(unit);

      if (known !== undefined) {
        known.move = null;
      }

      return false;
    }

    return true;
  }

  // The move towards the city it is going to, or null.
  private step(unit: Unit): Move | null {
    const turn = this._turn.value(),
      known = this._steps.get(unit),
      taken = known?.turn === turn ? known.taken : 0;

    if (known?.turn === turn && known.tile === unit.tile()) {
      return known.move;
    }

    const move = taken >= STEPS_A_TURN ? null : this.findStep(unit);

    this._steps.set(unit, { move, tile: unit.tile(), turn, taken });

    return move;
  }

  private findStep(unit: Unit): Move | null {
    const religion = this._state.founded().byFounder(unit.player());

    if (religion === null) {
      this._routes.delete(unit);

      return null;
    }

    const route = this._routes.get(unit);
    let tried: City | null = null;

    if (
      route !== undefined &&
      !route.city.destroyed() &&
      this._state.majority(route.city) !== religion
    ) {
      const move =
        this.along(unit, route.path) ?? this.towards(unit, route.city);

      if (move !== null) {
        return move;
      }

      // Its city has no path now: not searched again below.
      tried = route.city;
    }

    this._routes.delete(unit);

    const targets = missionaryTargets(
      unit.tile(),
      religion,
      this._cities,
      this._landMasses,
      this._state
    )
      .filter((city) => city !== tried)
      .slice(0, PATHS_TRIED);

    for (const city of targets) {
      const move = this.towards(unit, city);

      if (move !== null) {
        return move;
      }
    }

    return null;
  }

  // The next step on a path already found, from where the unit stands on it.
  private along(unit: Unit, path: Tile[]): Move | null {
    const here = path.indexOf(unit.tile());

    if (here === -1 || here === path.length - 1) {
      return null;
    }

    return this.moveTo(unit, path[here + 1]);
  }

  // Finds a path to the city, keeps it, and gives the first step on it.
  private towards(unit: Unit, city: City): Move | null {
    const path = Path.for(unit, unit.tile(), city.tile(), this._pathFinders);

    if (!path) {
      return null;
    }

    const tiles = [
      unit.tile(),
      ...path.entries().filter((tile) => tile !== unit.tile()),
    ];

    this._routes.set(unit, { city, path: tiles });

    return this.along(unit, tiles);
  }

  private moveTo(unit: Unit, tile: Tile): Move | null {
    if (!tile.isNeighbourOf(unit.tile())) {
      return null;
    }

    return (
      (unit.actions(tile).find((action) => action.constructor === Move) as
        | Move
        | undefined) ?? null
    );
  }
}

export default UseMissionary;
