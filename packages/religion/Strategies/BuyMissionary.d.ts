import { CityBuildRegistry } from '@civ-clone/core-city-build/CityBuildRegistry';
import { CityRegistry } from '@civ-clone/core-city/CityRegistry';
import { LandMassRegistry } from '@civ-clone/core-world/LandMassRegistry';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import ReligionState from '../lib/state';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Strategy from '@civ-clone/core-strategy/Strategy';
import { UnitRegistry } from '@civ-clone/core-unit/UnitRegistry';
/**
 * A computer player buys a Missionary with faith, as they'd build one: while they have fewer than they keep, counting
 *  those being built, in a city with a city on its land for it to go to. Buying is a standing offer, which a computer
 *  player isn't asked about, so this looks for it before each turn, in the religion's own state, as founding does.
 */
export declare class BuyMissionary extends Strategy {
  #private;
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
  attempt(action: PlayerAction): boolean;
}
export default BuyMissionary;
