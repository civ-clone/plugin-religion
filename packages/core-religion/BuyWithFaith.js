"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BuyWithFaith = void 0;
const PlayerAction_1 = __importDefault(require("@civ-clone/core-player/PlayerAction"));
/**
 * A standing offer to buy an item in a city with the player's faith, which the player takes when they choose (`buy`).
 *  What buying costs and does is the rules package's, handed in as `buy`. Its value is the `FaithPurchase`, so a client
 *  names the offer by the purchase's id: a city may be offered several, each its own.
 */
class BuyWithFaith extends PlayerAction_1.default {
    constructor(player, purchase, buy) {
        super(player, purchase);
        this._buy = buy;
        this.addKey('city', 'cost', 'item');
    }
    /** Buys it: whether it was bought. */
    buy() {
        return this._buy(this.player(), this.value());
    }
    city() {
        return this.value().city();
    }
    cost() {
        return this.value().cost();
    }
    item() {
        return this.value().item();
    }
    perform() {
        this.buy();
    }
    purchase() {
        return this.value();
    }
}
exports.BuyWithFaith = BuyWithFaith;
BuyWithFaith.transient = ['_buy'];
exports.default = BuyWithFaith;
//# sourceMappingURL=BuyWithFaith.js.map