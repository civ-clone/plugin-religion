import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import Unit from '@civ-clone/core-unit/Unit';

/**
 * What a city is offered to buy with its player's faith: an item (a unit), at a cost, which a `BuyWithFaith` takes.
 *  The rules package keeps one for as long as the item and the cost stay the same. Never saved.
 */
export class FaithPurchase extends DataObject {
  private _city: City;
  private _cost: number;
  private _item: typeof Unit;

  constructor(city: City, item: typeof Unit, cost: number) {
    super();

    this._city = city;
    this._cost = cost;
    this._item = item;

    this.addKey('city', 'cost', 'item');
  }

  city(): City {
    return this._city;
  }

  cost(): number {
    return this._cost;
  }

  item(): typeof Unit {
    return this._item;
  }
}

export default FaithPurchase;
