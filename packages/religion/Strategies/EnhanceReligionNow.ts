import ActiveUnit from '@civ-clone/base-player-action-active-unit/ActiveUnit';
import GreatProphet from '../GreatProphet';
import { LandMassRegistry } from '@civ-clone/core-world/LandMassRegistry';
import Move from '@civ-clone/base-unit-action-move/Move';
import Path from '@civ-clone/core-world-path/Path';
import { PathFinderRegistry } from '@civ-clone/core-world-path/PathFinderRegistry';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import ReligionState from '../lib/state';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Tile from '@civ-clone/core-world/Tile';
import Turn from '@civ-clone/core-turn-based-game/Turn';
import Unit from '@civ-clone/core-unit/Unit';

// The most steps it takes in a turn: on railroads a move may cost nothing, and a turn must still end.
const STEPS_A_TURN = 30;

/** What the Great Prophet does where it stands, with the moves it has, this turn. */
type Plan = {
  enhance: boolean;
  move: Move | null;
  moves: number;
  taken: number;
  tile: Tile;
  turn: number;
};

/**
 * A computer player's Great Prophet enhances their religion while it isn't, before it does anything else: in or beside
 *  the holy city it does so at once, with the beliefs its player wants most (`ReligionState#chooseBeliefs`), and
 *  otherwise it walks there. One that has spread its religion already, or can't reach the holy city, is left to the
 *  Missionary's strategy and the Holy Site's.
 *
 * What it does is found once for each square it stands on with the moves it has there, as `PlaceHolySite`'s is.
 */
export class EnhanceReligionNow extends Strategy {
  private _landMasses: LandMassRegistry;
  private _pathFinders: PathFinderRegistry;
  private _plans = new WeakMap<Unit, Plan>();
  private _state: ReligionState;
  private _turn: Turn;

  constructor(
    ruleRegistry: RuleRegistry,
    landMasses: LandMassRegistry,
    pathFinders: PathFinderRegistry,
    turn: Turn,
    state: ReligionState
  ) {
    super(ruleRegistry);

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

    return plan.enhance || plan.move !== null;
  }

  attempt(action: PlayerAction<Unit>): boolean {
    const unit = action.value(),
      player = unit.player(),
      plan = this.plan(unit);

    if (plan.enhance) {
      this._state.requestEnhancement(unit);

      const offer = this._state.enhancementOffer(player);

      if (
        offer !== null &&
        this._state.enhance(
          player,
          offer,
          this._state.chooseBeliefs(offer.picks(), offer.beliefs(), player)
        ) !== null
      ) {
        return true;
      }

      // It couldn't after all: left to the other strategies.
      this._state.declineEnhancement(player);
      plan.enhance = false;

      return false;
    }

    if (plan.move === null) {
      return false;
    }

    const from = unit.tile(),
      moves = unit.moves().value();

    unit.action(plan.move);

    // A move that took it nowhere and cost nothing didn't happen: it's left to the other strategies here.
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
      enhance: false,
      move: null,
      moves,
      taken,
      tile: unit.tile(),
      turn,
    };

    this._plans.set(unit, plan);

    if (this._state.canEnhance(unit)) {
      plan.enhance = moves > 0;

      return plan;
    }

    if (taken < STEPS_A_TURN && this.wouldEnhance(unit)) {
      plan.move = this.towards(
        unit,
        this._state.religionOf(unit.player())!.holyCity().tile()
      );
    }

    return plan;
  }

  // Whether it could enhance its religion once beside the holy city: one is left to enhance, it's held, on the unit's
  //  land, and the unit hasn't spread yet (which `canEnhance` asks of where it stands).
  private wouldEnhance(unit: Unit): boolean {
    const religion = this._state.religionOf(unit.player());

    if (
      religion === null ||
      this._state.enhancementBeliefs(religion).length === 0 ||
      this._state.enhancing(unit.player()) !== null
    ) {
      return false;
    }

    const holyCity = religion.holyCity();

    return (
      !holyCity.destroyed() &&
      holyCity.player() === unit.player() &&
      this._landMasses.getByTile(holyCity.tile()) ===
        this._landMasses.getByTile(unit.tile()) &&
      this._state.unspent(unit)
    );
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

export default EnhanceReligionNow;
