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
 *  bend round a bay. Each step is found once for each square it stands on in a turn, as asking whether this handles a
 *  unit, then acting on it, would find it twice.
 */
export class UseMissionary extends Strategy {
  private _cities: CityRegistry;
  private _landMasses: LandMassRegistry;
  private _pathFinders: PathFinderRegistry;
  private _routes = new WeakMap<Unit, { city: City; path: Tile[] }>();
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

    return spreadFor(unit) !== null || this.step(unit) !== null;
  }

  attempt(action: PlayerAction<Unit>): boolean {
    const unit = action.value(),
      spread = spreadFor(unit);

    if (spread !== null) {
      this._routes.delete(unit);
      unit.action(spread);

      return true;
    }

    const step = this.step(unit);

    if (step === null) {
      return false;
    }

    const known = this._steps.get(unit);

    if (known !== undefined) {
      known.taken++;
    }

    unit.action(step);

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
    }

    this._routes.delete(unit);

    const targets = missionaryTargets(
      unit.tile(),
      religion,
      this._cities,
      this._landMasses,
      this._state
    ).slice(0, PATHS_TRIED);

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
