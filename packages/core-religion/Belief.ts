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
 * What a religion founded with a choice of `beliefs` takes of them: a founder and a follower belief, as Civilization V
 *  founds with, where they hold any of each; an enhancer belief comes only with enhancing. Where they hold beliefs of no
 *  kind only, as before beliefs had kinds, one of those.
 */
export const foundingPicks = (beliefs: BeliefType[]): (BeliefKind | null)[] => {
  const kinds = beliefs.map(kindOf),
    picks = (['founder', 'follower'] as BeliefKind[]).filter((kind) =>
      kinds.includes(kind)
    );

  return picks.length === 0 && kinds.includes(null) ? [null] : picks;
};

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
  // Something to choose where anything is asked for: a choice of nothing fills no pick.
  (chosen.length > 0 || picks.length === 0) &&
  new Set(chosen).size === chosen.length &&
  chosen.every((belief) => offered.includes(belief)) &&
  [...new Set([...picks, ...chosen.map(kindOf)])].every(
    (kind) =>
      chosen.filter((belief) => kindOf(belief) === kind).length ===
      Math.min(
        picks.filter((pick) => pick === kind).length,
        [...new Set(offered)].filter((belief) => kindOf(belief) === kind).length
      )
  );

export default Belief;
