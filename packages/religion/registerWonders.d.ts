import {
  Condition,
  Requirement,
} from '@civ-clone/core-requirement/Requirement';
import City from '@civ-clone/core-city/City';
import Game from '@civ-clone/core-game/Game';
import ReligionState from './lib/state';
import Wonder from '@civ-clone/core-wonder/Wonder';
/**
 * The advance a city's player needs before it can build each religious Wonder, as the sets' own Wonders have theirs:
 *  entries in the game's `requirements`, so the Civilopedia says "Needs …". Each is an advance every set has, of the
 *  same class in each: Ceremonial Burial and Philosophy are in Civilization's and Civilization II's alike. Monotheism is
 *  only Civilization II's, so Hagia Sophia and Borobudur need one of Monotheism or, under Civilization's sets, which
 *  have no Monotheism, Religion, the advance Civilization's Michelangelo's Chapel needs: a player can only ever
 *  discover the one their set has.
 */
export declare const requiresAdvance: Requirement[];
/**
 * A city that is the holy city of a religion, any player's, as it stands now: one taken from the religion's founder is
 *  still its holy city, now its new owner's. A holy city stays one for as long as it stands.
 */
export declare const holyCity: Condition;
/**
 * Borobudur is built only in a holy city (`holyCity`). Like the advances, an entry in the game's `requirements`, so the
 *  Civilopedia and the reasons a city can't build it say so, and its rule shares its id.
 */
export declare const requiresHolyCity: Requirement[];
/** Whether `city` stands and has a `WonderType` standing in it. */
export declare const hasWonder: (
  game: Game,
  city: City | null,
  WonderType: typeof Wonder
) => boolean;
/**
 * The religious Wonders, when the Religion add-on is on: Civilization V's Stonehenge, Great Mosque of Djenné, Hagia
 *  Sophia and Borobudur, adapted. That each is built once in the world, that a completed one is the world's, and how a
 *  computer player wants any Wonder are the set's own rules, which apply to every Wonder.
 */
export declare const registerWonders: (
  game: Game,
  state: ReligionState
) => void;
export default registerWonders;
