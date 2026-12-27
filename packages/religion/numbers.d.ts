/**
 * The faith a city following any religion produces: the first benefit, standing in for beliefs. A city that follows
 *  none produces none of its own, as in Civilization V, whose faith comes from buildings: here the Shrine, Temple and
 *  Cathedral, and the religious Wonders.
 */
export declare const FOLLOWING_CITY_FAITH = 1;
/**
 * What founding the first religion costs, and how much more each one after: after Civilization V's Great Prophet's
 *  (RELIGION_MIN_FAITH_FIRST_PROPHET 200, RELIGION_FAITH_DELTA_NEXT_PROPHET 100), spent at once to found, as no
 *  Prophet is born here. The first costs less, as a Civ1 city grows more slowly than a Civilization V one, and so
 *  builds its Shrine later.
 */
export declare const FIRST_FOUNDING_COST = 150;
export declare const NEXT_FOUNDING_COST = 100;
/**
 * How many religions a game can have: half the players who found them, rounded up, and one more, as Civilization V's world sizes come
 *  to (2 for a duel to 7 for a huge world, each an even number of players). An odd number rounds up, so 3 players have
 *  room for 3.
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
/**
 * The share of a city's pressure from its neighbours that fades each turn, so that it levels out where what they press
 *  on it a turn is as much as fades: a neighbour's at NEIGHBOUR_PRESSURE / PRESSURE_FADE, a holy city's five times
 *  that. Civilization V's pressure doesn't build up either: it is worked out afresh each turn. What a Missionary or a
 *  Great Prophet spreads, and a holy city's own religion there, don't fade (`LastingPressure`).
 */
export declare const PRESSURE_FADE = 0.1;
/** What a Missionary's spreading presses on a city (its ReligiousStrength), and how many times it can (ReligionSpreads). */
export declare const MISSIONARY_PRESSURE = 2000;
export declare const MISSIONARY_SPREADS = 2;
/** What a Missionary costs, in shields, as Settlers do. */
export declare const MISSIONARY_COST = 30;
/**
 * What a Missionary costs bought with faith, in a city following a religion: Civilization V's is 200, but
 *  faith comes slower here, a few a turn, where founding costs 200, so less.
 */
export declare const MISSIONARY_FAITH_COST = 60;
/**
 * What an Inquisitor costs, which only faith buys: more than a Missionary, as one standing guard keeps every other
 *  religion's out for as long as it lives. Civilization V's cost the same as each other.
 */
export declare const INQUISITOR_FAITH_COST = 100;
/** How many Inquisitors a computer player has with somewhere to go before buying no more: idle ones aren't counted. */
export declare const INQUISITORS_AT_ONCE = 2;
/**
 * How many turns a computer player saves its faith for the Great Prophet that ends a holy city it has taken. By then it
 *  has come, at 5 faith a turn or more for its first or second, or it can't: one that lives still keeps the next from
 *  being born, or the way there is blocked.
 */
export declare const TURNS_SAVED_FOR_PROPHET = 60;
/**
 * How many of a city's citizens, in a hundred, must follow other religions for a computer player to use an Inquisitor on
 *  it, where most of it follows no other: they'd spend 100 faith on one or two.
 */
export declare const HERESY_WORTH_PERCENT = 34;
/**
 * What founding a pantheon costs, the first in a game and how much more each one after: Civilization V's
 *  (RELIGION_MIN_FAITH_FIRST_PANTHEON 10, RELIGION_GAME_FAITH_DELTA_NEXT_PANTHEON 5). A pantheon isn't needed to found a
 *  religion here, as it is in Civilization V: founding is as it was before pantheons.
 */
export declare const FIRST_PANTHEON_COST = 10;
export declare const NEXT_PANTHEON_COST = 5;
/** Whether a belief one player's pantheon holds is no longer offered to any other, as in Civilization V. */
export declare const PANTHEON_BELIEFS_EXCLUSIVE = true;
/** Hearth Spirits: the faith each of the player's cities gathers besides. */
export declare const HEARTH_SPIRITS_FAITH = 1;
/** Wandering Teachers: how many more times each of the player's Missionaries can spread its religion. */
export declare const WANDERING_TEACHERS_SPREADS = 1;
/**
 * Sacred Flame: how much harder, in percent, the player's cities press their religion on the cities near them. A
 *  Missionary's spreading is as strong as ever.
 */
export declare const SACRED_FLAME_PERCENT = 50;
/**
 * Steadfast Hearts: how much less hard, in percent, other players' cities near the player's press their religions on
 *  them. A Missionary's spreading is as strong as ever.
 */
