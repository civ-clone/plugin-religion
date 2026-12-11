"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BuyWithFaith = void 0;
const PlayerAction_1 = __importDefault(require("@civ-clone/core-player/PlayerAction"));
/**
 * A standing offer to buy an item in a city with the player's faith, which the player takes when they choose (`buy`).
 *  What buying costs and does is the rules package's, handed in as `buy`. Its value is the city, which a client already
 *  holds. A city may be offered several, so each is named by its purchase's id as well (`offer`), which a client sends
 *  back with the city's.
 */
class BuyWithFaith extends PlayerAction_1.default {
    constructor(player, purchase, buy) {
        super(player, purchase.city());
        this._buy = buy;
        this._purchase = purchase;
        this.addKey('cost', 'item', 'offer');
    }
    /** Buys it: whether it was bought. */
    buy() {
        return this._buy(this.player(), this._purchase);
    }
    city() {
        return this.value();
    }
    cost() {
        return this._purchase.cost();
    }
    item() {
        return this._purchase.item();
    }
    /** The id of the purchase it takes, which names it among the city's offers. */
    offer() {
        return this._purchase.id();
    }
    perform() {
        this.buy();
    }
    purchase() {
        return this._purchase;
    }
}
exports.BuyWithFaith = BuyWithFaith;
BuyWithFaith.transient = ['_buy', '_purchase'];
exports.default = BuyWithFaith;
//# sourceMappingURL=BuyWithFaith.js.map