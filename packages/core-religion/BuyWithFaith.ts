import City from '@civ-clone/core-city/City';
import FaithPurchase from './FaithPurchase';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';

/**
 * A standing offer to buy an item in a city with the player's faith, which the player takes when they choose (`buy`).
 *  What buying costs and does is the rules package's, handed in as `buy`. Its value is the `FaithPurchase`, so a client
 *  names the offer by the purchase's id: a city may be offered several, each its own.
 */
export class BuyWithFaith extends PlayerAction<FaithPurchase> {
  static readonly transient = ['_buy'];

  private _buy: (player: Player, purchase: FaithPurchase) => boolean;

  constructor(
    player: Player,
    purchase: FaithPurchase,
    buy: (player: Player, purchase: FaithPurchase) => boolean
  ) {
    super(player, purchase);

    this._buy = buy;

    this.addKey('city', 'cost', 'item');
  }

  /** Buys it: whether it was bought. */
  buy(): boolean {
    return this._buy(this.player(), this.value());
  }

  city(): City {
    return this.value().city();
  }

  cost(): number {
    return this.value().cost();
  }

  item() {
    return this.value().item();
  }

  perform(): void {
    this.buy();
  }

  purchase(): FaithPurchase {
    return this.value();
  }
}

export default BuyWithFaith;
