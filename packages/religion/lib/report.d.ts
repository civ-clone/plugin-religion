import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import { FoundingRefusal, ReligionState } from './state';
/** A religion founded in the world, as a player's report shows it. */
export type ReportedReligion = {
    /** The religion, by its class's name. */
    religion: string;
    /** Its founder's civilization, by its class's name: null for one the player hasn't met. */
    founder: string | null;
    /** Whether the player founded it. */
    own: boolean;
    /** The beliefs it holds, each by its class's name. */
    beliefs: string[];
    /** The turn it was founded on. */
    turn: number;
    /** How many cities in the world follow it, and how many of them are the player's. */
    cities: number;
    ownCities: number;
    /** Its holy city's name, and its founder's civilization, by whose list it's named: for the player's own only. */
    holyCity: {
        name: string;
        civilization: string;
    } | null;
};
/** What a player's Religion report shows: theirs, the world's, and why they can't found what they haven't. */
export type ReligionReport = {
    /** The faith they have, and their cities gather a turn. */
    faith: number;
    faithPerTurn: number;
    /** Their pantheon's belief, by its class's name, if they have one. */
    pantheon: string | null;
    /** Why they can't found a pantheon now, or null when they can, and what it costs. */
    pantheonRefusal: FoundingRefusal | null;
    pantheonCost: number;
    /** How many pantheons the world has. */
    pantheons: number;
    /** Why they can't found a religion now, or null when they can, and what it costs. */
    foundingRefusal: FoundingRefusal | null;
    foundingCost: number;
    /** How many religions the world can have, and how many are left to found. */
    religionsAllowed: number;
    religionsLeft: number;
    /** Every religion founded, in the order they were. */
    religions: ReportedReligion[];
    /** How many of their cities follow no religion. */
    citiesWithoutReligion: number;
};
export declare const setSeenCityMeets: (check: () => boolean) => void;
export declare const setAlsoMet: (check: (player: Player, other: Player, game: Game) => boolean) => void;
/**
 * `player`'s Religion report. Another player is named only once `player` has met them, as the renderer names no
 *  civilization the player hasn't (#59): any dealings between them, or, under rules where it counts, a city of theirs,
 *  held or founded, the player has seen. Another's holy city isn't sent.
 */
export declare const religionReport: (player: Player, state: ReligionState, game: Game) => ReligionReport;
export default religionReport;
