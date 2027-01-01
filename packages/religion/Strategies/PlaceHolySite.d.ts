import { LandMassRegistry } from '@civ-clone/core-world/LandMassRegistry';
import { PathFinderRegistry } from '@civ-clone/core-world-path/PathFinderRegistry';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import ReligionState from '../lib/state';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Tile from '@civ-clone/core-world/Tile';
import Turn from '@civ-clone/core-turn-based-game/Turn';
import Unit from '@civ-clone/core-unit/Unit';
import { WorkedTileRegistry } from '@civ-clone/core-city/WorkedTileRegistry';
/**
 * A computer player's Great Prophet that the Missionary's strategy has nothing for builds a Holy Site: where it stands,
 *  if it may, or else on a tile it can walk to. Of those, it prefers one a city of its player's already works, where the
 *  faith comes at once, then one with no Mine or Irrigation to lose, and then the nearest. While it has cities enough to
 *  spread its religion to, and a way there, `UseMissionary` has it spread, as a Great Prophet's first use is its
 *  religion; whether it has is asked of that strategy itself (`spreads`), so a prophet whose only cities are out of
 *  reach, or blocked for now, builds rather than idles. One that has spread can't build, so this has nothing for it.
 *
 * What it does is found once for each square it stands on with the moves it has there, as asking whether this handles
 *  a unit, then acting on it, would find it twice. A move that doesn't happen has it build where it stands, or leaves it
 *  to the set's strategies for the rest of the turn there. It keeps to the tile it set out for while it may still have
 *  one there and get there: the nearest of several changes as it walks, and it could go back and forth between them.
 */
export declare class PlaceHolySite extends Strategy {
  private _allowed;
  private _landMasses;
  private _losesNothing;
  private _pathFinders;
  private _plans;
  private _setOutFor;
  private _spreads;
  private _state;
  private _turn;
  private _workedTiles;
  constructor(
    ruleRegistry: RuleRegistry,
    landMasses: LandMassRegistry,
    pathFinders: PathFinderRegistry,
    turn: Turn,
    workedTiles: WorkedTileRegistry,
    state: ReligionState,
    allowed: (player: Player, tile: Tile) => boolean,
    spreads: (unit: Unit) => boolean,
    losesNothing: (tile: Tile) => boolean
  );
  handles(action: PlayerAction): boolean;
  /** Whether `unit` has a square to build on, here or a step towards one, whatever else it could do. */
  couldBuild(unit: Unit): boolean;
  attempt(action: PlayerAction<Unit>): boolean;
  private plan;
  private worked;
  private worth;
  private sites;
  private step;
  private towards;
}
export default PlaceHolySite;
