import { BeliefType } from './Belief';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
/**
 * What a player is offered to found a pantheon on: the beliefs they may choose from, at a cost. It is a
 *  `FoundPantheon`'s value, and its id names that offer, as a `FoundingOffer`'s does: the rules package keeps one for as
 *  long as the beliefs and the cost stay the same. Never saved.
 */
export declare class PantheonOffer extends DataObject {
    private _beliefs;
    private _cost;
    constructor(beliefs: BeliefType[], cost: number);
    beliefs(): BeliefType[];
    cost(): number;
    /** The offered belief named `name`, if one is: a client names its choice by the class's name, as it's sent. */
    named(name: string): BeliefType | null;
}
export default PantheonOffer;
