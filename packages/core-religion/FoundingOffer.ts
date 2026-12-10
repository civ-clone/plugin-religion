import { DataObject, typeNameOf } from '@civ-clone/core-data-object/DataObject';
import { BeliefType } from './Belief';
import { ReligionType } from './Religion';

/**
 * What a player is offered to found: a religion, at a cost, and the beliefs it may be founded with, one of which they
 *  choose (none, where a game offers no religion beliefs). It is a `FoundReligion`'s value, and its id names that
 *  offer: the rules package keeps one for as long as the religion, the cost and the beliefs stay the same, and makes
 *  another when any changes, so a client holding an older offer can tell that it has gone. Never saved: an offer is made again
 *  from the game's state when the player's actions are next asked for.
 */
export class FoundingOffer extends DataObject {
  private _beliefs: BeliefType[];
  private _cost: number;
  private _religion: ReligionType;

  constructor(
    religion: ReligionType,
    cost: number,
    beliefs: BeliefType[] = []
  ) {
    super();

    this._beliefs = [...beliefs];
    this._cost = cost;
    this._religion = religion;

    this.addKey('beliefs', 'religion', 'cost');
  }

  beliefs(): BeliefType[] {
    return [...this._beliefs];
  }

  /** The offered belief named `name`, if one is: a client names its choice by the class's name, as it's sent. */
  named(name: string): BeliefType | null {
    return this._beliefs.find((belief) => typeNameOf(belief) === name) ?? null;
  }

  cost(): number {
    return this._cost;
  }

  religion(): ReligionType {
    return this._religion;
  }
}

export default FoundingOffer;
