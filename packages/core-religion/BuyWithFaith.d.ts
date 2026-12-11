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
export declare class BuyWithFaith extends PlayerAction<City> {
  static readonly transient: string[];
  private _buy;
  private _purchase;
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
  /** The id of the purchase it takes, which names it among the city's offers. */
  offer(): string;
  perform(): void;
  purchase(): FaithPurchase;
}
export default BuyWithFaith;
