import { AdditionalDataRegistry } from '@civ-clone/core-data-object/AdditionalDataRegistry';
import AdditionalData from '@civ-clone/core-data-object/AdditionalData';
import City from '@civ-clone/core-city/City';
import Game from '@civ-clone/core-game/Game';
import Missionary from './Missionary';
/** A city's religion, as a client shows it: each religion named by its class. */
export type CityReligion = {
  /** What most of its citizens follow, if any religion. */
  follows: string | null;
  /** The religion it is the holy city of, if any. */
  holyCityOf: string | null;
  /** The beliefs the religion it follows holds, each named by its class. */
  beliefs: string[];
  /** How many of its citizens follow each religion, most first. */
  followers: {
    religion: string;
    count: number;
  }[];
};
/** How many times a Missionary or a Great Prophet can still spread its religion, of how many it could. */
export type UnitSpreads = {
  left: number;
  of: number;
};
/** How many times a Missionary or a Great Prophet can still spread its religion, of how many it could. */
export declare const unitSpreads: (
  unit: Missionary,
  game?: Game
) => UnitSpreads | null;
/** What a city can buy with its player's faith now: the item by its class's name, and the cost, which the client sends
 *  back with the city's id to buy it. */
export type CityFaithPurchase = {
  item: string;
  cost: number;
};
/** One thing a city can buy with faith, with the id of the offer the page sends back. */
export type CityFaithPurchaseOffer = {
  id: string;
  item: string;
  cost: number;
};
/** `city`'s religion, as plain data a client can be sent: its own player's, or another's, as last seen. */
export declare const cityReligion: (city: City, game?: Game) => CityReligion;
/** Each city's religion, as `religion`: as the engine's own packages give a city's citizens; what it can buy with
 *  faith, as `faithPurchase` (its Missionary), or null, and as `faithPurchases`, each with its id; how many times each Missionary and Great Prophet can still spread its religion,
 *  as `spreads`; each player's pantheon, as `pantheon`, the belief it holds by its class's name, or null; and what their Religion report shows, as `religionReport`. */
export declare const getAdditionalData: (game?: Game) => AdditionalData[];
export declare const register: (
  game?: Game,
  additionalDataRegistry?: AdditionalDataRegistry
) => void;
export default register;
