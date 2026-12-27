import Action from '@civ-clone/core-unit/Action';
import Errand from './Errand';
import ExtinguishReligion from '../ExtinguishReligion';
import GreatProphet from '../GreatProphet';
import { LandMassRegistry } from '@civ-clone/core-world/LandMassRegistry';
import { PathFinderRegistry } from '@civ-clone/core-world-path/PathFinderRegistry';
import ReligionState from '../lib/state';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Tile from '@civ-clone/core-world/Tile';
import Turn from '@civ-clone/core-turn-based-game/Turn';
import Unit from '@civ-clone/core-unit/Unit';

/**
 * A computer player's Great Prophet that hasn't spread its religion goes to a holy city of another's that its player has
 *  taken, on its land, and extinguishes it: after enhancing its own religion, and before spreading it, which would leave
 *  it unable to. So it waits a while where its way is blocked.
 */
export class ExtinguishHolyCity extends Errand {
  private _landMasses: LandMassRegistry;
  private _state: ReligionState;

  constructor(
    ruleRegistry: RuleRegistry,
    landMasses: LandMassRegistry,
    pathFinders: PathFinderRegistry,
    turn: Turn,
    state: ReligionState
  ) {
    super(ruleRegistry, pathFinders, turn);

    this._landMasses = landMasses;
    this._state = state;
  }

  protected runs(unit: Unit): boolean {
    return (
      unit instanceof GreatProphet &&
      this._state.extinguishable(unit.player()).length > 0 &&
      this._state.unspent(unit)
    );
  }

  protected act(unit: Unit): Action | null {
    for (const city of this._state.extinguishable(unit.player())) {
      const tile = city.tile();

      if (tile === unit.tile() || tile.isNeighbourOf(unit.tile())) {
        const action = unit
          .actions(tile)
          .find((action) => action instanceof ExtinguishReligion);

        if (action !== undefined) {
          return action;
        }
      }
    }

    return null;
  }

  protected waits(): boolean {
    return true;
  }

  protected places(unit: Unit): Tile[][] {
    const land = this._landMasses.getByTile(unit.tile());

    return [
      this._state
        .extinguishable(unit.player())
        .map((city) => city.tile())
        .filter(
          (tile) => land !== null && this._landMasses.getByTile(tile) === land
        )
        .sort(
          (a, b) => a.distanceFrom(unit.tile()) - b.distanceFrom(unit.tile())
        ),
    ];
  }
}

export default ExtinguishHolyCity;