export declare const STEADFAST_HEARTS_PERCENT = 25;
/** Devotion: the faith each city following the religion gathers besides. */
export declare const DEVOTION_FAITH = 1;
/** Fervour: how much harder, in percent, cities following the religion press it on the cities near them. */
export declare const FERVOUR_PERCENT = 25;
/** Pilgrim Roads: the holy city gathers 1 more faith for each of these many cities following its religion, anywhere. */
export declare const PILGRIM_ROADS_CITIES = 2;
/** Sanctuary: how much less hard, in percent, other religions press on cities following the religion. */
export declare const SANCTUARY_PERCENT = 25;
/** Long Roads: how near, in squares, cities following the religion press it, rather than NEIGHBOUR_DISTANCE. */
export declare const LONG_ROADS_DISTANCE = 13;
/** Humble Orders: how much less, in percent, the religion's Missionaries cost, in faith and in shields. */
export declare const HUMBLE_ORDERS_PERCENT = 30;
/** Burning Zeal: how much harder, in percent, the religion's Missionaries press it. */
export declare const BURNING_ZEAL_PERCENT = 25;
/**
 * Chosen Voice: how much less faith, in percent, each of the religion's founder's Great Prophets costs, and how much
 *  harder, in percent, they press it.
 */
export declare const CHOSEN_VOICE_DISCOUNT_PERCENT = 25;
export declare const CHOSEN_VOICE_PERCENT = 25;
/** The more a matching square gives, of whatever a terrain belief gives (Grove Keepers, Fishers' Chapels and the rest). */
export declare const TERRAIN_BELIEF_BONUS = 1;
/** Spring Keepers: the faith an oasis gives besides, as an oasis is rare. */
export declare const SPRING_KEEPERS_FAITH = 2;
/** Smith's Fire: the shields a city of this size or more makes besides (Civilization V's God of Craftsmen: 3). */
export declare const SMITHS_FIRE_SIZE = 3;
export declare const SMITHS_FIRE_SHIELDS = 1;
/** Stone Raisers: how many more shields, in percent, a city makes while it builds a Wonder (Monument to the Gods). */
export declare const STONE_RAISERS_PERCENT = 25;
/** Elder Councils: the research a city of this size or more makes besides. */
export declare const ELDER_COUNCILS_SIZE = 5;
export declare const ELDER_COUNCILS_RESEARCH = 1;
/** Coin Spirits: the gold a city of this size or more makes besides. */
export declare const COIN_SPIRITS_SIZE = 4;
export declare const COIN_SPIRITS_GOLD = 1;
/** First Hearth: the faith the player's oldest city gathers besides. */
export declare const FIRST_HEARTH_FAITH = 2;
/** Cradle Songs: the food a city of this size or less gathers besides. */
export declare const CRADLE_SONGS_SIZE = 3;
export declare const CRADLE_SONGS_FOOD = 1;
/** Alms Bowls: the holy city makes 1 more gold for each of these many cities following its religion, anywhere. */
export declare const ALMS_BOWLS_CITIES = 4;
/** Temple Lands and Home Fires: the gold and the faith each of the founder's own cities following it makes besides. */
export declare const TEMPLE_LANDS_GOLD = 1;
export declare const HOME_FIRES_FAITH = 1;
/** Far Flocks: the holy city makes 1 more research for each of these many other players' cities following it. */
export declare const FAR_FLOCKS_CITIES = 2;
/** Mother Shrine: the faith the holy city gathers besides. */
export declare const MOTHER_SHRINE_FAITH = 3;
/** Copyists' Halls: the holy city makes 1 more research for each of these many cities following its religion. */
export declare const COPYISTS_HALLS_CITIES = 4;
/** Holy Granaries: the food and shields the holy city gathers besides. */
export declare const HOLY_GRANARIES_FOOD = 2;
export declare const HOLY_GRANARIES_SHIELDS = 1;
/** Shrine Builders: how many fewer shields, in percent, the founder's Shrines cost. */
export declare const SHRINE_BUILDERS_PERCENT = 30;
/**
 * What a building in a city following the religion gives besides, by the beliefs that name one: Shrine Keepers
 *  (faith), Common Table (food, for a Shrine and a Temple each), Temple Scribes (research), Temple Workshops and Lay
 *  Brothers (shields) and Shrine Markets (gold).
 */
