import Rule from '@civ-clone/core-rule/Rule';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * How many more times a Missionary or Great Prophet can spread its religion than it otherwise could: each rule whose
 *  criteria hold for the unit adds what it returns (`ReligionState#spreadsOf`).
 */
export declare class ExtraSpreads extends Rule<[Unit], number> {
}
export default ExtraSpreads;
