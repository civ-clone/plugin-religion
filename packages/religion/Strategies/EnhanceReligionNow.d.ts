import { LandMassRegistry } from '@civ-clone/core-world/LandMassRegistry';
import { PathFinderRegistry } from '@civ-clone/core-world-path/PathFinderRegistry';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import ReligionState from '../lib/state';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Turn from '@civ-clone/core-turn-based-game/Turn';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * A computer player's Great Prophet enhances their religion while it isn't, before it does anything else: in or beside
 *  the holy city it does so at once, with the beliefs its player wants most (`ReligionState#chooseBeliefs`), and
 *  otherwise it walks there. One that has spread its religion already, or can't reach the holy city, is left to the
 *  Missionary's strategy and the Holy Site's.
 *
 * What it does is found once for each square it stands on with the moves it has there, as `PlaceHolySite`'s is.
 */
export declare class EnhanceReligionNow extends Strategy {
  private _landMasses;
  private _pathFinders;
  private _plans;
  private _state;
  private _turn;
  constructor(
    ruleRegistry: RuleRegistry,
    landMasses: LandMassRegistry,
    pathFinders: PathFinderRegistry,
    turn: Turn,
    state: ReligionState
  );
  handles(action: PlayerAction): boolean;
  attempt(action: PlayerAction<Unit>): boolean;
  private plan;
  private wouldEnhance;
  private towards;
}
export default EnhanceReligionNow;
