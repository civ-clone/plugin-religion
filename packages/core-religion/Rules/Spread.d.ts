import City from '@civ-clone/core-city/City';
import FoundedReligion from '../FoundedReligion';
import Rule from '@civ-clone/core-rule/Rule';
import Unit from '@civ-clone/core-unit/Unit';
/** What a unit's spreading a religion to a city does. */
export declare class Spread extends Rule<[Unit, City, FoundedReligion], void> {
}
export default Spread;
