import ActiveUnit from '@civ-clone/base-player-action-active-unit/ActiveUnit';
import BuildHolySite from '../BuildHolySite';
import { CityRegistry } from '@civ-clone/core-city/CityRegistry';
import GreatProphet from '../GreatProphet';
import { LandMassRegistry } from '@civ-clone/core-world/LandMassRegistry';
import Move from '@civ-clone/base-unit-action-move/Move';
import Path from '@civ-clone/core-world-path/Path';
import { PathFinderRegistry } from '@civ-clone/core-world-path/PathFinderRegistry';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import ReligionState from '../lib/state';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import SpreadReligion from '@civ-clone/core-religion/SpreadReligion';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Tile from '@civ-clone/core-world/Tile';
import Turn from '@civ-clone/core-turn-based-game/Turn';
import Unit from '@civ-clone/core-unit/Unit';
import { missionaryTargets } from '../lib/targets';

// How many of the nearest squares it looks for a path to.
const PATHS_TRIED = 3;

// The most steps it takes in a turn: on railroads a move may cost nothing, and a turn must still end.
const STEPS_A_TURN = 30;

/** What the Great Prophet does where it stands, with the moves it has, this turn. */
type Plan = {
  build: BuildHolySite | null;
  move: Move | null;
  moves: number;
  taken: number;
  tile: Tile;
  turn: number;
};

/**
 * A computer player's Great Prophet with no city on its land left to spread its religion to builds a Holy Site: where
 *  it stands, if it may, or else on the nearest square one of its player's cities can work that it can walk to. While
 *  it has a city to spread to, `UseMissionary` has it spread, as a Great Prophet's first use is its religion.
 *
 * What it does is found once for each square it stands on with the moves it has there, as asking whether this handles
 *  a unit, then acting on it, would find it twice. A move that doesn't happen leaves it to the set's strategies for
 *  the rest of the turn there.
 */
export class PlaceHolySite extends Strategy {
  private _allowed: (player: Player, tile: Tile) => boolean;
  private _cities: CityRegistry;
  private _landMasses: LandMassRegistry;
  private _pathFinders: PathFinderRegistry;
  private _plans = new WeakMap<Unit, Plan>();
  private _state: ReligionState;
  private _turn: Turn;

  constructor(
    ruleRegistry: RuleRegistry,
    cities: CityRegistry,
    landMasses: LandMassRegistry,
    pathFinders: PathFinderRegistry,
    turn: Turn,
    state: ReligionState,
    allowed: (player: Player, tile: Tile) => boolean
  ) {
    super(ruleRegistry);

    this._allowed = allowed;
    this._cities = cities;
    this._landMasses = landMasses;
    this._pathFinders = pathFinders;
    this._state = state;
    this._turn = turn;
  }

  handles(action: PlayerAction): boolean {
    if (
      !(action instanceof ActiveUnit && action.value() instanceof GreatProphet)
    ) {
      return false;
    }

    const plan = this.plan(action.value() as Unit);

    return plan.build !== null || plan.move !== null;
  }

  attempt(action: PlayerAction<Unit>): boolean {
    const unit = action.value(),
      plan = this.plan(unit);

    if (plan.build !== null) {
      unit.action(plan.build);

      return true;
    }

    if (plan.move === null) {
      return false;
    }

    const from = unit.tile(),
      moves = unit.moves().value();

    unit.action(plan.move);

    // A move that took it nowhere and cost nothing didn't happen: it's left to the set's strategies here.
    if (
      !unit.destroyed() &&
      unit.tile() === from &&
      unit.moves().value() >= moves
    ) {
      plan.move = null;

      return false;
    }

    plan.taken++;

    return true;
  }

  // What it does where it stands, found once for each square and the moves it has there.
  private plan(unit: Unit): Plan {
    const turn = this._turn.value(),
      moves = unit.moves().value(),
      known = this._plans.get(unit),
      taken = known?.turn === turn ? known.taken : 0;

    if (
      known !== undefined &&
      known.turn === turn &&
      known.tile === unit.tile() &&
      known.moves === moves
    ) {
      return known;
    }

    const plan: Plan = {
      build: null,
      move: null,
      moves,
      taken,
      tile: unit.tile(),
      turn,
    };

    if (!this.hasTargets(unit)) {
      plan.build =
        (unit
          .actions(unit.tile())
          .find((action) => action instanceof BuildHolySite) as
          | BuildHolySite
          | undefined) ?? null;

      if (plan.build === null && taken < STEPS_A_TURN) {
        plan.move = this.step(unit);
      }
    }

    this._plans.set(unit, plan);

    return plan;
  }

  // Whether it could spread its religion where it stands, or has a city on its land to walk to and spread it in.
  private hasTargets(unit: Unit): boolean {
    const religion = this._state.founded().byFounder(unit.player());

    if (religion === null) {
      return false;
    }

    return (
      [unit.tile(), ...unit.tile().getNeighbours()].some((tile) =>
        unit.actions(tile).some((action) => action instanceof SpreadReligion)
      ) ||
      missionaryTargets(
        unit.tile(),
        religion,
        this._cities,
        this._landMasses,
        this._state
      ).length > 0
    );
  }

  // The first step towards the nearest square on its land its player may have a Holy Site on, or null.
  private step(unit: Unit): Move | null {
    const land = this._landMasses.getByTile(unit.tile());

    if (land === null) {
      return null;
    }

    const player = unit.player(),
      sites = [
        ...new Set(
          this._state.cities(player).flatMap((city) => city.tiles().entries())
        ),
      ]
        .filter(
          (tile) =>
            this._landMasses.getByTile(tile) === land &&
            this._allowed(player, tile)
        )
        .sort(
          (a, b) => a.distanceFrom(unit.tile()) - b.distanceFrom(unit.tile())
        )
        .slice(0, PATHS_TRIED);

    for (const site of sites) {
      const move = this.towards(unit, site);

      if (move !== null) {
        return move;
      }
    }

    return null;
  }

  // The first step on a path to `site`.
  private towards(unit: Unit, site: Tile): Move | null {
    const path = Path.for(unit, unit.tile(), site, this._pathFinders);

    if (!path) {
      return null;
    }

    const [next] = path.entries().filter((tile) => tile !== unit.tile());

    if (next === undefined || !next.isNeighbourOf(unit.tile())) {
      return null;
    }

    return (
      (unit.actions(next).find((action) => action.constructor === Move) as
        | Move
        | undefined) ?? null
    );
  }
}

export default PlaceHolySite;
