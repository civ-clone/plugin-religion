"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FaithPurchase = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
/**
 * What a city is offered to buy with its player's faith: an item (a unit or a building), at a cost, which a
 *  `BuyWithFaith` takes. A city may be offered several. The rules package keeps each for as long as its item and cost
 *  stay the same, so a client names one by its id. Never saved.
 */
class FaithPurchase extends DataObject_1.DataObject {
    constructor(city, item, cost) {
        super();
        this._city = city;
        this._cost = cost;
        this._item = item;
        this.addKey('city', 'cost', 'item');
    }
    city() {
        return this._city;
    }
    cost() {
        return this._cost;
    }
    item() {
        return this._item;
    }
}
exports.FaithPurchase = FaithPurchase;
exports.default = FaithPurchase;
//# sourceMappingURL=FaithPurchase.js.map