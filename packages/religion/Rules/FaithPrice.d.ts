import Player from '@civ-clone/core-player/Player';
import Rule from '@civ-clone/core-rule/Rule';
/**
 * What `player` pays in faith for `item` (a unit or a building's class, or `Pantheon`, `FoundedReligion` or
 *  `GreatProphet`), as a multiple of its listed price: each rule whose criteria hold multiplies it, and with none it is
 *  the listed price (`ReligionState#price`). A rule set makes its computer players pay by the difficulty level so.
 */
export declare class FaithPrice extends Rule<
  [price: number, player: Player, item: Function],
  number
> {}
export default FaithPrice;
