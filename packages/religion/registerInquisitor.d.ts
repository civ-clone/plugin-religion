import Game from '@civ-clone/core-game/Game';
import ReligionState from './lib/state';
/**
 * The Inquisitor in `game`, which only faith buys (`ReligionState#purchasesIn`), what it does, and a Great Prophet's
 *  ending of a holy city its player has taken; with the computer players' strategies for each, from `priority` among
 *  theirs: before the Missionary's, and after enhancing.
 */
export declare const registerInquisitor: (
  game: Game,
  state: ReligionState,
  priority: number
) => void;
export default registerInquisitor;
