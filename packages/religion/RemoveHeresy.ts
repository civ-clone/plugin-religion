import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import Action from '@civ-clone/core-unit/Action';
import City from '@civ-clone/core-city/City';
import FoundedReligion from '@civ-clone/core-religion/FoundedReligion';
import HeresyRemoved from './Rules/HeresyRemoved';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';

/**
 * An Inquisitor removes every religion but the one it carries from the city at `to`, its player's own, as
 *  `HeresyRemoved` rules have it.
 */
export class RemoveHeresy extends Action {
  private _city: City;
  private _religion: FoundedReligion;

  constructor(
    from: Tile,
    to: Tile,
    unit: Unit,
    city: City,
    religion: FoundedReligion,
    ruleRegistry: RuleRegistry = ruleRegistryInstance
  ) {
    super(from, to, unit, ruleRegistry);

    this._city = city;
    this._religion = religion;
  }

  city(): City {
    return this._city;
  }

  // As `SpreadReligion`'s: `Action.forUnit` would put the `RuleRegistry` where the city goes.
  forUnit(unit: Unit): RemoveHeresy {
    return new RemoveHeresy(
      this.from(),
      this.to(),
      unit,
      this._city,
      this._religion,
      this.ruleRegistry()
    );
  }

  perform(): void {
    this.ruleRegistry().process(
      HeresyRemoved,
      this.unit(),
      this._city,
      this._religion
    );
  }

  /** The religion it leaves there: the one the unit carries. */
  religion(): FoundedReligion {
    return this._religion;
  }
}

export default RemoveHeresy;
