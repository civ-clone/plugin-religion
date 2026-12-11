import FoundedReligion from '../FoundedReligion';
import Rule from '@civ-clone/core-rule/Rule';
import Unit from '@civ-clone/core-unit/Unit';
/** What a unit's setting out to enhance its player's religion does: the rules package asks what to enhance it with. */
export declare class EnhancementSought extends Rule<
  [Unit, FoundedReligion],
  void
> {}
export default EnhancementSought;
