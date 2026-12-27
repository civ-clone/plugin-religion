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
 * How many religions a game can have: half the players who found them, rounded up, and one more, as Civilization V's world sizes come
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
 * What a Missionary costs bought with faith, in a city following a religion: Civilization V's is 200, but
 *  faith comes slower here, a few a turn, where founding costs 200, so less.
 */
export const MISSIONARY_FAITH_COST = 60;

/**
 * What an Inquisitor costs, which only faith buys: more than a Missionary, as one standing guard keeps every other
 *  religion's out for as long as it lives. Civilization V's cost the same as each other.
 */
export const INQUISITOR_FAITH_COST = 100;

/** How many Inquisitors a computer player has with somewhere to go before buying no more: idle ones aren't counted. */
export const INQUISITORS_AT_ONCE = 2;

/**
 * How many turns a computer player saves its faith for the Great Prophet that ends a holy city it has taken. By then it
 *  has come, at 5 faith a turn or more for its first or second, or it can't: one that lives still keeps the next from
 *  being born, or the way there is blocked.
 */
export const TURNS_SAVED_FOR_PROPHET = 60;

/**
 * How many of a city's citizens, in a hundred, must follow other religions for a computer player to use an Inquisitor on
 *  it, where most of it follows no other: they'd spend 100 faith on one or two.
 */
export const HERESY_WORTH_PERCENT = 34;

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
 * Chosen Voice: how much less faith, in percent, each of the religion's founder's Great Prophets costs, and how much
 *  harder, in percent, they press it.
 */
export const CHOSEN_VOICE_DISCOUNT_PERCENT = 25;
export const CHOSEN_VOICE_PERCENT = 25;

// What the beliefs that change a city's food, shields, gold, research or faith do (registerBeliefRules), from the
//  beliefs proposal's numbers where it has them. Civilization V gives +1 or +2 for a square; a Civ1 square gives 1 to 3,
//  so +1.

/** The more a matching square gives, of whatever a terrain belief gives (Grove Keepers, Fishers' Chapels and the rest). */
export const TERRAIN_BELIEF_BONUS = 1;

/** Spring Keepers: the faith an oasis gives besides, as an oasis is rare. */
export const SPRING_KEEPERS_FAITH = 2;

/** Smith's Fire: the shields a city of this size or more makes besides (Civilization V's God of Craftsmen: 3). */
export const SMITHS_FIRE_SIZE = 3;
export const SMITHS_FIRE_SHIELDS = 1;

/** Stone Raisers: how many more shields, in percent, a city makes while it builds a Wonder (Monument to the Gods). */
export const STONE_RAISERS_PERCENT = 25;

/** Elder Councils: the research a city of this size or more makes besides. */
export const ELDER_COUNCILS_SIZE = 5;
export const ELDER_COUNCILS_RESEARCH = 1;

/** Coin Spirits: the gold a city of this size or more makes besides. */
export const COIN_SPIRITS_SIZE = 4;
export const COIN_SPIRITS_GOLD = 1;

/** First Hearth: the faith the player's oldest city gathers besides. */
export const FIRST_HEARTH_FAITH = 2;

/** Cradle Songs: the food a city of this size or less gathers besides. */
export const CRADLE_SONGS_SIZE = 3;
export const CRADLE_SONGS_FOOD = 1;

/** Alms Bowls: the holy city makes 1 more gold for each of these many cities following its religion, anywhere. */
export const ALMS_BOWLS_CITIES = 4;

/** Temple Lands and Home Fires: the gold and the faith each of the founder's own cities following it makes besides. */
export const TEMPLE_LANDS_GOLD = 1;
export const HOME_FIRES_FAITH = 1;

/** Far Flocks: the holy city makes 1 more research for each of these many other players' cities following it. */
export const FAR_FLOCKS_CITIES = 2;

/** Mother Shrine: the faith the holy city gathers besides. */
export const MOTHER_SHRINE_FAITH = 3;

/** Copyists' Halls: the holy city makes 1 more research for each of these many cities following its religion. */
export const COPYISTS_HALLS_CITIES = 4;

/** Holy Granaries: the food and shields the holy city gathers besides. */
export const HOLY_GRANARIES_FOOD = 2;
export const HOLY_GRANARIES_SHIELDS = 1;

/** Shrine Builders: how many fewer shields, in percent, the founder's Shrines cost. */
export const SHRINE_BUILDERS_PERCENT = 30;

/**
 * What a building in a city following the religion gives besides, by the beliefs that name one: Shrine Keepers
 *  (faith), Common Table (food, for a Shrine and a Temple each), Temple Scribes (research), Temple Workshops and Lay
 *  Brothers (shields) and Shrine Markets (gold).
 */
export const BUILDING_BELIEF_BONUS = 1;

/** Cathedral Choirs: the faith a Cathedral gathers besides. */
export const CATHEDRAL_CHOIRS_FAITH = 2;

/** Working Faith, Cloister Scholars and Almshouses: 1 shield, research or gold for each of these many followers. */
export const WORKING_FAITH_CITIZENS = 4;
export const CLOISTER_SCHOLARS_CITIZENS = 4;
export const ALMSHOUSES_CITIZENS = 4;