export declare const BUILDING_BELIEF_BONUS = 1;
/** Cathedral Choirs: the faith a Cathedral gathers besides. */
export declare const CATHEDRAL_CHOIRS_FAITH = 2;
/** Working Faith, Cloister Scholars and Almshouses: 1 shield, research or gold for each of these many followers. */
export declare const WORKING_FAITH_CITIZENS = 4;
export declare const CLOISTER_SCHOLARS_CITIZENS = 4;
export declare const ALMSHOUSES_CITIZENS = 4;
/** Marvel Hymns: the faith each Wonder in the city gathers besides (Civilization V's Divine Inspiration: 2). */
export declare const MARVEL_HYMNS_FAITH = 2;
/** Harvest Prayers: the food a city of this size or more gathers besides. */
export declare const HARVEST_PRAYERS_SIZE = 5;
export declare const HARVEST_PRAYERS_FOOD = 1;
/** Night Vigils and Feast Days: the faith and gold a city of this size or more gathers besides. */
export declare const LARGE_CITY_SIZE = 8;
export declare const NIGHT_VIGILS_FAITH = 2;
export declare const FEAST_DAYS_GOLD = 2;
/** Welcome Gifts and Convert Offerings: the gold and the faith the founder is given when a city first follows it. */
export declare const WELCOME_GIFTS_GOLD = 20;
export declare const CONVERT_OFFERINGS_FAITH = 10;
/** Scholars' Exchange: the research the founder is given for each spread into a city following another religion. */
export declare const SCHOLARS_EXCHANGE_RESEARCH = 20;
/** Retold Tales and Prophets' Chorus: how many more times a Missionary and a Great Prophet can spread it. */
export declare const RETOLD_TALES_SPREADS = 1;
export declare const PROPHETS_CHORUS_SPREADS = 2;
/** Deep Roots: the share of the religion's pressure on the cities following it that fades each turn, not PRESSURE_FADE. */
export declare const DEEP_ROOTS_FADE: number;
/** Shining Seat: how many times as hard the holy city presses it, not HOLY_CITY_MULTIPLIER. */
export declare const SHINING_SEAT_MULTIPLIER = 7;
/** Watchful Elders: how much less hard, in percent, other religions' Missionaries and Great Prophets press its cities. */
export declare const WATCHFUL_ELDERS_PERCENT = 25;
/**
 * The priority of the beliefs that make citizens content: after the sets' buildings (`Low`, 3000), before martial law
 *  and Fundamentalism (3500) and the Wonders (4000).
 */
export declare const CONTENT_PRIORITY = 3100;
/** Open Doors: the faith a city following the religion pays for its Temple, and then for its Cathedral. */
export declare const OPEN_DOORS_TEMPLE_FAITH = 80;
export declare const OPEN_DOORS_CATHEDRAL_FAITH = 140;
/** Gathering Halls: the faith a Gathering Hall costs, which only faith buys, and the faith it gathers a turn. */
export declare const GATHERING_HALL_COST = 100;
export declare const GATHERING_HALL_FAITH = 2;
/** What a Gathering Hall costs in shields, which no city builds it for: what it sells for, as a Temple's does. */
export declare const GATHERING_HALL_SHIELDS = 60;
/** Kindred Fires: the size from which a city has an unhappy citizen content. */
export declare const KINDRED_FIRES_SIZE = 6;
/** Watch Stones and Guardian Vows: how much stronger, in percent, units defending the cities they help are. */
export declare const WATCH_STONES_PERCENT = 25;
export declare const GUARDIAN_VOWS_PERCENT = 20;
/** Zealous Ranks: how much stronger, in percent, the founder's units attacking a city following another religion are. */
export declare const ZEALOUS_RANKS_PERCENT = 20;
/** War Drums: the faith a player is given each time one of their units wins a battle. */
export declare const WAR_DRUMS_FAITH = 5;
/** Common Rites: one content citizen in each of the founder's cities per so many cities following it, and at most. */
export declare const COMMON_RITES_CITIES = 4;
export declare const COMMON_RITES_MOST = 2;
/** Quiet Rooms and Great Halls: the size from which a city's Shrine, or its Temple, makes one more citizen content. */
export declare const QUIET_ROOMS_SIZE = 3;
export declare const GREAT_HALLS_SIZE = 5;
/** Humble Hearths: the largest size at which a city gathers more food, and how much. */
export declare const HUMBLE_HEARTHS_SIZE = 3;
export declare const HUMBLE_HEARTHS_FOOD = 1;
/** How much a computer player wants a terrain belief, for each square its cities work that the belief gives more on. */
export declare const TERRAIN_BELIEF_WEIGHT = 0.5;
/**
 * How much a computer player wants each belief, when it chooses among those offered: the highest of each kind. A
 *  belief's own weight, or this where it has none. Which beliefs suit a computer player best is for play to show.
 */
export declare const BELIEF_WEIGHT = 1;
/** The weights of the beliefs a computer player wants more or less than most, by the belief's class name. */
export declare const BELIEF_WEIGHTS: {
  [belief: string]: number;
};
/**
 * The Shrine: what it costs, in shields, and the faith it gathers in its city each turn. Civilization V's costs 40
 *  production and gives 1 faith; Civ1's Temple costs 40 shields, so a Shrine a little less. It gives 2, as no city
 *  gathers faith of its own and the Shrine is the first a player has. It has no upkeep, as the rule sets each charge
 *  upkeep their own way.
 */
