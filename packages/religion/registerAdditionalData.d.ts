import { AdditionalDataRegistry } from '@civ-clone/core-data-object/AdditionalDataRegistry';
import AdditionalData from '@civ-clone/core-data-object/AdditionalData';
import City from '@civ-clone/core-city/City';
import Game from '@civ-clone/core-game/Game';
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
/** `city`'s religion, as plain data a client can be sent: its own player's, or another's, as last seen. */
export declare const cityReligion: (city: City, game?: Game) => CityReligion;
/** Each city's religion, as `religion`: as the engine's own packages give a city's citizens; and each player's
 *  pantheon, as `pantheon`, the belief it holds by its class's name, or null. */
export declare const getAdditionalData: (game?: Game) => AdditionalData[];
export declare const register: (
  game?: Game,
  additionalDataRegistry?: AdditionalDataRegistry
) => void;
export default register;
