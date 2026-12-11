import { BeliefKind, BeliefType } from '@civ-clone/core-religion/Belief';
/**
 * A choice from `offered` for `picks`, one belief each: for each pick in turn, the belief of its kind `weight` makes
 *  the most of, of those not chosen yet, the first offered of two as much. A pick of a kind with none left takes none,
 *  as a short pool is filled as far as it goes.
 */
export declare const chooseBeliefs: (
  picks: (BeliefKind | null)[],
  offered: BeliefType[],
  weight?: (belief: BeliefType) => number
) => BeliefType[];
export default chooseBeliefs;
