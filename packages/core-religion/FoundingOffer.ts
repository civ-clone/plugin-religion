import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { ReligionType } from './Religion';

/**
 * What a player is offered to found: a religion, at a cost. It is a `FoundReligion`'s value, and its id names that
 *  offer: the rules package keeps one for as long as the religion and the cost stay the same, and makes another when
 *  either changes, so a client holding an older offer can tell that it has gone. Never saved: an offer is made again
 *  from the game's state when the player's actions are next asked for.
 */
export class FoundingOffer extends DataObject {
  private _cost: number;
  private _religion: ReligionType;

  constructor(religion: ReligionType, cost: number) {
    super();

    this._cost = cost;
    this._religion = religion;

    this.addKey('religion', 'cost');
  }

  cost(): number {
    return this._cost;
  }

  religion(): ReligionType {
    return this._religion;
  }
}

export default FoundingOffer;
