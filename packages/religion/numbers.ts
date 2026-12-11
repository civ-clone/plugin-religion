// The numbers of the tickable religion: a Civilization V-shaped reading of the core (civ-clone/web-renderer#1825).
//  Where Civilization V (Brave New World, standard speed) has the number, it's taken from there; where this simplifies
//  it, it says so. Which of these stay is for play to show.

/**
 * The faith a city following any religion produces: the first benefit, standing in for beliefs. A city that follows
 *  none produces none of its own, as in Civilization V, whose faith comes from buildings: here the Shrine, Temple and
 *  Cathedral, and the religious Wonders.
 */
export const FOLLOWING_CITY_FAITH = 1;

/**
 * What founding the first religion costs, and how much more each one after: after Civilization V's Great Prophet's
 *  (RELIGION_MIN_FAITH_FIRST_PROPHET 200, RELIGION_FAITH_DELTA_NEXT_PROPHET 100), spent at once to found, as no
 *  Prophet is born here. The first costs less, as a Civ1 city grows more slowly than a Civilization V one, and so
 *  builds its Shrine later.
 */
export const FIRST_FOUNDING_COST = 150;
export const NEXT_FOUNDING_COST = 100;

/**
 * How many religions a game can have: half the players, rounded up, and one more, as Civilization V's world sizes come
 *  to (2 for a duel to 7 for a huge world, each an even number of players). An odd number rounds up, so 3 players have
 *  room for 3.
 */
export const maxReligions = (players: number): number =>
  Math.ceil(players / 2) + 1;

/** The pressure of no religion, for each citizen (RELIGION_ATHEISM_PRESSURE_PER_POP). */
export const PRESSURE_PER_CITIZEN = 1000;

/** A new religion's pressure on its holy city (RELIGION_INITIAL_FOUNDING_CITY_PRESSURE), beyond all there before. */
export const FOUNDING_PRESSURE = 5000;

/** What a city following a religion presses on each city near it a turn (the standard speed's 60)... */
export const NEIGHBOUR_PRESSURE = 60;

/** ...how near (RELIGION_ADJACENT_CITY_DISTANCE)... */
export const NEIGHBOUR_DISTANCE = 10;

/** ...and how many times as hard a religion's holy city presses (RELIGION_PER_TURN_FOUNDING_CITY_PRESSURE). */
export const HOLY_CITY_MULTIPLIER = 5;

/**
 * The share of a city's pressure from its neighbours that fades each turn, so that it levels out where what they press
 *  on it a turn is as much as fades: a neighbour's at NEIGHBOUR_PRESSURE / PRESSURE_FADE, a holy city's five times
 *  that. Civilization V's pressure doesn't build up either: it is worked out afresh each turn. What a Missionary or a
 *  Great Prophet spreads, and a holy city's own religion there, don't fade (`LastingPressure`).
 */
export const PRESSURE_FADE = 0.1;

/** What a Missionary's spreading presses on a city (its ReligiousStrength), and how many times it can (ReligionSpreads). */
export const MISSIONARY_PRESSURE = 2000;
export const MISSIONARY_SPREADS = 2;

/** What a Missionary costs, in shields, as Settlers do. */
export const MISSIONARY_COST = 30;

/**
 * What a Missionary costs bought with faith, in a city following its player's religion: Civilization V's is 200, but
 *  faith comes slower here, a few a turn, where founding costs 200, so less.
 */
export const MISSIONARY_FAITH_COST = 60;

/**
 * What founding a pantheon costs, the first in a game and how much more each one after: Civilization V's
 *  (RELIGION_MIN_FAITH_FIRST_PANTHEON 10, RELIGION_GAME_FAITH_DELTA_NEXT_PANTHEON 5). A pantheon isn't needed to found a
 *  religion here, as it is in Civilization V: founding is as it was before pantheons.
 */
export const FIRST_PANTHEON_COST = 10;
export const NEXT_PANTHEON_COST = 5;

