import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
import { ReligionType } from './Religion';
/** A religion a player has founded: which, by whom, its holy city, and on which turn. */
export declare class FoundedReligion extends DataObject {
    static readonly transient: string[];
    private _founder;
    private _foundedReligionRegistry;
    private _holyCity;
    private _religion;
    private _turn;
    constructor(religion: ReligionType, founder: Player, holyCity: City, turn: number, registry: FoundedReligionRegistry);
    founder(): Player;
    holyCity(): City;
    registry(): FoundedReligionRegistry;
    religion(): ReligionType;
    turn(): number;
}
export declare class FoundedReligionRegistry extends EntityRegistry<FoundedReligion> {
    constructor();
    /** The religion `player` founded, if any: a player founds one at most. */
    byFounder(player: Player): FoundedReligion | null;
    byReligion(religion: ReligionType): FoundedReligion | null;
}
/** The religions founded in a game, saved with it. */
export declare const foundedReligions: import("@civ-clone/core-game/Extension").Extension<FoundedReligionRegistry>;
export default FoundedReligion;
