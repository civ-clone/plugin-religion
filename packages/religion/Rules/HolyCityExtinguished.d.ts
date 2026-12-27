import City from '@civ-clone/core-city/City';
import FoundedReligion from '@civ-clone/core-religion/FoundedReligion';
import Rule from '@civ-clone/core-rule/Rule';
import Unit from '@civ-clone/core-unit/Unit';
/** What a unit's ending a city's being the holy city of a religion does: the unit, the city and that religion. */
export declare class HolyCityExtinguished extends Rule<
  [Unit, City, FoundedReligion],
  void
> {}
export default HolyCityExtinguished;
