import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import Action from '@civ-clone/core-unit/Action';
import EnhancementSought from './Rules/EnhancementSought';
import FoundedReligion from './FoundedReligion';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';

/**
 * A unit sets out to enhance its player's religion, as a Great Prophet does in Civilization V. What that does (asking
 *  which beliefs, and using the unit up once answered) is the rules package's, as `EnhancementSought` rules. It takes
 *  none of the unit's moves.
 */
export class EnhanceReligion extends Action {
  private _religion: FoundedReligion;

  constructor(
    from: Tile,
    to: Tile,
    unit: Unit,
    religion: FoundedReligion,
    ruleRegistry: RuleRegistry = ruleRegistryInstance
  ) {
    super(from, to, unit, ruleRegistry);

    this._religion = religion;
  }

  // As `SpreadReligion`'s: `Action.forUnit` would put the `RuleRegistry` where the religion goes.
  forUnit(unit: Unit): EnhanceReligion {
    return new EnhanceReligion(
      this.from(),
      this.to(),
      unit,
      this._religion,
      this.ruleRegistry()
    );
  }

  perform(): void {
    this.ruleRegistry().process(EnhancementSought, this.unit(), this._religion);
  }

  religion(): FoundedReligion {
    return this._religion;
  }
}

export default EnhanceReligion;
