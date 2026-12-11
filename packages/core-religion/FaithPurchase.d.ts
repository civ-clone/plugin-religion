import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { IBuildable } from '@civ-clone/core-city-build/Buildable';
/**
 * What a city is offered to buy with its player's faith: an item (a unit or a building), at a cost, which a
 *  `BuyWithFaith` takes. A city may be offered several. The rules package keeps each for as long as its item and cost
 *  stay the same, so a client names one by its id. Never saved.
 */
export declare class FaithPurchase extends DataObject {
  private _city;
  private _cost;
  private _item;
  constructor(city: City, item: IBuildable, cost: number);
  city(): City;
  cost(): number;
  item(): IBuildable;
}
export default FaithPurchase;
