import City from '@civ-clone/core-city/City';
import FaithPurchase from './FaithPurchase';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
/**
 * A standing offer to buy an item in a city with the player's faith, which the player takes when they choose (`buy`).
 *  What buying costs and does is the rules package's, handed in as `buy`. Its value is the city, which a client
 *  already holds, so a client names the offer by the city with the item and the cost it was shown, which must match
 *  `item` and `cost`.
 */
export declare class BuyWithFaith extends PlayerAction<City> {
    static readonly transient: string[];
    private _buy;
    private _purchase;
    constructor(player: Player, purchase: FaithPurchase, buy: (player: Player, purchase: FaithPurchase) => boolean);
    /** Buys it: whether it was bought. */
    buy(): boolean;
    city(): City;
    cost(): number;
    item(): typeof import("@civ-clone/core-unit/Unit").Unit;
    perform(): void;
    purchase(): FaithPurchase;
}
export default BuyWithFaith;
