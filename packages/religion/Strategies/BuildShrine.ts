import CityBuild from '@civ-clone/core-city-build/CityBuild';
import { CityImprovementRegistry } from '@civ-clone/core-city-improvement/CityImprovementRegistry';
import { CityGrowthRegistry } from '@civ-clone/core-city-growth/CityGrowthRegistry';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Shrine from '../Shrine';
import Strategy from '@civ-clone/core-strategy/Strategy';

/** How big a computer player's city is before it builds a Shrine: a small one has more pressing work. */
export const SHRINE_FROM_SIZE = 3;

/**
 * A computer player builds a Shrine in each city of theirs once it has grown to `SHRINE_FROM_SIZE`, when it next
 *  chooses what to build. The cheap checks come first, and what the city can build, which asks the rules, last: a
 *  player without a pantheon can't build one.
 */
export class BuildShrine extends Strategy {
  private _cityGrowths: CityGrowthRegistry;
  private _cityImprovements: CityImprovementRegistry;

  constructor(
    ruleRegistry: RuleRegistry,
    cityGrowths: CityGrowthRegistry,
    cityImprovements: CityImprovementRegistry
  ) {
    super(ruleRegistry);

    this._cityGrowths = cityGrowths;
    this._cityImprovements = cityImprovements;
  }

  handles(action: PlayerAction): boolean {
    if (!(action.value() instanceof CityBuild)) {
      return false;
    }

    const cityBuild = action.value() as CityBuild,
      city = cityBuild.city();

    return (
      this._cityGrowths.getByCity(city).size() >= SHRINE_FROM_SIZE &&
      !this._cityImprovements
        .getByCity(city)
        .some((improvement): boolean => improvement instanceof Shrine) &&
      cityBuild.available().some((item) => item.item() === Shrine)
    );
  }

  attempt(action: PlayerAction<CityBuild>): boolean {
    if (!this.handles(action)) {
      return false;
    }

    action.value().build(Shrine);

    return true;
  }
}

export default BuildShrine;
