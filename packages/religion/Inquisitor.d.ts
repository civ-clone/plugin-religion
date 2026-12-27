import Land from '@civ-clone/base-unit-type-land/Land';
/**
 * A unit that removes other religions than the one it carries (`UnitReligion`) from its player's cities, and keeps
 *  other religions' Missionaries and Great Prophets from spreading theirs in one it stands in or beside. No Missionary:
 *  it spreads nothing.
 */
export declare class Inquisitor extends Land {}
export default Inquisitor;
