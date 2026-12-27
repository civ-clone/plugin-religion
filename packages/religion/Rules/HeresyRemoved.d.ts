import City from '@civ-clone/core-city/City';
import FoundedReligion from '@civ-clone/core-religion/FoundedReligion';
import Rule from '@civ-clone/core-rule/Rule';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * What a unit's removing every religion but `religion` from a city does: a rule set can have it do more in a holy city,
 *  as end its holy status.
 */
export declare class HeresyRemoved extends Rule<
  [Unit, City, FoundedReligion],
  void
> {}
export default HeresyRemoved;
