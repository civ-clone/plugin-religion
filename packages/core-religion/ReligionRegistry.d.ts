import { ReligionType } from './Religion';
/** The religions a game can found, in the order they're offered. A package of religions registers its own. */
export declare class ReligionRegistry {
    private _religions;
    entries(): ReligionType[];
    register(...religions: ReligionType[]): void;
}
/** Each game's religions: classes, which a save names (`FoundedReligion#religion`) and `game.classes` resolves. */
export declare const religions: import("@civ-clone/core-game/Extension").Extension<ReligionRegistry>;
export default ReligionRegistry;
