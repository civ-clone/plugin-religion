import {
  BeliefKind,
  BeliefType,
  kindOf,
} from '@civ-clone/core-religion/Belief';

/**
 * A choice from `offered` for `picks`, one belief each: for each pick in turn, the belief of its kind `weight` makes
 *  the most of, of those not chosen yet, the first offered of two as much. A pick of a kind with none left takes none,
 *  as a short pool is filled as far as it goes.
 */
export const chooseBeliefs = (
  picks: (BeliefKind | null)[],
  offered: BeliefType[],
  weight: (belief: BeliefType) => number = () => 0
): BeliefType[] =>
  picks.reduce((chosen: BeliefType[], kind) => {
    const [best] = offered
      .filter((belief) => kindOf(belief) === kind && !chosen.includes(belief))
      .map((belief, index): [BeliefType, number, number] => [
        belief,
        weight(belief),
        index,
      ])
      .sort(([, a, aIndex], [, b, bIndex]) => b - a || aIndex - bIndex);

    return best === undefined ? chosen : [...chosen, best[0]];
  }, []);

export default chooseBeliefs;
