import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Action from '@civ-clone/core-unit/Action';
import City from '@civ-clone/core-city/City';
import FoundedReligion from './FoundedReligion';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * A unit spreads a religion, `religion`, to a city, `city`: which it carries, and where it may, is the rules package's. What that does (how much pressure, and whether the
 *  unit is used up) is the rules package's, as `Spread` rules.
 */
export declare class SpreadReligion extends Action {
  private _city;
  private _religion;
  constructor(
    from: Tile,
    to: Tile,
    unit: Unit,
    city: City,
    religion: FoundedReligion,
    ruleRegistry?: RuleRegistry
  );
  city(): City;
  forUnit(unit: Unit): SpreadReligion;
  perform(): void;
  religion(): FoundedReligion;
}
export default SpreadReligion;
