import CityBuild from '@civ-clone/core-city-build/CityBuild';
import { CityBuildRegistry } from '@civ-clone/core-city-build/CityBuildRegistry';
import { CityRegistry } from '@civ-clone/core-city/CityRegistry';
import Missionary from '../Missionary';

// How many Missionaries a computer player keeps, built and building.
const MISSIONARIES_AT_ONCE = 2;
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import ReligionState from '../lib/state';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Strategy from '@civ-clone/core-strategy/Strategy';
import { UnitRegistry } from '@civ-clone/core-unit/UnitRegistry';

/**
 * A computer player who has founded a religion keeps two Missionaries: a city with a unit in it builds one when the
 *  player has fewer, counting those being built. The cheap checks come first, and what the city can build, which asks the rules,
 *  last.
 */
export class BuildMissionary extends Strategy {
  private _cities: CityRegistry;
  private _cityBuilds: CityBuildRegistry;
  private _state: ReligionState;
  private _units: UnitRegistry;

  constructor(
    ruleRegistry: RuleRegistry,
    cities: CityRegistry,
    cityBuilds: CityBuildRegistry,
    units: UnitRegistry,
    state: ReligionState
  ) {
    super(ruleRegistry);

    this._cities = cities;
    this._cityBuilds = cityBuilds;
    this._state = state;
    this._units = units;
  }

  handles(action: PlayerAction): boolean {
    if (!(action.value() instanceof CityBuild)) {
      return false;
    }

    const player = action.player(),
      cityBuild = action.value() as CityBuild;

    return (
      this._state.founded().byFounder(player) !== null &&
      this._units.getByTile(cityBuild.city().tile()).length > 0 &&
      this._units
        .getByPlayer(player)
        .filter(
          (unit): boolean => unit instanceof Missionary && !unit.destroyed()
        ).length +
        this._cities
          .getByPlayer(player)
          .filter(
            (city): boolean =>
              this._cityBuilds.getByCity(city).building()?.item() === Missionary
          ).length <
        MISSIONARIES_AT_ONCE &&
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
