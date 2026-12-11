/**
 * A belief, as a pantheon or a religion can hold it: a class each, named by the class, as the renderer finds its words
 *  by it. What it does is the rules package's: this core gives it no effect. Never registered or saved itself.
 */
export class Belief {}

export type BeliefType = typeof Belief;

/**
 * A religion's belief that benefits its founder alone, one of which a religion is founded with. A kind, as Civilization
 *  V has them: never registered or saved itself, as its beliefs are named by their own classes.
 */
export class FounderBelief extends Belief {}

/** A religion's belief that benefits each city following it, one chosen when it's founded and one when enhanced. */
export class FollowerBelief extends Belief {}

/** A religion's belief that benefits it as a whole, chosen when it's enhanced. */
export class EnhancerBelief extends Belief {}

/** The kinds of a religion's beliefs, in the order a religion takes them. */
export type BeliefKind = 'founder' | 'follower' | 'enhancer';

export const beliefKinds: BeliefKind[] = ['founder', 'follower', 'enhancer'];

/** The kind of `belief`, or null for one of none, as a religion's beliefs were before they had kinds. */
export const kindOf = (belief: BeliefType): BeliefKind | null =>
  belief.prototype instanceof FounderBelief
    ? 'founder'
    : belief.prototype instanceof FollowerBelief
    ? 'follower'
    : belief.prototype instanceof EnhancerBelief
    ? 'enhancer'
    : null;

/**
 * What a religion founded with a choice of `beliefs` takes of them: one of each kind they hold, in the order a religion
 *  takes them, then one of no kind, as beliefs were chosen before they had kinds.
 */
export const foundingPicks = (beliefs: BeliefType[]): (BeliefKind | null)[] =>
  [...beliefKinds, null].filter((kind) =>
    beliefs.some((belief) => kindOf(belief) === kind)
  );

/**
 * Whether `chosen` is a choice from `offered` that fills `picks`: as many beliefs of each kind as `picks` asks for, or
 *  as many as `offered` holds of that kind if fewer, each offered and none twice, and nothing else. A pick of no kind
 *  (null) takes a belief of no kind.
 */
export const fillsPicks = (
  picks: (BeliefKind | null)[],
  offered: BeliefType[],
  chosen: BeliefType[]
): boolean =>
  new Set(chosen).size === chosen.length &&
  chosen.every((belief) => offered.includes(belief)) &&
  [...new Set([...picks, ...chosen.map(kindOf)])].every(
    (kind) =>
      chosen.filter((belief) => kindOf(belief) === kind).length ===
      Math.min(
        picks.filter((pick) => pick === kind).length,
        offered.filter((belief) => kindOf(belief) === kind).length
      )
  );

export default Belief;
