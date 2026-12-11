import Game from '@civ-clone/core-game/Game';
import ReligionState from './lib/state';
/**
 * What the beliefs that change what a city makes do: more food, shields, gold, research or faith, from the squares it
 *  works, the buildings it has or the citizens following its religion. Each works through the yield rules every rule
 *  set runs (`CityTileYield`, `CityYield`, `YieldModifier`) and the yields both sets share (Food, Production, Gold,
 *  Research, Faith), so it does the same under any rules.
 *
 * A square is matched by the names of its terrain and the terrain features on it, as the sets name them: Civ1's Arctic
 *  is Civ2's Glacier, and Civ1's River is a terrain where Civ2's is a feature, so a belief names both. A belief that
 *  needs a terrain feature some sets haven't is offered only where the game has one of those it names
 *  (`ReligionState#needs`).
 */
export declare const registerBeliefRules: (
  game: Game,
  state: ReligionState
) => void;
export default registerBeliefRules;
