import CityBuild from '@civ-clone/core-city-build/CityBuild';
import { CityImprovementRegistry } from '@civ-clone/core-city-improvement/CityImprovementRegistry';
import { CityGrowthRegistry } from '@civ-clone/core-city-growth/CityGrowthRegistry';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Strategy from '@civ-clone/core-strategy/Strategy';
/** How big a computer player's city is before it builds a Shrine: a small one has more pressing work. */
export declare const SHRINE_FROM_SIZE = 3;
/**
 * A computer player builds a Shrine in each city of theirs once it has grown to `SHRINE_FROM_SIZE`, when it next
 *  chooses what to build. The cheap checks come first, and what the city can build, which asks the rules, last: a
 *  player without a pantheon can't build one.
 */
export declare class BuildShrine extends Strategy {
  private _cityGrowths;
  private _cityImprovements;
  constructor(
    ruleRegistry: RuleRegistry,
    cityGrowths: CityGrowthRegistry,
    cityImprovements: CityImprovementRegistry
  );
  handles(action: PlayerAction): boolean;
  attempt(action: PlayerAction<CityBuild>): boolean;
}
export default BuildShrine;
