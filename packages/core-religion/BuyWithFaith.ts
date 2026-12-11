import City from '@civ-clone/core-city/City';
import FaithPurchase from './FaithPurchase';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';

/**
 * A standing offer to buy an item in a city with the player's faith, which the player takes when they choose (`buy`).
 *  What buying costs and does is the rules package's, handed in as `buy`. Its value is the city, which a client already
 *  holds. A city may be offered several, so each is named by its purchase's id as well (`offer`), which a client sends
 *  back with the city's.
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

    this.addKey('cost', 'item', 'offer');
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

  /** The id of the purchase it takes, which names it among the city's offers. */
  offer(): string {
    return this._purchase.id();
  }

  perform(): void {
    this.buy();
  }

  purchase(): FaithPurchase {
    return this._purchase;
  }
}

export default BuyWithFaith;
