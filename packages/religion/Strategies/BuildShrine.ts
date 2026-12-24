import { SHRINE_FROM_SIZE } from '../numbers';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import { CityImprovementRegistry } from '@civ-clone/core-city-improvement/CityImprovementRegistry';
import { CityGrowthRegistry } from '@civ-clone/core-city-growth/CityGrowthRegistry';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import ReligionState from '../lib/state';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Shrine from '../Shrine';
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
export class BuildShrine extends Strategy {
  private _cityGrowths: CityGrowthRegistry;
  private _cityImprovements: CityImprovementRegistry;
  private _state: ReligionState;
  private _units: UnitRegistry;

  constructor(
    ruleRegistry: RuleRegistry,
    cityGrowths: CityGrowthRegistry,
    cityImprovements: CityImprovementRegistry,
    units: UnitRegistry,
    state: ReligionState
  ) {
    super(ruleRegistry);

    this._cityGrowths = cityGrowths;
    this._cityImprovements = cityImprovements;
    this._state = state;
    this._units = units;
  }

  handles(action: PlayerAction): boolean {
    if (!(action.value() instanceof CityBuild)) {
      return false;
    }

    const cityBuild = action.value() as CityBuild,
      city = cityBuild.city();

    return (
      this._cityGrowths.getByCity(city).size() >= SHRINE_FROM_SIZE &&
      this._units.getByTile(city.tile()).length > 0 &&
      this._state.foundsReligions(city.player()) &&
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