export declare const SHRINE_COST = 30;
export declare const SHRINE_FAITH = 2;
/**
 * The faith a city's Temple gathers each turn, besides what the rule set has it do: Civilization V's gives 2. It is
 *  the rule set's own Temple, whichever rule set it is (`@civ-clone/base-city-improvement-temple`).
 */
export declare const TEMPLE_FAITH = 2;
/**
 * The faith a city's Cathedral gathers each turn, besides what the rule set has it do. More than a Temple's, as the
 *  rule sets' Cathedral does more than their Temple and costs more to keep. The rule set's own Cathedral
 *  (`@civ-clone/base-city-improvement-cathedral`).
 */
export declare const CATHEDRAL_FAITH = 3;
/**
 * The size from which a city wants a Shrine, for a computer player's `BuildShrine` and a city on Auto alike; and how
 *  much a city on Auto, or a computer player of the set's own, needs one (`BuildPriority`, added to what else scores
 *  it). Below what a city needs to grow or keep order, which score 1 or more, as ties go to the cheaper item and a
 *  Shrine is cheap; above what the sets build when nothing is needed (0.1).
 */
export declare const SHRINE_FROM_SIZE = 2;
export declare const SHRINE_PRIORITY = 0.5;
/**
 * The Great Prophet: born in a founder's holy city, or failing that their oldest city, at the start of their turn when
 *  their faith reaches its price and they have none living, which spends it: GREAT_PROPHET_FAITH for a player's first,
 *  GREAT_PROPHET_NEXT_FAITH for their second, and for each after what the two before it cost together (200, 300, 500, 800,
 *  1300). Civilization V's cost as much, but for the fifth's 1200. One lives at a time. It spreads GREAT_PROPHET_SPREADS
 *  times, each pressing GREAT_PROPHET_PRESSURE, as Civilization V's spreads 4 times, more strongly than a Missionary.
 */
export declare const GREAT_PROPHET_FAITH = 200;
export declare const GREAT_PROPHET_NEXT_FAITH = 300;
export declare const GREAT_PROPHET_SPREADS = 4;
export declare const GREAT_PROPHET_PRESSURE = 4000;
/**
 * Stonehenge: what it costs, as the Colossus, an early Wonder; and the faith it gathers in its city each turn,
 *  Civilization V's 5.
 */
export declare const STONEHENGE_COST = 200;
export declare const STONEHENGE_FAITH = 5;
/**
 * The Great Mosque of Djenné: what it costs, as the Oracle; and how many more times each Missionary and Great Prophet
 *  homed in its city can spread its religion, Civilization V's 1.
 */
export declare const GREAT_MOSQUE_OF_DJENNE_COST = 300;
export declare const GREAT_MOSQUE_OF_DJENNE_SPREADS = 1;
/** Hagia Sophia: what it costs, as the Oracle; and the Great Prophets born in its city when it's completed (1). */
export declare const HAGIA_SOPHIA_COST = 300;
export declare const HAGIA_SOPHIA_PROPHETS = 1;
/** Borobudur: what it costs, as the Oracle; and the Missionaries that appear in its city when it's completed (3). */
export declare const BOROBUDUR_COST = 300;
export declare const BOROBUDUR_MISSIONARIES = 3;
/**
 * What a city on Auto, or a computer player, wants the Great Mosque of Djenné, Hagia Sophia and Borobudur less than the
 *  set's own rule for any Wonder has it (1.5, where the city makes 5 shields or more) until its player has founded a
 *  religion: as much, so not at all, as they do nothing until there's a religion to spread, as the sets leave out a
 *  Wonder for ships for a player with none. Stonehenge is wanted as any Wonder is. It must match the sets' number:
 *  civ1-wonder's `wonderPriority`, and base-wonder's, which civ2-wonder uses. Neither is imported, as each is only one
 *  set's, and base-wonder isn't among Civilization's set's packages.
 */
export declare const RELIGIOUS_WONDER_UNWANTED = -1.5;
/**
 * The Holy Site: the faith its square gathers each turn for the city working it, as Civilization V's Holy Site gives 6
 *  (Brave New World, before any belief or later advance adds to it).
 */
export declare const HOLY_SITE_FAITH = 6;
/**
 * A hut's faith for a player who has founded a religion: before they have, it gives as much as a pantheon costs then.
 *  One of the outcomes a hut picks from where the rule set's huts pick among them all, as Civ1's do.
 */
export declare const GOODY_HUT_FAITH = 50;
/** The listed price of a player's Great Prophet when they have had `had` born of their faith already. */
export declare const greatProphetPrice: (had: number) => number;
