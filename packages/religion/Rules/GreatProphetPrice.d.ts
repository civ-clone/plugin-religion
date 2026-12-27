import Player from '@civ-clone/core-player/Player';
import Rule from '@civ-clone/core-rule/Rule';
/**
 * The listed price of `player`'s next Great Prophet, in faith, when they have had `had` born of their faith already, as
 *  the first rule whose criteria hold says it (`ReligionState#greatProphetFaith`). The add-on's own comes last
 *  (`religion:great-prophet/price`), so another's is taken before it.
 */
export declare class GreatProphetPrice extends Rule<
  [player: Player, had: number],
  number
> {}
export default GreatProphetPrice;
