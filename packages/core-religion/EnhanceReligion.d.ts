import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Action from '@civ-clone/core-unit/Action';
import FoundedReligion from './FoundedReligion';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * A unit sets out to enhance its player's religion, as a Great Prophet does in Civilization V. What that does (asking
 *  which beliefs, and using the unit up once answered) is the rules package's, as `EnhancementSought` rules. It takes
 *  none of the unit's moves.
 */
export declare class EnhanceReligion extends Action {
  private _religion;
  constructor(
    from: Tile,
    to: Tile,
    unit: Unit,
    religion: FoundedReligion,
    ruleRegistry?: RuleRegistry
  );
  forUnit(unit: Unit): EnhanceReligion;
  perform(): void;
  religion(): FoundedReligion;
}
export default EnhanceReligion;
