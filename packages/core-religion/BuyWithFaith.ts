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
export class BuyWithFaith extends PlayerAction<City> {
  static readonly transient = ['_buy', '_purchase'];

  private _buy: (player: Player, purchase: FaithPurchase) => boolean;
  private _purchase: FaithPurchase;

  constructor(
    player: Player,
    purchase: FaithPurchase,
    buy: (player: Player, purchase: FaithPurchase) => boolean
  ) {
    super(player, purchase.city());

    this._buy = buy;
    this._purchase = purchase;

    this.addKey('cost', 'item');
  }

  /** Buys it: whether it was bought. */
  buy(): boolean {
    return this._buy(this.player(), this._purchase);
  }

  city(): City {
    return this.value();
  }

  cost(): number {
    return this._purchase.cost();
  }

  item() {
    return this._purchase.item();
  }

  perform(): void {
    this.buy();
  }

  purchase(): FaithPurchase {
    return this._purchase;
  }
}

export default BuyWithFaith;
