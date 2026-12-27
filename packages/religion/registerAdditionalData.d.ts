import { AdditionalDataRegistry } from '@civ-clone/core-data-object/AdditionalDataRegistry';
import AdditionalData from '@civ-clone/core-data-object/AdditionalData';
import City from '@civ-clone/core-city/City';
import Game from '@civ-clone/core-game/Game';
import Missionary from './Missionary';
import Unit from '@civ-clone/core-unit/Unit';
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
/** The religion a Missionary, a Great Prophet or an Inquisitor carries, by its class's name: null for one with none, or another unit. */
export declare const unitReligion: (unit: Unit, game?: Game) => string | null;
/**
 * One thing a city can buy with its player's faith now: the item by its class's name, the cost, and the offer's id,
 *  which the client sends back with the city's id to buy it.
 */
export type CityFaithPurchaseOffer = {
  id: string;
  item: string;
  cost: number;
};
/** `city`'s religion, as plain data a client can be sent: its own player's, or another's, as last seen. */
export declare const cityReligion: (city: City, game?: Game) => CityReligion;
/** Each city's religion, as `religion`: as the engine's own packages give a city's citizens; what it can buy with
 *  faith, as `faithPurchases`, each with its offer's id; how many times each Missionary and Great Prophet can still spread its religion,
 *  as `spreads`, and the religion it carries, as `religion`, which the orders to spread and enhance one say too; each player's pantheon, as `pantheon`, the belief it holds by its class's name, or null; and what their Religion report shows, as `religionReport`. */
export declare const getAdditionalData: (game?: Game) => AdditionalData[];
export declare const register: (
  game?: Game,
  additionalDataRegistry?: AdditionalDataRegistry
) => void;
export default register;
