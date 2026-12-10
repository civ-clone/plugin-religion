/**
 * The faith every city produces a turn: a simplification, standing in for the Shrine and Temple, pantheon and early
 *  beliefs that make Civilization V's first religions in the turn 40s to 60s, as this has none of them yet.
 */
export declare const CITY_FAITH = 3;
/** The faith a city following any religion produces besides: the first benefit, standing in for beliefs. */
export declare const FOLLOWING_CITY_FAITH = 1;
/**
 * What founding the first religion costs, and how much more each one after: Civilization V's Great Prophet's
 *  (RELIGION_MIN_FAITH_FIRST_PROPHET 200, RELIGION_FAITH_DELTA_NEXT_PROPHET 100), spent at once to found, as no
 *  Prophet is born here.
 */
export declare const FIRST_FOUNDING_COST = 200;
export declare const NEXT_FOUNDING_COST = 100;
/**
 * How many religions a game can have: half the players, and one more, as Civilization V's world sizes come to (2 for a
 *  duel to 7 for a huge world).
 */
export declare const maxReligions: (players: number) => number;
/** The pressure of no religion, for each citizen (RELIGION_ATHEISM_PRESSURE_PER_POP). */
export declare const PRESSURE_PER_CITIZEN = 1000;
/** A new religion's pressure on its holy city (RELIGION_INITIAL_FOUNDING_CITY_PRESSURE), beyond all there before. */
export declare const FOUNDING_PRESSURE = 5000;
/** What a city following a religion presses on each city near it a turn (the standard speed's 60)... */
export declare const NEIGHBOUR_PRESSURE = 60;
/** ...how near (RELIGION_ADJACENT_CITY_DISTANCE)... */
export declare const NEIGHBOUR_DISTANCE = 10;
/** ...and how many times as hard a religion's holy city presses (RELIGION_PER_TURN_FOUNDING_CITY_PRESSURE). */
export declare const HOLY_CITY_MULTIPLIER = 5;
/** What a Missionary's spreading presses on a city (its ReligiousStrength), and how many times it can (ReligionSpreads). */
export declare const MISSIONARY_PRESSURE = 1000;
export declare const MISSIONARY_SPREADS = 2;
/** What a Missionary costs, in shields, as Settlers do: Civilization V buys it with faith (200), which this does not yet. */
export declare const MISSIONARY_COST = 30;
