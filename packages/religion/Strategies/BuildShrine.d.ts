import { SHRINE_FROM_SIZE } from '../numbers';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import { CityImprovementRegistry } from '@civ-clone/core-city-improvement/CityImprovementRegistry';
import { CityGrowthRegistry } from '@civ-clone/core-city-growth/CityGrowthRegistry';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import ReligionState from '../lib/state';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Strategy from '@civ-clone/core-strategy/Strategy';
import { UnitRegistry } from '@civ-clone/core-unit/UnitRegistry';
export { SHRINE_FROM_SIZE };
/**
 * A computer player builds a Shrine in each city of theirs once it has grown to `SHRINE_FROM_SIZE`,
 *  when it next chooses what to build, while a unit stands in it: one with none builds its defender first, as the
 *  computer players' own choice has it. One who founds nothing (`foundsReligions`) builds none, with little to spend
 *  faith on. The cheap checks come first, and what the city can build, which asks the
 *  rules, last.
 */
export declare class BuildShrine extends Strategy {
  private _cityGrowths;
  private _cityImprovements;
  private _state;
  private _units;
  constructor(
    ruleRegistry: RuleRegistry,
    cityGrowths: CityGrowthRegistry,
    cityImprovements: CityImprovementRegistry,
    units: UnitRegistry,
    state: ReligionState
  );
  handles(action: PlayerAction): boolean;
  attempt(action: PlayerAction<CityBuild>): boolean;
}
export default BuildShrine;
