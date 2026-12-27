import ActiveUnit from '@civ-clone/base-player-action-active-unit/ActiveUnit';
import City from '@civ-clone/core-city/City';
import { CityRegistry } from '@civ-clone/core-city/CityRegistry';
import { LandMassRegistry } from '@civ-clone/core-world/LandMassRegistry';
import GreatProphet from '../GreatProphet';
import Missionary from '../Missionary';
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

// How many of the nearest cities a Missionary looks for a path to.
const PATHS_TRIED = 3;

// How many turns a Missionary leaves a city alone after a move towards it couldn't be made: the path finder may allow
//  what the rules don't, such as a square another player's unit holds, and the same path would be found again.
const BLOCKED_TURNS = 5;

// How few cities to spread to a Great Prophet that hasn't spread leaves for what it can't do once it has (`leaveTo`): it
//  spreads four times, and would be left with most of them and nothing to use them on.
const TOO_FEW_CITIES = 1;

// How many turns running a Great Prophet that has spread waits, with nothing left to spread to or no way there, before
//  it's let go: another is born only once it's gone, and a new city on its land may yet give it something to do.
const IDLE_TURNS = 10;

// The most steps it takes in a turn: on railroads a move may cost nothing, and a turn must still end.
const STEPS_A_TURN = 30;

// A spread from where it stands, to its own tile's city or one beside it, that doesn't follow its religion yet: a
//  person may spread to the last few citizens of a city that does, but a computer player's spreads are better spent
//  winning cities over.
const spreadFor = (unit: Unit, state: ReligionState): SpreadReligion | null =>
  ([unit.tile(), ...unit.tile().getNeighbours()]
    .flatMap((tile) => unit.actions(tile))
    .find(
      (action) =>
        action instanceof SpreadReligion &&
        state.worthSpreading(unit.player(), action.religion(), action.city())
    ) as SpreadReligion | undefined) ?? null;

/**
 * A computer player's Missionary spreads the religion it carries where it stands, if it can, and otherwise sets off for the
 *  nearest city on its own land that doesn't follow it, to stand beside it or in it. With nowhere to go it is left to
 *  the set's strategies.
 *
 * It keeps to the city it chose, and the path it found, until it gets there, the city follows its religion or is gone,
 *  or the path is blocked: choosing again at each square could turn it back and forth between two cities whose paths
 *  bend round a bay. Each step, and each spread, is found once for each square it stands on in a turn, as asking
 *  whether this handles a unit, then acting on it, would find it twice. A move that doesn't happen isn't counted as
 *  done, and the city it was going to is left alone for a few turns, as the same path would be found again.
 *
 * A Great Prophet that hasn't spread, with hardly a city to spread to, is left to what it can only do first, if that has
 *  something for it (`leaveTo`). One that has spread, and has had nowhere to for IDLE_TURNS, is let go.
 */
export class UseMissionary extends Strategy {
  private _cities: CityRegistry;
  // Since which turn each Great Prophet that has spread has done nothing, the last it was asked, and whose it was: not
  //  asked for a turn, or changing hands, it waits afresh.
  private _idle = new WeakMap<
    Unit,
    { last: number; player: Player; since: number }
  >();
  private _landMasses: LandMassRegistry;
  private _leaves: (unit: Unit) => boolean = () => false;
  private _pathFinders: PathFinderRegistry;
  // The cities each Missionary leaves alone, with the turn it may try them again from.
  private _blocked = new WeakMap<Unit, Map<City, number>>();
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

  /** Leaves a Great Prophet with too few cities to spread to, that hasn't spread, wherever `other` has use for it. */
  leaveTo(other: (unit: Unit) => boolean): void {
    this._leaves = other;
  }

  handles(action: PlayerAction): boolean {
    if (
      !(action instanceof ActiveUnit && action.value() instanceof Missionary)
    ) {
      return false;
    }

    const unit = action.value() as Unit;

    if (this.left(unit)) {
      return false;
    }

    // Asked first, so a turn whose spread or move doesn't happen counts too.
    const done = this.done(unit);

    return this.spread(unit) !== null || this.step(unit) !== null || done;
  }

