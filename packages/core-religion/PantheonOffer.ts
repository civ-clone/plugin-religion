import { BeliefType } from './Belief';
import { DataObject, typeNameOf } from '@civ-clone/core-data-object/DataObject';

/**
 * What a player is offered to found a pantheon on: the beliefs they may choose from, at a cost. It is a
 *  `FoundPantheon`'s value, and its id names that offer, as a `FoundingOffer`'s does: the rules package keeps one for as
 *  long as the beliefs and the cost stay the same. Never saved.
 */
export class PantheonOffer extends DataObject {
  private _beliefs: BeliefType[];
  private _cost: number;

  constructor(beliefs: BeliefType[], cost: number) {
    super();

    this._beliefs = [...beliefs];
    this._cost = cost;

    this.addKey('beliefs', 'cost');
  }

  beliefs(): BeliefType[] {
    return [...this._beliefs];
  }

  cost(): number {
    return this._cost;
  }

  /** The offered belief named `name`, if one is: a client names its choice by the class's name, as it's sent. */
  named(name: string): BeliefType | null {
    return this._beliefs.find((belief) => typeNameOf(belief) === name) ?? null;
  }
}

export default PantheonOffer;