/** Marvel Hymns: the faith each Wonder in the city gathers besides (Civilization V's Divine Inspiration: 2). */
export const MARVEL_HYMNS_FAITH = 2;

/** Harvest Prayers: the food a city of this size or more gathers besides. */
export const HARVEST_PRAYERS_SIZE = 5;
export const HARVEST_PRAYERS_FOOD = 1;

/** Night Vigils and Feast Days: the faith and gold a city of this size or more gathers besides. */
export const LARGE_CITY_SIZE = 8;
export const NIGHT_VIGILS_FAITH = 2;
export const FEAST_DAYS_GOLD = 2;

/** Welcome Gifts and Convert Offerings: the gold and the faith the founder is given when a city first follows it. */
export const WELCOME_GIFTS_GOLD = 20;
export const CONVERT_OFFERINGS_FAITH = 10;

/** Scholars' Exchange: the research the founder is given for each spread into a city following another religion. */
export const SCHOLARS_EXCHANGE_RESEARCH = 20;

/** Retold Tales and Prophets' Chorus: how many more times a Missionary and a Great Prophet can spread it. */
export const RETOLD_TALES_SPREADS = 1;
export const PROPHETS_CHORUS_SPREADS = 2;

/** Deep Roots: the share of the religion's pressure on the cities following it that fades each turn, not PRESSURE_FADE. */
export const DEEP_ROOTS_FADE = PRESSURE_FADE / 2;

/** Shining Seat: how many times as hard the holy city presses it, not HOLY_CITY_MULTIPLIER. */
export const SHINING_SEAT_MULTIPLIER = 7;

/** Watchful Elders: how much less hard, in percent, other religions' Missionaries and Great Prophets press its cities. */
export const WATCHFUL_ELDERS_PERCENT = 25;

/**
 * The priority of the beliefs that make citizens content: after the sets' buildings (`Low`, 3000), before martial law
 *  and Fundamentalism (3500) and the Wonders (4000).
 */
export const CONTENT_PRIORITY = 3100;

/** Open Doors: the faith a city following the religion pays for its Temple, and then for its Cathedral. */
export const OPEN_DOORS_TEMPLE_FAITH = 80;
export const OPEN_DOORS_CATHEDRAL_FAITH = 140;

/** Gathering Halls: the faith a Gathering Hall costs, which only faith buys, and the faith it gathers a turn. */
export const GATHERING_HALL_COST = 100;
export const GATHERING_HALL_FAITH = 2;

/** What a Gathering Hall costs in shields, which no city builds it for: what it sells for, as a Temple's does. */
export const GATHERING_HALL_SHIELDS = 60;

/** Kindred Fires: the size from which a city has an unhappy citizen content. */
export const KINDRED_FIRES_SIZE = 6;

/** Watch Stones and Guardian Vows: how much stronger, in percent, units defending the cities they help are. */
export const WATCH_STONES_PERCENT = 25;
export const GUARDIAN_VOWS_PERCENT = 20;

/** Zealous Ranks: how much stronger, in percent, the founder's units attacking a city following another religion are. */
export const ZEALOUS_RANKS_PERCENT = 20;

/** War Drums: the faith a player is given each time one of their units wins a battle. */
export const WAR_DRUMS_FAITH = 5;

/** Common Rites: one content citizen in each of the founder's cities per so many cities following it, and at most. */
export const COMMON_RITES_CITIES = 4;
export const COMMON_RITES_MOST = 2;

/** Quiet Rooms and Great Halls: the size from which a city's Shrine, or its Temple, makes one more citizen content. */
export const QUIET_ROOMS_SIZE = 3;
export const GREAT_HALLS_SIZE = 5;

/** Humble Hearths: the largest size at which a city gathers more food, and how much. */
export const HUMBLE_HEARTHS_SIZE = 3;
export const HUMBLE_HEARTHS_FOOD = 1;

/** How much a computer player wants a terrain belief, for each square its cities work that the belief gives more on. */
export const TERRAIN_BELIEF_WEIGHT = 0.5;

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
  // Which no computer player buys with yet.
  OpenDoorsBelief: 0.5,
  GatheringHallsBelief: 0.5,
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
 *  their faith reaches its price and they have none living, which spends it: GREAT_PROPHET_FAITH for a player's first,
 *  GREAT_PROPHET_NEXT_FAITH for their second, and for each after what the two before it cost together (200, 300, 500, 800,
 *  1300). Civilization V's cost as much, but for the fifth's 1200. One lives at a time. It spreads GREAT_PROPHET_SPREADS
 *  times, each pressing GREAT_PROPHET_PRESSURE, as Civilization V's spreads 4 times, more strongly than a Missionary.
 */
export const GREAT_PROPHET_FAITH = 200;
export const GREAT_PROPHET_NEXT_FAITH = 300;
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

/** The listed price of a player's Great Prophet when they have had `had` born of their faith already. */
export const greatProphetPrice = (had: number): number => {
  let price = GREAT_PROPHET_FAITH,
    next = GREAT_PROPHET_NEXT_FAITH;

  for (let born = 0; born < had; born++) {
    [price, next] = [next, price + next];
  }

  return price;
};