  // Whether `unit` is a Great Prophet better used otherwise, while it can be.
  private left(unit: Unit): boolean {
    if (!(unit instanceof GreatProphet) || !this._state.unspent(unit)) {
      return false;
    }

    const religion = this._state.religionOfUnit(unit);

    return (
      religion !== null &&
      missionaryTargets(
        unit.tile(),
        religion,
        this._cities,
        this._landMasses,
        this._state,
        unit.player()
      ).length <= TOO_FEW_CITIES &&
      this._leaves(unit)
    );
  }

  // Whether `unit` is a Great Prophet that can only spread, and hasn't, nor moved to, for long enough.
  private done(unit: Unit): boolean {
    if (!(unit instanceof GreatProphet) || this._state.unspent(unit)) {
      return false;
    }

    const turn = this._turn.value(),
      player = unit.player(),
      known = this._idle.get(unit),
      since =
        known !== undefined && known.player === player && turn - known.last <= 1
          ? known.since
          : turn;

    this._idle.set(unit, { last: turn, player, since });

    return turn - since >= IDLE_TURNS;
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
      known.moves === moves &&
      // Not to a city gone, or won over by another spread, since it was found.
      (known.spread === null ||
        (!known.spread.city().destroyed() &&
          this._state.worthSpreading(
            unit.player(),
            known.spread.religion(),
            known.spread.city()
          )))
    ) {
      return known.spread;
    }

    const spread = spreadFor(unit, this._state);

    this._spreads.set(unit, { moves, spread, tile: unit.tile(), turn });

    return spread;
  }

  attempt(action: PlayerAction<Unit>): boolean {
    const unit = action.value(),
      spread = this.spread(unit);

    if (spread !== null) {
      const moves = unit.moves().value();

      unit.action(spread);

      // A spread is the unit's turn, or its last: one that left it its moves didn't happen, and isn't tried again on
      //  this square this turn.
      if (!unit.destroyed() && unit.moves().value() >= moves) {
        const known = this._spreads.get(unit);

        if (known !== undefined) {
          known.spread = null;
        }

        return false;
      }

      this._idle.delete(unit);
      this._routes.delete(unit);

      return true;
    }

    const step = this.step(unit);

    if (step === null) {
      if (!this.done(unit)) {
        return false;
      }

      unit.destroy();

      return true;
    }

    const known = this._steps.get(unit),
      from = unit.tile(),
      moves = unit.moves().value();

    const going = this._routes.get(unit)?.city ?? null;

    unit.action(step);

    // A move that took it nowhere and cost nothing didn't happen: its route is dropped, and it's left to the set's
    //  strategies this turn on this square, rather than being asked to make the same move again.
    if (
      !unit.destroyed() &&
      unit.tile() === from &&
      unit.moves().value() >= moves
    ) {
      this._routes.delete(unit);

      if (going !== null) {
        this.blocked(unit).set(going, this._turn.value() + BLOCKED_TURNS);
      }

      if (known !== undefined) {
        known.move = null;
      }

      return false;
    }

    this._idle.delete(unit);

    if (known !== undefined) {
      known.taken++;
    }

    return true;
  }

  // The cities `unit` leaves alone for now, forgetting those it may try again.
  private blocked(unit: Unit): Map<City, number> {
    const blocked = this._blocked.get(unit) ?? new Map<City, number>(),
      turn = this._turn.value();

    blocked.forEach((until, city) => {
      if (until <= turn) {
        blocked.delete(city);
      }
    });

    this._blocked.set(unit, blocked);

    return blocked;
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
    const religion = this._state.religionOfUnit(unit);

    if (religion === null) {
      this._routes.delete(unit);

      return null;
    }

    const route = this._routes.get(unit),
      blocked = this.blocked(unit);
    let tried: City | null = null;

    if (
      route !== undefined &&
      !blocked.has(route.city) &&
      !route.city.destroyed() &&
      this._state.worthSpreading(unit.player(), religion, route.city)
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
      this._state,
      unit.player()
    )
      .filter((city) => city !== tried && !blocked.has(city))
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
