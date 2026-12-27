import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import Action from '@civ-clone/core-unit/Action';
import City from '@civ-clone/core-city/City';
import FoundedReligion from '@civ-clone/core-religion/FoundedReligion';
import HolyCityExtinguished from './Rules/HolyCityExtinguished';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';

/**
 * A Great Prophet ends the city at `to`, which its player has taken, being the holy city of another religion, as
 *  `HolyCityExtinguished` rules have it.
 */
export class ExtinguishReligion extends Action {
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
  forUnit(unit: Unit): ExtinguishReligion {
    return new ExtinguishReligion(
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
      HolyCityExtinguished,
      this.unit(),
      this._city,
      this._religion
    );
  }

  /** The religion whose holy city it is until then. */
  religion(): FoundedReligion {
    return this._religion;
  }
}

export default ExtinguishReligion;
