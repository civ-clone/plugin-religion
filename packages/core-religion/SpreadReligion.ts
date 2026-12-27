import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import Action from '@civ-clone/core-unit/Action';
import City from '@civ-clone/core-city/City';
import FoundedReligion from './FoundedReligion';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import Spread from './Rules/Spread';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';

/**
 * A unit spreads a religion, `religion`, to a city, `city`: which it carries, and where it may, is the rules package's. What that does (how much pressure, and whether the
 *  unit is used up) is the rules package's, as `Spread` rules.
 */
export class SpreadReligion extends Action {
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

  // `Action.forUnit` rebuilds an action from `(from, to, unit, ruleRegistry)`, which would put the `RuleRegistry` where
  //  the `City` goes.
  forUnit(unit: Unit): SpreadReligion {
    return new SpreadReligion(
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
      Spread,
      this.unit(),
      this._city,
      this._religion
    );
    // Unless spreading used it up.
    if (!this.unit().destroyed()) {
      this.ruleRegistry().process(Moved, this.unit(), this);
    }
  }

  religion(): FoundedReligion {
    return this._religion;
  }
}

export default SpreadReligion;
