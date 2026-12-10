import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';
/**
 * A computer player founds a religion as soon as they can. Founding is a standing offer, which a computer player isn't
 *  asked about, so this looks for it before each turn.
 */
export declare class FoundReligionNow extends Strategy {
  handles(action: PlayerAction): boolean;
  attempt(action: PlayerAction): boolean;
}
export default FoundReligionNow;
