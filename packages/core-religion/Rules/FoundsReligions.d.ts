import Player from '@civ-clone/core-player/Player';
import Rule from '@civ-clone/core-rule/Rule';
/**
 * Whether a player is one of those who found the world's pantheons and religions: they do unless a rule says otherwise,
 *  as an add-on's may of a player that is no civilization of its own. One who doesn't founds neither, and doesn't count
 *  towards how many religions the world can have.
 */
export declare class FoundsReligions extends Rule<[Player], boolean> {}
export default FoundsReligions;
