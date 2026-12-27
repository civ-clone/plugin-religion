import CityBuild from '@civ-clone/core-city-build/CityBuild';
import { CityBuildRegistry } from '@civ-clone/core-city-build/CityBuildRegistry';
import { CityRegistry } from '@civ-clone/core-city/CityRegistry';
import { LandMassRegistry } from '@civ-clone/core-world/LandMassRegistry';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import ReligionState from '../lib/state';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Strategy from '@civ-clone/core-strategy/Strategy';
import { UnitRegistry } from '@civ-clone/core-unit/UnitRegistry';
export declare const MISSIONARIES_AT_ONCE = 2;
/**
 * A computer player who has founded a religion keeps two Missionaries: a city following it, with a unit in it, builds one when the
 *  player has fewer, counting those being built, and there's a city on its land for it to go to. The cheap checks come
 *  first, and what the city can build, which asks the rules, last.
 */
export declare class BuildMissionary extends Strategy {
  private _cities;
  private _cityBuilds;
  private _landMasses;
  private _state;
  private _units;
  constructor(
    ruleRegistry: RuleRegistry,
    cities: CityRegistry,
    landMasses: LandMassRegistry,
    cityBuilds: CityBuildRegistry,
    units: UnitRegistry,
    state: ReligionState
  );
  handles(action: PlayerAction): boolean;
  attempt(action: PlayerAction<CityBuild>): boolean;
}
export default BuildMissionary;
