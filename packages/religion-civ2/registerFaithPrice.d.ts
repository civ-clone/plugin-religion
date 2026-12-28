import Game from '@civ-clone/core-game/Game';
/**
 * Computer players pay in faith in `game` as they do for what their cities build (civ2-difficulty's `shieldRows`, of a
 *  human's 10): 150% on Chieftain, 130% on Warlord, 120% on Prince, what's listed on King, 90% on Emperor and 80% on
 *  Deity, and up to 2 of the 10 rows less above Warlord late in the game while a human leads (so 60% on
 *  Deity). A human pays what's listed at every
 *  level.
 */
export declare const registerFaithPrice: (game: Game) => void;
export default registerFaithPrice;
