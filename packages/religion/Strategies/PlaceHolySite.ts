import ActiveUnit from '@civ-clone/base-player-action-active-unit/ActiveUnit';
import BuildHolySite from '../BuildHolySite';
import GreatProphet from '../GreatProphet';
import { LandMassRegistry } from '@civ-clone/core-world/LandMassRegistry';
import Move from '@civ-clone/base-unit-action-move/Move';
import Path from '@civ-clone/core-world-path/Path';
import { PathFinderRegistry } from '@civ-clone/core-world-path/PathFinderRegistry';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import ReligionState from '../lib/state';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Tile from '@civ-clone/core-world/Tile';
import Turn from '@civ-clone/core-turn-based-game/Turn';
import Unit from '@civ-clone/core-unit/Unit';
import { WorkedTileRegistry } from '@civ-clone/core-city/WorkedTileRegistry';

// How many squares it looks for a path to, best first.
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
 * A computer player's Great Prophet that the Missionary's strategy has nothing for builds a Holy Site: where it stands,
 *  if it may, or else on a square it can walk to. Of those, it prefers one a city of its player's already works, where
 *  the faith comes at once, then one with no Mine or Irrigation to lose, and then the nearest. While it has cities enough to spread its religion to, and a way there,
 *  `UseMissionary` has it spread, as a Great Prophet's first use is its religion; whether it has is asked of that
 *  strategy itself (`spreads`), so a prophet whose only cities are out of reach, or blocked for now, builds rather than
 *  idles. One that has spread can't build, so this has nothing for it.
 *
 * What it does is found once for each square it stands on with the moves it has there, as asking whether this handles
 *  a unit, then acting on it, would find it twice. A move that doesn't happen leaves it to the set's strategies for
 *  the rest of the turn there.
 */
export class PlaceHolySite extends Strategy {
  private _allowed: (player: Player, tile: Tile) => boolean;
  private _landMasses: LandMassRegistry;
  private _losesNothing: (tile: Tile) => boolean;
  private _pathFinders: PathFinderRegistry;
  private _plans = new WeakMap<Unit, Plan>();
  private _spreads: (unit: Unit) => boolean;
  private _state: ReligionState;
  private _turn: Turn;
  private _workedTiles: WorkedTileRegistry;

  constructor(
    ruleRegistry: RuleRegistry,
    landMasses: LandMassRegistry,
    pathFinders: PathFinderRegistry,
    turn: Turn,
    workedTiles: WorkedTileRegistry,
    state: ReligionState,
    allowed: (player: Player, tile: Tile) => boolean,
    spreads: (unit: Unit) => boolean,
    losesNothing: (tile: Tile) => boolean
  ) {
    super(ruleRegistry);

    this._allowed = allowed;
    this._landMasses = landMasses;
    this._losesNothing = losesNothing;
    this._pathFinders = pathFinders;
    this._spreads = spreads;
    this._state = state;
    this._turn = turn;
    this._workedTiles = workedTiles;
  }

  handles(action: PlayerAction): boolean {
    if (
      !(action instanceof ActiveUnit && action.value() instanceof GreatProphet)
    ) {
      return false;
    }

    const unit = action.value() as Unit;

    return !this._spreads(unit) && this.couldBuild(unit);
  }

  /** Whether `unit` has a square to build on, here or a step towards one, whatever else it could do. */
  couldBuild(unit: Unit): boolean {
    const plan = this.plan(unit);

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

    this._plans.set(unit, plan);

    // One that has spread can't build.
    if (this._state.unspent(unit)) {
      const here =
          (unit
            .actions(unit.tile())
            .find((action) => action instanceof BuildHolySite) as
            | BuildHolySite
            | undefined) ?? null,
        // The best there is, if a city works it.
        better = this.sites(unit).find((site) => this.worked(unit, site));

      // Here, unless a worked square is better: as this isn't one, or has a Mine or Irrigation that one hasn't.
      plan.build =
        here !== null &&
        (better === undefined ||
          (this.worked(unit, unit.tile()) &&
            (this._losesNothing(unit.tile()) || !this._losesNothing(better))))
          ? here
          : null;

      // Allowed here, it walks only to a square a city works.
      if (plan.build === null && taken < STEPS_A_TURN) {
        plan.move = this.step(unit, here !== null);
      }

      // Nowhere better to go after all: build here.
      if (plan.build === null && plan.move === null) {
        plan.build = here;
      }
    }

    return plan;
  }

  // Whether one of the unit's player's cities works `tile`.
  private worked(unit: Unit, tile: Tile): boolean {
    return this._workedTiles.getByTile(tile)?.city().player() === unit.player();
  }

  // The squares on its land its player may have a Holy Site on, but where it stands: those a city of theirs works
  //  first, then the rest, each nearest first.
  private sites(unit: Unit): Tile[] {
    const land = this._landMasses.getByTile(unit.tile());

    if (land === null) {
      return [];
    }

    const player = unit.player();

    return [
      ...new Set(
        this._state.cities(player).flatMap((city) => city.tiles().entries())
      ),
    ]
      .filter(
        (tile) =>
          tile !== unit.tile() &&
          this._landMasses.getByTile(tile) === land &&
          this._allowed(player, tile)
      )
      .map((tile): [Tile, boolean, boolean, number] => [
        tile,
        this.worked(unit, tile),
        this._losesNothing(tile),
        tile.distanceFrom(unit.tile()),
      ])
      .sort(
        ([, aWorked, aFree, a], [, bWorked, bFree, b]) =>
          Number(bWorked) - Number(aWorked) ||
          Number(bFree) - Number(aFree) ||
          a - b
      )
      .map(([tile]) => tile);
  }

  // The first step towards the best square it can reach, of those a city works when `workedOnly`, or null.
  private step(unit: Unit, workedOnly: boolean): Move | null {
    for (const site of this.sites(unit)
      .filter((site) => !workedOnly || this.worked(unit, site))
      .slice(0, PATHS_TRIED)) {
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
