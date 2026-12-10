import ActiveUnit from '@civ-clone/base-player-action-active-unit/ActiveUnit';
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

// A spread from where it stands, to its own tile's city or one beside it.
const spreadFor = (unit: Unit): SpreadReligion | null =>
  ([unit.tile(), ...unit.tile().getNeighbours()]
    .flatMap((tile) => unit.actions(tile))
    .find((action) => action instanceof SpreadReligion) as
    | SpreadReligion
    | undefined) ?? null;

/**
 * A computer player's Missionary spreads their religion where it stands, if it can, and otherwise sets off for the
 *  nearest city on its own land that doesn't follow it, a step at a time, to stand beside it or in it. With nowhere to
 *  go it is left to the set's strategies.
 *
 * The step is found once for each square it stands on in a turn: asking whether this handles a unit, then acting on it,
 *  would find it twice.
 */
export class UseMissionary extends Strategy {
  private _cities: CityRegistry;
  private _landMasses: LandMassRegistry;
  private _pathFinders: PathFinderRegistry;
  private _state: ReligionState;
  private _steps = new WeakMap<
    Unit,
    { move: Move | null; tile: Tile; turn: number }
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
      unit.action(spread);

      return true;
    }

    const step = this.step(unit);

    if (step === null) {
      return false;
    }

    unit.action(step);

    return true;
  }

  // The move towards the nearest city it could spread its religion to, or null.
  private step(unit: Unit): Move | null {
    const turn = this._turn.value(),
      known = this._steps.get(unit);

    if (
      known !== undefined &&
      known.tile === unit.tile() &&
      known.turn === turn
    ) {
      return known.move;
    }

    const move = this.findStep(unit);

    this._steps.set(unit, { move, tile: unit.tile(), turn });

    return move;
  }

  private findStep(unit: Unit): Move | null {
    const religion = this._state.founded().byFounder(unit.player());

    if (religion === null) {
      return null;
    }

    const targets = missionaryTargets(
      unit.tile(),
      religion,
      this._cities,
      this._landMasses,
      this._state
    ).slice(0, PATHS_TRIED);

    for (const city of targets) {
      const path = Path.for(unit, unit.tile(), city.tile(), this._pathFinders);

      if (!path) {
        continue;
      }

      const next = path
        .entries()
        .find(
          (tile) => tile !== unit.tile() && tile.isNeighbourOf(unit.tile())
        );

      const move =
        next === undefined
          ? undefined
          : (unit
              .actions(next)
              .find((action) => action.constructor === Move) as
              | Move
              | undefined);

      if (move !== undefined) {
        return move;
      }
    }

    return null;
  }
}

export default UseMissionary;
