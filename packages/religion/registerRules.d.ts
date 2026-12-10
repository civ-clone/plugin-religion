import Game from '@civ-clone/core-game/Game';
/** Where the add-on's strategies come among a computer player's: before the set's, for the actions they handle. */
export declare const STRATEGY_PRIORITY = 100;
/** The religion, faith and Missionary rules of the tickable religion, and its computer players' strategies, in `game`. */
export declare const register: (game: Game) => void;
export default register;
