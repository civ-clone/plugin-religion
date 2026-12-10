import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import FoundedReligion from './FoundedReligion';
/**
 * The religion a city was last known to follow, or none: what a change is measured against, so one that comes about
 *  between looks (a city growing or shrinking) is still seen as one, when it is next looked at.
 */
export declare class CityMajority extends DataObject {
    static readonly transient: string[];
    private _city;
    private _cityMajorityRegistry;
    private _religion;
    constructor(city: City, religion: FoundedReligion | null, registry: CityMajorityRegistry);
    city(): City;
    registry(): CityMajorityRegistry;
    religion(): FoundedReligion | null;
    set(religion: FoundedReligion | null): void;
}
export declare class CityMajorityRegistry extends EntityRegistry<CityMajority> {
    constructor();
    /** The religion `city` was last known to follow. */
    forCity(city: City): FoundedReligion | null;
    /** Records what `city` follows now, and returns what it was last known to follow. */
    record(city: City, religion: FoundedReligion | null): FoundedReligion | null;
}
/** What each city was last known to follow, saved with the game. */
export declare const cityMajorities: import("@civ-clone/core-game/Extension").Extension<CityMajorityRegistry>;
export default CityMajority;
