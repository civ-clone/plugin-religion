import ActiveUnit from '@civ-clone/base-player-action-active-unit/ActiveUnit';
import City from '@civ-clone/core-city/City';
import { CityRegistry } from '@civ-clone/core-city/CityRegistry';
import Missionary from '../Missionary';
import Move from '@civ-clone/base-unit-action-move/Move';
import Path from '@civ-clone/core-world-path/Path';
import { PathFinderRegistry } from '@civ-clone/core-world-path/PathFinderRegistry';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import ReligionState from '../lib/state';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import SpreadReligion from '@civ-clone/core-religion/SpreadReligion';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Unit from '@civ-clone/core-unit/Unit';

// How far a Missionary looks for a city.
const SEARCH_DISTANCE = 30;

// A spread from where it stands, to its own tile's city or one beside it.
const spreadFor = (unit: Unit): SpreadReligion | null =>
  ([unit.tile(), ...unit.tile().getNeighbours()]
    .flatMap((tile) => unit.actions(tile))
    .find((action) => action instanceof SpreadReligion) as
    | SpreadReligion
    | undefined) ?? null;

/**
 * A computer player's Missionary spreads their religion where it stands, if it can, and otherwise sets off for the
 *  nearest city that doesn't follow it, a step at a time, to stand beside it or in it. With nowhere to go it is left to
 *  the set's strategies.
 */
export class UseMissionary extends Strategy {
  private _cities: CityRegistry;
  private _pathFinders: PathFinderRegistry;
  private _state: ReligionState;

  constructor(
    ruleRegistry: RuleRegistry,
    cities: CityRegistry,
    pathFinders: PathFinderRegistry,
    state: ReligionState
  ) {
    super(ruleRegistry);

    this._cities = cities;
    this._pathFinders = pathFinders;
    this._state = state;
  }

  handles(action: PlayerAction): boolean {
    return (
      action instanceof ActiveUnit &&
      action.value() instanceof Missionary &&
      (spreadFor(action.value()) !== null || this.step(action.value()) !== null)
    );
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
    const religion = this._state.founded().byFounder(unit.player());

    if (religion === null) {
      return null;
    }

    const targets = this._cities
      .entries()
      .filter(
        (city: City): boolean =>
          !city.destroyed() &&
          this._state.majority(city) !== religion &&
          city.tile().distanceFrom(unit.tile()) <= SEARCH_DISTANCE
      )
      .sort(
        (a, b) =>
          a.tile().distanceFrom(unit.tile()) -
          b.tile().distanceFrom(unit.tile())
      )
      // A path is costly to find: the nearest few are enough.
      .slice(0, 3);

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
