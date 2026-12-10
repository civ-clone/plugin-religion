import City from '@civ-clone/core-city/City';
import FoundedReligion from '../FoundedReligion';
import Rule from '@civ-clone/core-rule/Rule';
/** Once a city comes to follow another religion, or none: the city, what it followed, what it follows now. */
export declare class MajorityChanged extends Rule<[
    City,
    FoundedReligion | null,
    FoundedReligion | null
], void> {
}
export default MajorityChanged;
