import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { IBuildable } from '@civ-clone/core-city-build/Buildable';

/**
 * What a city is offered to buy with its player's faith: an item (a unit or a building), at a cost, which a
 *  `BuyWithFaith` takes. A city may be offered several. The rules package keeps each for as long as its item and cost
 *  stay the same, so a client names one by its id. Never saved.
 */
export class FaithPurchase extends DataObject {
  private _city: City;
  private _cost: number;
  private _item: IBuildable;

  constructor(city: City, item: IBuildable, cost: number) {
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

  item(): IBuildable {
    return this._item;
  }
}

export default FaithPurchase;