/** Whether a belief one player's pantheon holds is no longer offered to any other, as in Civilization V. */
export const PANTHEON_BELIEFS_EXCLUSIVE = true;

// What each pantheon belief does: this plugin's own beliefs, so its own numbers, each working only on what the plugin
//  owns (faith, pressure, Missionaries), so that it does the same under any rules.

/** Hearth Spirits: the faith each of the player's cities gathers besides. */
export const HEARTH_SPIRITS_FAITH = 1;

/** Wandering Teachers: how many more times each of the player's Missionaries can spread its religion. */
export const WANDERING_TEACHERS_SPREADS = 1;

/**
 * Sacred Flame: how much harder, in percent, the player's cities press their religion on the cities near them. A
 *  Missionary's spreading is as strong as ever.
 */
export const SACRED_FLAME_PERCENT = 50;

/**
 * Steadfast Hearts: how much less hard, in percent, other players' cities near the player's press their religions on
 *  them. A Missionary's spreading is as strong as ever.
 */
export const STEADFAST_HEARTS_PERCENT = 25;

// What each religion belief does: this plugin's own beliefs, each held by one religion at most, so its own numbers. A
//  religion is founded with a founder and a follower belief, and enhanced with a second follower and an enhancer, as
//  Civilization V's is.

/** Devotion: the faith each city following the religion gathers besides. */
export const DEVOTION_FAITH = 1;

/** Fervour: how much harder, in percent, cities following the religion press it on the cities near them. */
export const FERVOUR_PERCENT = 25;

/** Pilgrim Roads: the holy city gathers 1 more faith for each of these many cities following its religion, anywhere. */
export const PILGRIM_ROADS_CITIES = 2;

/** Sanctuary: how much less hard, in percent, other religions press on cities following the religion. */
export const SANCTUARY_PERCENT = 25;

/** Long Roads: how near, in squares, cities following the religion press it, rather than NEIGHBOUR_DISTANCE. */
export const LONG_ROADS_DISTANCE = 13;

/** Humble Orders: how much less, in percent, the religion's Missionaries cost, in faith and in shields. */
export const HUMBLE_ORDERS_PERCENT = 30;

/** Burning Zeal: how much harder, in percent, the religion's Missionaries press it. */
export const BURNING_ZEAL_PERCENT = 25;

/**
 * Chosen Voice: the faith at which the religion's founder's Great Prophets are born, rather than GREAT_PROPHET_FAITH,
 *  and how much harder, in percent, they press it.
 */
export const CHOSEN_VOICE_FAITH = 150;
export const CHOSEN_VOICE_PERCENT = 25;

/**
 * How much a computer player wants each belief, when it chooses among those offered: the highest of each kind. A
 *  belief's own weight, or this where it has none. Which beliefs suit a computer player best is for play to show.
 */
export const BELIEF_WEIGHT = 1;

/** The weights of the beliefs a computer player wants more or less than most, by the belief's class name. */
export const BELIEF_WEIGHTS: { [belief: string]: number } = {
  // Faith, which founds, buys and makes Great Prophets.
  DevotionBelief: 2,
  PilgrimRoadsBelief: 2,
  // Spreading the religion.
  FervourBelief: 1.5,
  BurningZealBelief: 1.5,
};

/**
 * The Shrine: what it costs, in shields, and the faith it gathers in its city each turn. Civilization V's costs 40
 *  production and gives 1 faith; Civ1's Temple costs 40 shields, so a Shrine a little less. It gives 2, as no city
 *  gathers faith of its own and the Shrine is the first a player has. It has no upkeep, as the rule sets each charge
 *  upkeep their own way.
 */
export const SHRINE_COST = 30;
export const SHRINE_FAITH = 2;

/**
 * The faith a city's Temple gathers each turn, besides what the rule set has it do: Civilization V's gives 2. It is
 *  the rule set's own Temple, whichever rule set it is (`@civ-clone/base-city-improvement-temple`).
 */
export const TEMPLE_FAITH = 2;

