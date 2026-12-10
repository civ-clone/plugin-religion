import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * What a city is offered to buy with its player's faith: an item (a unit), at a cost, which a `BuyWithFaith` takes.
 *  The rules package keeps one for as long as the item and the cost stay the same. Never saved.
 */
export declare class FaithPurchase extends DataObject {
    private _city;
    private _cost;
    private _item;
    constructor(city: City, item: typeof Unit, cost: number);
    city(): City;
    cost(): number;
    item(): typeof Unit;
}
export default FaithPurchase;
