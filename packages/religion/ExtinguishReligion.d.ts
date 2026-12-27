import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Action from '@civ-clone/core-unit/Action';
import City from '@civ-clone/core-city/City';
import FoundedReligion from '@civ-clone/core-religion/FoundedReligion';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * A Great Prophet ends the city at `to`, which its player has taken, being the holy city of another religion, as
 *  `HolyCityExtinguished` rules have it.
 */
export declare class ExtinguishReligion extends Action {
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
  forUnit(unit: Unit): ExtinguishReligion;
  perform(): void;
  /** The religion whose holy city it is until then. */
  religion(): FoundedReligion;
}
export default ExtinguishReligion;
