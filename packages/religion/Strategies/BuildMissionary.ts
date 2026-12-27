import CityBuild from '@civ-clone/core-city-build/CityBuild';
import { CityBuildRegistry } from '@civ-clone/core-city-build/CityBuildRegistry';
import { CityRegistry } from '@civ-clone/core-city/CityRegistry';
import { LandMassRegistry } from '@civ-clone/core-world/LandMassRegistry';
import GreatProphet from '../GreatProphet';
import Missionary from '../Missionary';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import ReligionState from '../lib/state';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Strategy from '@civ-clone/core-strategy/Strategy';
import { UnitRegistry } from '@civ-clone/core-unit/UnitRegistry';
import { missionaryTargets } from '../lib/targets';

// How many Missionaries a computer player keeps, built and building.
export const MISSIONARIES_AT_ONCE = 2;

/**
 * A computer player who has founded a religion keeps two Missionaries: a city following it, with a unit in it, builds one when the
 *  player has fewer, counting those being built, and there's a city on its land for it to go to. The cheap checks come
 *  first, and what the city can build, which asks the rules, last.
 */
export class BuildMissionary extends Strategy {
  private _cities: CityRegistry;
  private _cityBuilds: CityBuildRegistry;
  private _landMasses: LandMassRegistry;
  private _state: ReligionState;
  private _units: UnitRegistry;

  constructor(
    ruleRegistry: RuleRegistry,
    cities: CityRegistry,
    landMasses: LandMassRegistry,
    cityBuilds: CityBuildRegistry,
    units: UnitRegistry,
    state: ReligionState
  ) {
    super(ruleRegistry);

    this._cities = cities;
    this._cityBuilds = cityBuilds;
    this._landMasses = landMasses;
    this._state = state;
    this._units = units;
  }

  handles(action: PlayerAction): boolean {
    if (!(action.value() instanceof CityBuild)) {
      return false;
    }

    const player = action.player(),
      cityBuild = action.value() as CityBuild,
      religion = this._state.founded().byFounder(player);

    return (
      religion !== null &&
      // One carries what its city follows: another's religion they leave to its founder.
      this._state.majority(cityBuild.city()) === religion &&
      this._units.getByTile(cityBuild.city().tile()).length > 0 &&
      this._units.getByPlayer(player).filter(
        // A Great Prophet comes besides them.
        (unit): boolean =>
          unit instanceof Missionary &&
          !(unit instanceof GreatProphet) &&
          !unit.destroyed()
      ).length +
        this._state
          .cities(player)
          .filter(
            (city): boolean =>
              this._cityBuilds.getByCity(city).building()?.item() === Missionary
          ).length <
        MISSIONARIES_AT_ONCE &&
      missionaryTargets(
        cityBuild.city().tile(),
        religion,
        this._cities,
        this._landMasses,
        this._state,
        player
      ).length > 0 &&
      cityBuild.available().some((item) => item.item() === Missionary)
    );
  }

  attempt(action: PlayerAction<CityBuild>): boolean {
    if (!this.handles(action)) {
      return false;
    }

    action.value().build(Missionary);

    return true;
  }
}

export default BuildMissionary;
