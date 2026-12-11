"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fillsPicks = exports.foundingPicks = exports.kindOf = exports.beliefKinds = exports.EnhancerBelief = exports.FollowerBelief = exports.FounderBelief = exports.Belief = void 0;
/**
 * A belief, as a pantheon or a religion can hold it: a class each, named by the class, as the renderer finds its words
 *  by it. What it does is the rules package's: this core gives it no effect. Never registered or saved itself.
 */
class Belief {
}
exports.Belief = Belief;
/**
 * A religion's belief that benefits its founder alone, one of which a religion is founded with. A kind, as Civilization
 *  V has them: never registered or saved itself, as its beliefs are named by their own classes.
 */
class FounderBelief extends Belief {
}
exports.FounderBelief = FounderBelief;
/** A religion's belief that benefits each city following it, one chosen when it's founded and one when enhanced. */
class FollowerBelief extends Belief {
}
exports.FollowerBelief = FollowerBelief;
/** A religion's belief that benefits it as a whole, chosen when it's enhanced. */
class EnhancerBelief extends Belief {
}
exports.EnhancerBelief = EnhancerBelief;
exports.beliefKinds = ['founder', 'follower', 'enhancer'];
/** The kind of `belief`, or null for one of none, as a religion's beliefs were before they had kinds. */
const kindOf = (belief) => belief.prototype instanceof FounderBelief
    ? 'founder'
    : belief.prototype instanceof FollowerBelief
        ? 'follower'
        : belief.prototype instanceof EnhancerBelief
            ? 'enhancer'
            : null;
exports.kindOf = kindOf;
/**
 * What a religion founded with a choice of `beliefs` takes of them: a founder and a follower belief, as Civilization V
 *  founds with, where they hold any of each; an enhancer belief comes only with enhancing. Where they hold beliefs of no
 *  kind only, as before beliefs had kinds, one of those.
 */
const foundingPicks = (beliefs) => {
    const kinds = beliefs.map(exports.kindOf), picks = ['founder', 'follower'].filter((kind) => kinds.includes(kind));
    return picks.length === 0 && kinds.includes(null) ? [null] : picks;
};
exports.foundingPicks = foundingPicks;
/**
 * Whether `chosen` is a choice from `offered` that fills `picks`: as many beliefs of each kind as `picks` asks for, or
 *  as many as `offered` holds of that kind if fewer, each offered and none twice, and nothing else. A pick of no kind
 *  (null) takes a belief of no kind.
 */
const fillsPicks = (picks, offered, chosen) => 
// Something to choose where anything is asked for: a choice of nothing fills no pick.
(chosen.length > 0 || picks.length === 0) &&
    new Set(chosen).size === chosen.length &&
    chosen.every((belief) => offered.includes(belief)) &&
    [...new Set([...picks, ...chosen.map(exports.kindOf)])].every((kind) => chosen.filter((belief) => (0, exports.kindOf)(belief) === kind).length ===
        Math.min(picks.filter((pick) => pick === kind).length, [...new Set(offered)].filter((belief) => (0, exports.kindOf)(belief) === kind).length));
exports.fillsPicks = fillsPicks;
exports.default = Belief;
//# sourceMappingURL=Belief.js.map