import Move from '@civ-clone/base-unit-action-move/Move';
import { PathFinderRegistry } from '@civ-clone/core-world-path/PathFinderRegistry';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** `unit`'s move that takes the first step on a path to `to`, or null where there's no path, or no such move now. */
export declare const stepTowards: (
  unit: Unit,
  to: Tile,
  pathFinders: PathFinderRegistry
) => Move | null;
export default stepTowards;