/**
 * The faith a city's Cathedral gathers each turn, besides what the rule set has it do. More than a Temple's, as the
 *  rule sets' Cathedral does more than their Temple and costs more to keep. The rule set's own Cathedral
 *  (`@civ-clone/base-city-improvement-cathedral`).
 */
export const CATHEDRAL_FAITH = 3;

/**
 * The size from which a city wants a Shrine, for a computer player's `BuildShrine` and a city on Auto alike; and how
 *  much a city on Auto, or a computer player of the set's own, needs one (`BuildPriority`, added to what else scores
 *  it). Below what a city needs to grow or keep order, which score 1 or more, as ties go to the cheaper item and a
 *  Shrine is cheap; above what the sets build when nothing is needed (0.1).
 */
export const SHRINE_FROM_SIZE = 2;
export const SHRINE_PRIORITY = 0.5;

/**
 * The Great Prophet: born in a founder's holy city, or failing that their oldest city, at the start of their turn when
 *  their faith reaches GREAT_PROPHET_FAITH and they have none living, which spends it. Civilization V's first costs 200
 *  faith and each after more; here each costs the same, and one lives at a time. It spreads GREAT_PROPHET_SPREADS
 *  times, each pressing GREAT_PROPHET_PRESSURE, as Civilization V's spreads 4 times, more strongly than a Missionary.
 */
export const GREAT_PROPHET_FAITH = 200;
export const GREAT_PROPHET_SPREADS = 4;
export const GREAT_PROPHET_PRESSURE = 4000;

// The religious Wonders (`registerWonders`): Civilization V's effects, adapted; their costs in Civ1's shields, beside
//  its Wonders (the Colossus 200, the Oracle and the Pyramids 300), which Civilization II's match, so the same in any
//  set.

/**
 * Stonehenge: what it costs, as the Colossus, an early Wonder; and the faith it gathers in its city each turn,
 *  Civilization V's 5.
 */
export const STONEHENGE_COST = 200;
export const STONEHENGE_FAITH = 5;

/**
 * The Great Mosque of Djenné: what it costs, as the Oracle; and how many more times each Missionary and Great Prophet
 *  homed in its city can spread its religion, Civilization V's 1.
 */
export const GREAT_MOSQUE_OF_DJENNE_COST = 300;
export const GREAT_MOSQUE_OF_DJENNE_SPREADS = 1;

/** Hagia Sophia: what it costs, as the Oracle; and the Great Prophets born in its city when it's completed (1). */
export const HAGIA_SOPHIA_COST = 300;
export const HAGIA_SOPHIA_PROPHETS = 1;

/** Borobudur: what it costs, as the Oracle; and the Missionaries that appear in its city when it's completed (3). */
export const BOROBUDUR_COST = 300;
export const BOROBUDUR_MISSIONARIES = 3;

/**
 * What a city on Auto, or a computer player, wants the Great Mosque of Djenné, Hagia Sophia and Borobudur less than the
 *  set's own rule for any Wonder has it (1.5, where the city makes 5 shields or more) until its player has founded a
 *  religion: as much, so not at all, as they do nothing until there's a religion to spread, as the sets leave out a
 *  Wonder for ships for a player with none. Stonehenge is wanted as any Wonder is. It must match the sets' number:
 *  civ1-wonder's `wonderPriority`, and base-wonder's, which civ2-wonder uses. Neither is imported, as each is only one
 *  set's, and base-wonder isn't among Civilization's set's packages.
 */
export const RELIGIOUS_WONDER_UNWANTED = -1.5;

/**
 * The Holy Site: the faith its square gathers each turn for the city working it, as Civilization V's Holy Site gives 6
 *  (Brave New World, before any belief or later advance adds to it).
 */
export const HOLY_SITE_FAITH = 6;

/**
 * A hut's faith for a player who has founded a religion: before they have, it gives as much as a pantheon costs then.
 *  One of the outcomes a hut picks from where the rule set's huts pick among them all, as Civ1's do.
 */
export const GOODY_HUT_FAITH = 50;
