import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import ReligionState from './lib/state';
import UseMissionary from './Strategies/UseMissionary';
import Tile from '@civ-clone/core-world/Tile';
/**
 * Whether `player` may have a Holy Site built on `tile` in `game`: a land tile one of their cities can work, not a
 *  city's own, with no Holy Site or great improvement (an Academy, say) on it yet. In a game with borders it's within
 *  the player's, as Civilization V's; in one without, a city's tiles stand in for those lands. It takes the place of any
 *  farming or mining there, as Civilization V's does; roads stay.
 */
export declare const holySiteAllowed: (
  game: Game,
  state: ReligionState
) => (player: Player, tile: Tile) => boolean;
/**
 * The Holy Site in `game`: a Great Prophet standing on a square its player may have one on can build it there, at once,
 *  and is used up, as Civilization V's; the square then gathers HOLY_SITE_FAITH faith for the city working it. A
 *  computer player's Great Prophet that `useMissionary`, the Missionary's strategy, has nothing for builds one
 *  (`PlaceHolySite`), from `priority` among their strategies, after the Missionary's.
 */
export declare const registerHolySite: (
  game: Game,
  state: ReligionState,
  priority: number,
  useMissionary: UseMissionary
) => void;
export default registerHolySite;
