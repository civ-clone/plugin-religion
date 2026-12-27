import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Action from '@civ-clone/core-unit/Action';
import City from '@civ-clone/core-city/City';
import FoundedReligion from '@civ-clone/core-religion/FoundedReligion';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * An Inquisitor removes every religion but the one it carries from the city at `to`, its player's own, as
 *  `HeresyRemoved` rules have it.
 */
export declare class RemoveHeresy extends Action {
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
  forUnit(unit: Unit): RemoveHeresy;
  perform(): void;
  /** The religion it leaves there: the one the unit carries. */
  religion(): FoundedReligion;
}
export default RemoveHeresy;
