import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { ReligionType } from './Religion';
/**
 * What a player is offered to found: a religion, at a cost. It is a `FoundReligion`'s value, and its id names that
 *  offer: the rules package keeps one for as long as the religion and the cost stay the same, and makes another when
 *  either changes, so a client holding an older offer can tell that it has gone. Never saved: an offer is made again
 *  from the game's state when the player's actions are next asked for.
 */
export declare class FoundingOffer extends DataObject {
  private _cost;
  private _religion;
  constructor(religion: ReligionType, cost: number);
  cost(): number;
  religion(): ReligionType;
}
export default FoundingOffer;
