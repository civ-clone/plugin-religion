import City from '@civ-clone/core-city/City';
import FaithPurchase from './FaithPurchase';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
/**
 * A standing offer to buy an item in a city with the player's faith, which the player takes when they choose (`buy`).
 *  What buying costs and does is the rules package's, handed in as `buy`. Its value is the `FaithPurchase`, so a client
 *  names the offer by the purchase's id: a city may be offered several, each its own.
 */
export declare class BuyWithFaith extends PlayerAction<FaithPurchase> {
  static readonly transient: string[];
  private _buy;
  constructor(
    player: Player,
    purchase: FaithPurchase,
    buy: (player: Player, purchase: FaithPurchase) => boolean
  );
  /** Buys it: whether it was bought. */
  buy(): boolean;
  city(): City;
  cost(): number;
  item(): import('@civ-clone/core-city-build/Buildable').IBuildable;
  perform(): void;
  purchase(): FaithPurchase;
}
export default BuyWithFaith;
