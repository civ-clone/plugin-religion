import Move from '@civ-clone/base-unit-action-move/Move';
import Path from '@civ-clone/core-world-path/Path';
import { PathFinderRegistry } from '@civ-clone/core-world-path/PathFinderRegistry';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';

/** `unit`'s move that takes the first step on a path to `to`, or null where there's no path, or no such move now. */
export const stepTowards = (
  unit: Unit,
  to: Tile,
  pathFinders: PathFinderRegistry
): Move | null => {
  const path = Path.for(unit, unit.tile(), to, pathFinders);

  if (!path) {
    return null;
  }

  const [next] = path.entries().filter((tile) => tile !== unit.tile());

  if (next === undefined || !next.isNeighbourOf(unit.tile())) {
    return null;
  }

  return (
    (unit.actions(next).find((action) => action.constructor === Move) as
      | Move
      | undefined) ?? null
  );
};

export default stepTowards;
