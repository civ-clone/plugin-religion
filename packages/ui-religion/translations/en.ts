import i18next from 'i18next';
import yieldMark from '@civ-clone/ui-protocol/yieldMark';

i18next.addResources('en', 'addon', {
  'religion.name': 'Religion',
  'religion.description':
    'Cities gather faith, with which you found one of the world’s religions; it spreads from city to city, and by Missionaries.',
});

i18next.addResources('en', 'city', {
  'Improvement.Shrine.name': 'Shrine',
  'Improvement.GatheringHall.name': 'Gathering Hall',
});

i18next.addResources('en', 'wonder', {
  'Stonehenge.name': 'Stonehenge',
  'GreatMosqueOfDjenne.name': 'Great Mosque of Djenné',
  'HagiaSophia.name': 'Hagia Sophia',
  'Borobudur.name': 'Borobudur',
});

i18next.addResources('en', 'unit', {
  'Missionary.name': 'Missionary',
  'GreatProphet.name': 'Great Prophet',
  'Inquisitor.name': 'Inquisitor',
  'Action.RemoveHeresy.name': 'Remove other religions',
  // Those anyone in the city follows, by their classes' names.
  'Action.RemoveHeresy.label': 'Remove {{action.removes, religionNames}}',
  'Action.RemoveHeresy.icon': 'R',
  'Action.ExtinguishReligion.name': 'Extinguish the holy city',
  'Action.ExtinguishReligion.label':
    'Extinguish the holy city of $t(default:Religion.name.{{action.religion}})',
  'Action.ExtinguishReligion.icon': 'X',
  'Action.SpreadReligion.name': 'Spread religion',
  // The religion the unit carries, by its class's name.
  'Action.SpreadReligion.label':
    'Spread $t(default:Religion.name.{{action.religion}})',
  'Unit.religion.label': 'Religion',
  'Unit.spreads.label': 'Spreads',
  'Unit.spreads.value': '{{left, number}} of {{of, number}}',
  'Action.SpreadReligion.icon': 'R',
  'Action.BuildHolySite.name': 'Build a Holy Site',
  'Action.BuildHolySite.icon': 'H',
  'Action.EnhanceReligion.name': 'Enhance your religion',
  'Action.EnhanceReligion.label':
    'Enhance $t(default:Religion.name.{{action.religion}})',
  'Action.EnhanceReligion.icon': 'E',
  'Improvement.HolySite.name': 'Holy Site',
});

// The Holy Site, named where a tile's improvements are: the map's tooltip and the Civilopedia.
i18next.addResources('en', 'world', {
  'Improvement.HolySite.name': 'Holy Site',
});

i18next.addResources('en', 'yield', {
  'Faith.name': 'Faith',
});

i18next.addResources('en', 'default', {
  // What a building gathers in its city each turn, as the Shrine and a Temple do faith: said in the Civilopedia and the
  //  build list, from the rules' own descriptions.
  'Civilopedia.effect.city_yield': '+{{value, number}} {{yield}} a turn',
  // What the religious Wonders do, from their rules' descriptions.
  'Civilopedia.effect.religion_extra_spreads_one':
    'Missionaries and Great Prophets from its city can spread their religion {{count, number}} more time',
  'Civilopedia.effect.religion_extra_spreads_other':
    'Missionaries and Great Prophets from its city can spread their religion {{count, number}} more times',
  'Civilopedia.effect.religion_free_units_one':
    'Gives you a free {{unit}} when it’s completed',
  'Civilopedia.effect.religion_free_units_other':
    'Gives you {{count, number}} free {{unit}} units when it’s completed',
  // Hagia Sophia and Borobudur need one of these, whichever the rules have, and the other has no entry of its own.
  'Civilopedia.class.Monotheism': 'Monotheism',
  'Civilopedia.class.ReligionAdvance': 'Religion',
  // Where Borobudur can be built: "Needs a holy city".
  'Civilopedia.condition.religion.holy-city': 'a holy city',
  // The Wonders of the World report's sentences: "The Great Mosque of Djenné in …", as "Hoover Dam in …" for the rest.
  'WondersReport.wonder_GreatMosqueOfDjenne': 'The {{- wonder}}',
  'WondersReport.place_GreatMosqueOfDjenne': 'The {{- wonder}} in {{- city}}',
  'City.religion.title': 'Religion',
  'City.religion.follows': 'Follows {{religion}}',
  'City.religion.none': 'Follows no religion',
  'City.religion.holyCity': 'The holy city of {{religion}}',
  'City.religion.badge.holy': 'Follows {{religion}}, its holy city',
  'City.religion.badge.holyOf':
    'Follows {{religion}}, the holy city of {{holy}}',
  'City.religion.followers_one': '{{religion}}: {{count, number}} citizen',
  'City.religion.followers_other': '{{religion}}: {{count, number}} citizens',
  'Actions.FoundPantheon.title': 'Found a pantheon',
  'Actions.FoundPantheon.confirm': 'Found it',
  'Actions.FoundPantheon.body': `Your people would worship the spirits and gods of their own land. Founding a pantheon costs {{cost, number}} ${yieldMark(
    'Faith'
  )}faith. Choose the belief it holds:`,
  'Belief.name.HearthSpiritsBelief': 'Hearth Spirits',
  'Belief.text.HearthSpiritsBelief': `Each of your cities gathers 1 more ${yieldMark(
    'Faith'
  )}faith a turn.`,
  'Belief.name.WanderingTeachersBelief': 'Wandering Teachers',
  'Belief.text.WanderingTeachersBelief':
    'Each of your Missionaries can spread its religion once more.',
  'Belief.name.SacredFlameBelief': 'Sacred Flame',
  'Belief.text.SacredFlameBelief':
    "Your cities press their religion half as hard again on the cities near them. A Missionary's spreading is as strong as ever.",
  'Belief.name.SteadfastHeartsBelief': 'Steadfast Hearts',
  'Belief.text.SteadfastHeartsBelief':
    "Other players' religions press a quarter less hard on your cities from the cities near them. A Missionary's spreading is as strong as ever.",
  'Belief.name.GroveKeepersBelief': 'Grove Keepers',
  'Belief.text.GroveKeepersBelief': `Your cities gather 1 more ${yieldMark(
    'Faith'
  )}faith from each Forest tile they work.`,
  'Belief.name.MountainOraclesBelief': 'Mountain Oracles',
  'Belief.text.MountainOraclesBelief': `Your cities gather 1 more ${yieldMark(
    'Faith'
  )}faith from each Hills or Mountains tile they work.`,
  'Belief.name.DuneSongsBelief': 'Dune Songs',
  'Belief.text.DuneSongsBelief': `Your cities gather 1 more ${yieldMark(
    'Faith'
  )}faith from each Desert tile they work.`,
  'Belief.name.TideCallersBelief': 'Tide Callers',
  'Belief.text.TideCallersBelief': `Your cities make 1 more ${yieldMark(
    'Production'
  )}shield from each tile of sea they work.`,
  'Belief.name.HuntersMoonBelief': 'Hunter’s Moon',
  'Belief.text.HuntersMoonBelief': `Your cities gather 1 more ${yieldMark(
    'Food'
  )}food from each tile of game, furs, ivory or pheasant they work.`,
  'Belief.name.HerdWatchersBelief': 'Herd Watchers',
  'Belief.text.HerdWatchersBelief': `Your cities gather 1 more ${yieldMark(
    'Faith'
  )}faith from each tile of horses, cattle or buffalo they work.`,
  'Belief.name.SeedMothersBelief': 'Seed Mothers',
  'Belief.text.SeedMothersBelief': `Each of your cities gathers 1 more ${yieldMark(
    'Food'
  )}food from its own tile.`,
  'Belief.name.SmithsFireBelief': 'Smith’s Fire',
  'Belief.text.SmithsFireBelief': `Each of your cities of size 3 or more makes 1 more ${yieldMark(
    'Production'
  )}shield a turn.`,
  'Belief.name.StoneRaisersBelief': 'Stone Raisers',
  'Belief.text.StoneRaisersBelief': `Your cities make a quarter more ${yieldMark(
    'Production'
  )}shields while they build a Wonder.`,
  'Belief.name.MarshLanternsBelief': 'Marsh Lanterns',
  'Belief.text.MarshLanternsBelief': `Your cities gather 1 more ${yieldMark(
    'Faith'
  )}faith from each Swamp or Jungle tile they work.`,
  'Belief.name.SnowWatchersBelief': 'Snow Watchers',
  'Belief.text.SnowWatchersBelief': `Your cities gather 1 more ${yieldMark(
    'Faith'
  )}faith from each Tundra, Arctic or Glacier tile they work.`,
  'Belief.name.NetBlessersBelief': 'Net Blessers',
  'Belief.text.NetBlessersBelief': `Your cities gather 1 more ${yieldMark(
    'Food'
  )}food from each tile of fish or whales they work.`,
  'Belief.name.DeepDelversBelief': 'Deep Delvers',
  'Belief.text.DeepDelversBelief': `Your cities make 1 more ${yieldMark(
    'Production'
  )}shield from each tile of coal or iron they work.`,
  'Belief.name.OpenFurrowsBelief': 'Open Furrows',
  'Belief.text.OpenFurrowsBelief': `Your cities gather 1 more ${yieldMark(
    'Faith'
  )}faith from each Plains tile they work.`,
  'Belief.name.SpringKeepersBelief': 'Spring Keepers',
  'Belief.text.SpringKeepersBelief': `Your cities gather 2 more ${yieldMark(
    'Faith'
  )}faith from each oasis they work.`,
  'Belief.name.FordShrinesBelief': 'Ford Shrines',
  'Belief.text.FordShrinesBelief': `Your cities gather 1 more ${yieldMark(
    'Faith'
  )}faith from each river tile they work.`,
  'Belief.name.ElderCouncilsBelief': 'Elder Councils',
  'Belief.text.ElderCouncilsBelief': `Each of your cities of size 5 or more makes 1 more ${yieldMark(
    'Research'
  )}research a turn.`,
  'Belief.name.CoinSpiritsBelief': 'Coin Spirits',
  'Belief.text.CoinSpiritsBelief': `Each of your cities of size 4 or more makes 1 more ${yieldMark(
    'Gold'
  )}gold a turn.`,
  'Belief.name.FirstHearthBelief': 'First Hearth',
  'Belief.text.FirstHearthBelief': `Your oldest city gathers 2 more ${yieldMark(
    'Faith'
  )}faith a turn.`,
  'Belief.name.CradleSongsBelief': 'Cradle Songs',
  'Belief.text.CradleSongsBelief': `Each of your cities of size 3 or less gathers 1 more ${yieldMark(
    'Food'
  )}food a turn.`,
  'Belief.name.KindredFiresBelief': 'Kindred Fires',
  'Belief.text.KindredFiresBelief':
    'In each of your cities of size 6 or more, 1 unhappy citizen is content.',
  'Belief.name.RiverBlessingBelief': 'River Blessing',
  'Belief.text.RiverBlessingBelief':
    'In each of your cities working a river tile, 1 unhappy citizen is content.',
  'Belief.name.WatchStonesBelief': 'Watch Stones',
  'Belief.text.WatchStonesBelief':
    'Your units defending your cities are a quarter stronger.',
  'Belief.name.WarDrumsBelief': 'War Drums',
  'Belief.text.WarDrumsBelief': `You are given 5 ${yieldMark(
    'Faith'
  )}faith each time one of your units wins a battle.`,
  'Faith.pantheon': 'Pantheon: {{belief}}',
  'Actions.FoundReligion.title': 'Found a religion',
  // The first time a player can found a pantheon or a religion, a question in the Next Turn queue, which must be
  //  answered before the turn ends: founding it, or not now, after which it stays beside End Turn.
  'Actions.PantheonOffered.title': 'Found a pantheon',
  'Actions.PantheonOffered.later': 'Not now',
  'Actions.ReligionOffered.title': 'Found a religion',
  'Actions.ReligionOffered.later': 'Not now',
  'Actions.FoundReligion.body': `Spend {{cost, number}} ${yieldMark(
    'Faith'
  )}faith to found a religion of your choice. Your first city becomes its holy city.`,
  // Where only one religion is left to found, so there's no choosing.
  'Actions.FoundReligion.body_last': `Spend {{cost, number}} ${yieldMark(
    'Faith'
  )}faith to found the last of the world’s religions not yet founded. Your first city becomes its holy city.`,
  'Actions.FoundReligion.religion': 'Choose the religion:',
  'Actions.FoundReligion.religion_last': 'The religion:',
  'Actions.FoundReligion.confirm': 'Found it',
  // Each belief a founding or an enhancing asks for, by its kind; a religion has one founder belief, which helps the
  //  player who founded it, two follower beliefs, which help the cities following it, and one enhancer belief, which
  //  helps it spread. No other religion can hold a belief one holds.
  'Actions.ChooseBelief.founder': 'Choose a founder belief, which helps you:',
  'Actions.ChooseBelief.follower':
    'Choose a follower belief, which helps every city following it:',
  'Actions.ChooseBelief.follower_again': 'And a second follower belief:',
  'Actions.ChooseBelief.enhancer':
    'Choose an enhancer belief, which helps it spread:',
  'Actions.ChooseBelief.label': 'Beliefs',
  'Actions.ChooseBelief.any':
    'Choose the belief it holds, which no other religion can hold:',
  'Actions.EnhanceReligion.title': 'Enhance your religion',
  // The question in the Next Turn queue, once a Great Prophet has set out to enhance the religion.
  'Actions.ReligionEnhancementOffered.title': 'Enhance your religion',
  'Actions.EnhanceReligion.body':
    'Your Great Prophet would enhance {{religion}}, and is used up doing so. A religion is enhanced once.',
  'Actions.EnhanceReligion.yours': 'your religion',
  'Actions.EnhanceReligion.confirm': 'Enhance it',
  'Actions.EnhanceReligion.later': 'Not now',
  'Belief.name.DevotionBelief': 'Devotion',
  'Belief.text.DevotionBelief': `Each city following the religion gathers 1 more ${yieldMark(
    'Faith'
  )}faith a turn.`,
  'Belief.name.FervourBelief': 'Fervour',
  'Belief.text.FervourBelief':
    "Cities following the religion press it a quarter as hard again on the cities near them. A Missionary's spreading is as strong as ever.",
  'Belief.name.PilgrimRoadsBelief': 'Pilgrim Roads',
  'Belief.text.PilgrimRoadsBelief': `The religion’s holy city, while its founder holds it, gathers 1 more ${yieldMark(
    'Faith'
  )}faith a turn for every 2 cities following it, wherever they are.`,
  'Belief.name.SanctuaryBelief': 'Sanctuary',
  'Belief.text.SanctuaryBelief':
    "Other religions press a quarter less hard on the cities following the religion from the cities near them. A Missionary's spreading is as strong as ever.",
  'Belief.name.AlmsBowlsBelief': 'Alms Bowls',
  'Belief.text.AlmsBowlsBelief': `The religion’s holy city, while its founder holds it, makes 1 more ${yieldMark(
    'Gold'
  )}gold a turn for every 4 cities following it, wherever they are.`,
  'Belief.name.TempleLandsBelief': 'Temple Lands',
  'Belief.text.TempleLandsBelief': `Each of your own cities following the religion makes 1 more ${yieldMark(
    'Gold'
  )}gold a turn.`,
  'Belief.name.FarFlocksBelief': 'Far Flocks',
  'Belief.text.FarFlocksBelief': `The religion’s holy city, while its founder holds it, makes 1 more ${yieldMark(
    'Research'
  )}research a turn for every 2 of other players’ cities following it.`,
  'Belief.name.MotherShrineBelief': 'Mother Shrine',
  'Belief.text.MotherShrineBelief': `The religion’s holy city, while its founder holds it, gathers 3 more ${yieldMark(
    'Faith'
  )}faith a turn.`,
  'Belief.name.HomeFiresBelief': 'Home Fires',
  'Belief.text.HomeFiresBelief': `Each of your own cities following the religion gathers 1 more ${yieldMark(
    'Faith'
  )}faith a turn.`,
  'Belief.name.CopyistsHallsBelief': 'Copyists’ Halls',
  'Belief.text.CopyistsHallsBelief': `The religion’s holy city, while its founder holds it, makes 1 more ${yieldMark(
    'Research'
  )}research a turn for every 4 cities following it, wherever they are.`,
  'Belief.name.HolyGranariesBelief': 'Holy Granaries',
  'Belief.text.HolyGranariesBelief': `The religion’s holy city, while its founder holds it, gathers 2 more ${yieldMark(
    'Food'
  )}food and makes 1 more ${yieldMark('Production')}shield a turn.`,
  'Belief.name.ShrineBuildersBelief': 'Shrine Builders',
  'Belief.text.ShrineBuildersBelief': `Your Shrines cost 30% fewer ${yieldMark(
    'Production'
  )}shields.`,
  'Belief.name.WelcomeGiftsBelief': 'Welcome Gifts',
  'Belief.text.WelcomeGiftsBelief': `You are given 20 ${yieldMark(
    'Gold'
  )}gold each time a city first follows the religion.`,
  'Belief.name.ConvertOfferingsBelief': 'Convert Offerings',
  'Belief.text.ConvertOfferingsBelief': `You are given 10 ${yieldMark(
    'Faith'
  )}faith each time a city first follows the religion.`,
  'Belief.name.ScholarsExchangeBelief': 'Scholars’ Exchange',
  'Belief.text.ScholarsExchangeBelief': `You are given 20 ${yieldMark(
    'Research'
  )}research each time your Missionary or Great Prophet spreads the religion to a city following another.`,
  'Belief.name.FirstMissionBelief': 'First Mission',
  'Belief.text.FirstMissionBelief':
    'A Missionary appears in the holy city as the religion is founded.',
  'Belief.name.CommonRitesBelief': 'Common Rites',
  'Belief.text.CommonRitesBelief':
    'In each of your cities, 1 unhappy citizen is content for every 4 cities following the religion, 2 at most.',
  'Belief.name.ShrineKeepersBelief': 'Shrine Keepers',
  'Belief.text.ShrineKeepersBelief': `A Shrine in a city following the religion gathers 1 more ${yieldMark(
    'Faith'
  )}faith a turn.`,
  'Belief.name.CommonTableBelief': 'Common Table',
  'Belief.text.CommonTableBelief': `A Shrine and a Temple in a city following the religion each gather 1 more ${yieldMark(
    'Food'
  )}food a turn.`,
  'Belief.name.WorkingFaithBelief': 'Working Faith',
  'Belief.text.WorkingFaithBelief': `A city following the religion makes 1 more ${yieldMark(
    'Production'
  )}shield a turn for every 4 of its citizens following it.`,
  'Belief.name.MarvelHymnsBelief': 'Marvel Hymns',
  'Belief.text.MarvelHymnsBelief': `A city following the religion gathers 2 more ${yieldMark(
    'Faith'
  )}faith a turn for each Wonder in it.`,
  'Belief.name.TempleScribesBelief': 'Temple Scribes',
  'Belief.text.TempleScribesBelief': `A Temple in a city following the religion makes 1 ${yieldMark(
    'Research'
  )}research a turn.`,
  'Belief.name.FishersChapelsBelief': 'Fishers’ Chapels',
  'Belief.text.FishersChapelsBelief': `A city following the religion gathers 1 more ${yieldMark(
    'Food'
  )}food from each tile of sea it works.`,
  'Belief.name.WoodwrightsRiteBelief': 'Woodwrights’ Rite',
  'Belief.text.WoodwrightsRiteBelief': `A city following the religion makes 1 more ${yieldMark(
    'Production'
  )}shield from each Forest tile it works.`,
  'Belief.name.TerracePsalmsBelief': 'Terrace Psalms',
  'Belief.text.TerracePsalmsBelief': `A city following the religion gathers 1 more ${yieldMark(
    'Food'
  )}food from each Hills tile it works.`,
  'Belief.name.WaysideWellsBelief': 'Wayside Wells',
  'Belief.text.WaysideWellsBelief': `A city following the religion gathers 1 more ${yieldMark(
    'Food'
  )}food from each Desert tile it works.`,
  'Belief.name.MountainHermitsBelief': 'Mountain Hermits',
  'Belief.text.MountainHermitsBelief': `A city following the religion makes 1 ${yieldMark(
    'Research'
  )}research a turn for each Mountains tile it works.`,
  'Belief.name.HarvestPrayersBelief': 'Harvest Prayers',
  'Belief.text.HarvestPrayersBelief': `A city of size 5 or more following the religion gathers 1 more ${yieldMark(
    'Food'
  )}food a turn.`,
  'Belief.name.CloisterScholarsBelief': 'Cloister Scholars',
  'Belief.text.CloisterScholarsBelief': `A city following the religion makes 1 ${yieldMark(
    'Research'
  )}research a turn for every 4 of its citizens following it.`,
  'Belief.name.AlmshousesBelief': 'Almshouses',
  'Belief.text.AlmshousesBelief': `A city following the religion makes 1 ${yieldMark(
    'Gold'
  )}gold a turn for every 4 of its citizens following it.`,
  'Belief.name.CathedralChoirsBelief': 'Cathedral Choirs',
  'Belief.text.CathedralChoirsBelief': `A Cathedral in a city following the religion gathers 2 more ${yieldMark(
    'Faith'
  )}faith a turn.`,
  'Belief.name.TempleWorkshopsBelief': 'Temple Workshops',
  'Belief.text.TempleWorkshopsBelief': `A Temple in a city following the religion makes 1 ${yieldMark(
    'Production'
  )}shield a turn.`,
  'Belief.name.ShrineMarketsBelief': 'Shrine Markets',
  'Belief.text.ShrineMarketsBelief': `A Shrine in a city following the religion makes 1 ${yieldMark(
    'Gold'
  )}gold a turn.`,
  'Belief.name.NightVigilsBelief': 'Night Vigils',
  'Belief.text.NightVigilsBelief': `A city of size 8 or more following the religion gathers 2 more ${yieldMark(
    'Faith'
  )}faith a turn.`,
  'Belief.name.FeastDaysBelief': 'Feast Days',
  'Belief.text.FeastDaysBelief': `A city of size 8 or more following the religion makes 2 more ${yieldMark(
    'Gold'
  )}gold a turn.`,
  'Belief.name.LayBrothersBelief': 'Lay Brothers',
  'Belief.text.LayBrothersBelief': `A Shrine in a city following the religion makes 1 ${yieldMark(
    'Production'
  )}shield a turn.`,
  'Belief.name.FieldBlessingsBelief': 'Field Blessings',
  'Belief.text.FieldBlessingsBelief': `A city following the religion gathers 1 more ${yieldMark(
    'Food'
  )}food from each Plains tile it works.`,
  'Belief.name.QuietRoomsBelief': 'Quiet Rooms',
  'Belief.text.QuietRoomsBelief':
    'A Shrine makes 1 unhappy citizen content in a city of size 3 or more following the religion.',
  'Belief.name.GreatHallsBelief': 'Great Halls',
  'Belief.text.GreatHallsBelief':
    'A Temple makes 1 more unhappy citizen content in a city of size 5 or more following the religion.',
  'Belief.name.HumbleHearthsBelief': 'Humble Hearths',
  'Belief.text.HumbleHearthsBelief': `A city of size 3 or less following the religion gathers 1 more ${yieldMark(
    'Food'
  )}food a turn.`,
  'Belief.name.LongRoadsBelief': 'Long Roads',
  'Belief.text.LongRoadsBelief':
    'Cities following the religion press it on cities up to 13 tiles away, not 10.',
  'Belief.name.HumbleOrdersBelief': 'Humble Orders',
  'Belief.text.HumbleOrdersBelief': `Missionaries and Inquisitors of the religion cost 30% less ${yieldMark(
    'Faith'
  )}faith to buy, and its Missionaries 30% fewer ${yieldMark(
    'Production'
  )}shields to build, in any city following it.`,
  'Belief.name.BurningZealBelief': 'Burning Zeal',
  'Belief.text.BurningZealBelief':
    'The religion’s Missionaries, whoever has them, spread it a quarter as hard again.',
  'Belief.name.ChosenVoiceBelief': 'Chosen Voice',
  'Belief.text.ChosenVoiceBelief': `The founder’s Great Prophets each cost a quarter less ${yieldMark(
    'Faith'
  )}faith, and spread the religion a quarter as hard again.`,
  'Belief.name.RetoldTalesBelief': 'Retold Tales',
  'Belief.text.RetoldTalesBelief':
    'The religion’s Missionaries, whoever has them, can spread it once more each.',
  'Belief.name.ProphetsChorusBelief': 'Prophets’ Chorus',
  'Belief.text.ProphetsChorusBelief':
    'Your Great Prophets can spread the religion twice more each.',
  'Belief.name.DeepRootsBelief': 'Deep Roots',
  'Belief.text.DeepRootsBelief':
    'The religion’s pressure on the cities following it fades half as fast.',
  'Belief.name.ShiningSeatBelief': 'Shining Seat',
  'Belief.text.ShiningSeatBelief':
    'The holy city presses the religion 7 times as hard as other cities following it, not 5.',
  'Belief.name.WatchfulEldersBelief': 'Watchful Elders',
  'Belief.text.WatchfulEldersBelief':
    'Other religions’ Missionaries and Great Prophets spread a quarter less hard in the cities following the religion.',
  'Belief.name.OpenDoorsBelief': 'Open Doors',
  'Belief.text.OpenDoorsBelief': `A city following the religion can buy its Temple with 80 ${yieldMark(
    'Faith'
  )}faith, once it could build one, and then its Cathedral with 140. A building bought with faith sells for nothing.`,
  'Belief.name.GatheringHallsBelief': 'Gathering Halls',
  'Belief.text.GatheringHallsBelief': `A city following the religion can buy a Gathering Hall with 100 ${yieldMark(
    'Faith'
  )}faith, which gathers 2 ${yieldMark(
    'Faith'
  )}faith a turn and makes 1 unhappy citizen content. It sells for nothing.`,
  'Belief.name.GuardianVowsBelief': 'Guardian Vows',
  'Belief.text.GuardianVowsBelief':
    'Units defending their own city, where it follows the religion, are a fifth stronger.',
  'Belief.name.ZealousRanksBelief': 'Zealous Ranks',
  'Belief.text.ZealousRanksBelief':
    'The founder’s units attacking a city following another religion are a fifth stronger.',
  // Which belief made a citizen content, in the city's happiness.
  'City.Happiness.reason.GatheringHallContent': 'Gathering Hall',
  'City.Happiness.reason.KindredFiresContent': 'Kindred Fires',
  'City.Happiness.reason.RiverBlessingContent': 'River Blessing',
  'City.Happiness.reason.CommonRitesContent': 'Common Rites',
  'City.Happiness.reason.QuietRoomsContent': 'Quiet Rooms',
  'City.Happiness.reason.GreatHallsContent': 'Great Halls',
  'City.religion.belief': 'Belief: {{belief}}',
  'City.religion.buy': `Buy a {{item}} for {{cost, number}} ${yieldMark(
    'Faith'
  )}faith`,
  'City.religion.buy-Inquisitor': `Buy an {{item}} for {{cost, number}} ${yieldMark(
    'Faith'
  )}faith`,
  'City.religion.buyTitle': 'Buy with faith',
  'City.religion.buyBody': `Buy a {{item}} here for {{cost, number}} ${yieldMark(
    'Faith'
  )}faith? It is ready at once.`,
  'City.religion.buyBody-Inquisitor': `Buy an {{item}} here for {{cost, number}} ${yieldMark(
    'Faith'
  )}faith? It is ready at once.`,
  'Civilopedia.name.Faith': 'Faith',
  'Civilopedia.text.Faith': `A city following a religion produces ${yieldMark(
    'Faith'
  )}faith, and a Shrine, a Temple, a Cathedral, a Gathering Hall or Stonehenge adds more in its city; a hut may hold some too. Gathered into your store, it founds a religion, which you choose from those not yet founded: 150 for the first in the world, and 100 more for each after it. Whether or not you founded one, it also buys Missionaries in your cities that follow a religion, and Inquisitors once that religion is enhanced.`,
  'Civilopedia.name.Pantheon': 'Pantheon',
  'Civilopedia.text.Pantheon': `A pantheon is the first faith of a people: the spirits and gods of their own land. Once your cities have gathered enough ${yieldMark(
    'Faith'
  )}faith, you can found one, on one of the beliefs no other player's pantheon holds yet. Its belief helps you for the rest of the game. A pantheon is founded with ${yieldMark(
    'Faith'
  )}faith, and the first costs the least: each one founded in the world makes the next cost more. You don't need a pantheon to found a religion.`,
  'Civilopedia.name.Religion': 'Religion',
  'Civilopedia.text.Religion':
    'Each player may found one religion, and a game has room for half the players who can found one, rounded up, and one more. A religion is founded with a founder belief, which helps the player who founded it, and a follower belief, which helps every city following it. Later, a Great Prophet in or beside its holy city, before it has spread the religion, can enhance it once, with a second follower belief and an enhancer belief, which helps it spread; the Prophet is used up. No two religions hold the same belief. A city follows the religion most of its citizens do. Each turn, every city following a religion presses it on the cities within 10 tiles, and a holy city five times as hard, but a tenth of that pressure fades each turn, so a city near only a few others of a religion can resist it. Any city following a religion can make Missionaries of it. A Missionary spreads its religion to a city it stands in or beside, twice, and what it spreads lasts. Once a religion is enhanced, faith buys Inquisitors of it in any city following it: one removes every other religion from a city of its player’s, or keeps them from being spread there while it stands guard. A holy city that is taken stays holy, unless a Great Prophet of its new owner’s religion extinguishes it.',
  'Civilopedia.text.GreatProphet': `Once you have founded a religion, a Great Prophet is born in your holy city, or, if you don’t hold it, your oldest city, at the start of a turn when your ${yieldMark(
    'Faith'
  )}faith reaches its price, which it spends, unless one of yours still lives. Your first costs 200 and your second 300, and each after costs as much as the two before it together. Completing Hagia Sophia gives you one as well, for no faith, which makes the next no dearer. It spreads your religion as a Missionary does, but twice as strongly and four times before it is used up. Before it has spread your religion even once, it can do one of three things instead, which uses it up: on a land tile one of your cities can work, build a Holy Site there; in or beside your holy city, enhance your religion, once, with a second follower belief and an enhancer belief; or, in or beside another religion’s holy city that you have taken, extinguish it, so that it is a holy city no more and those in it who followed that religion follow yours. That religion carries on in its other cities. Once it has spread your religion, spreading is all it can do.`,
  'Civilopedia.text.GatheringHall': `No city can build a Gathering Hall: only ${yieldMark(
    'Faith'
  )}faith buys one, for 100, in a city following a religion that holds Gathering Halls. It gathers 2 ${yieldMark(
    'Faith'
  )}faith a turn and makes 1 unhappy citizen content, for whoever holds the city, though taking the city may destroy it, as it may other buildings. A city has one at most, and it sells for nothing.`,
  'Civilopedia.text.Shrine': `A small place of worship, which any city can build: for most players, where their first ${yieldMark(
    'Faith'
  )}faith comes from. It is lost whenever its city is taken.`,
  'Civilopedia.text.HolySite': `Only a Great Prophet can build a Holy Site, on a land tile one of your cities can work, other than the city’s own, and within your borders where there are any, and doing so uses it up. The tile gathers 6 ${yieldMark(
    'Faith'
  )}faith a turn for whichever city works it, besides what else it gives, including a city that takes it from you. It takes the place of any Mine or Irrigation on the tile, where neither can be built again, and leaves roads as they are. Units can pillage it, and a city founded on it takes it away.`,
  'Civilopedia.text.Inquisitor': `No city can build an Inquisitor: only ${yieldMark(
    'Faith'
  )}faith buys one, for 100, in a city following a religion that has been enhanced, whoever founded it. It keeps the religion its city followed when it was bought. While it stands in or beside one of your cities, no Missionary or Great Prophet of another religion can spread theirs there, though the cities near still press on it. In or beside one of your cities, it can remove every other religion from it, whatever Missionaries have spread there too, which uses it up. A holy city you have taken stays one, and goes on pressing its own religion on itself, until a Great Prophet of yours extinguishes it.`,
  'Civilopedia.text.Missionary':
    'A city that follows a religion can build Missionaries of it, or buy them with faith, whoever founded it. One keeps the religion its city followed when it was made. A Missionary in or beside a city, yours or another player’s, where some citizens don’t yet follow its religion can spread it there, unless an Inquisitor of another religion guards it, pressing it as hard as the citizens of a size 2 city, for good. Spreading takes its turn, and after two it is used up.',
  'Civilopedia.text.Stonehenge': `A ring of standing stones, raised to the heavens. Its city gathers 5 more ${yieldMark(
    'Faith'
  )}faith a turn.`,
  'Civilopedia.text.GreatMosqueOfDjenne':
    'A great mosque of mud brick. Each Missionary and Great Prophet whose home is its city, as one built, bought or born there is until it is rehomed, can spread its religion once more before it is used up.',
  'Civilopedia.text.HagiaSophia': `A great domed church. When it is completed, a Great Prophet is born in its city, costing you no ${yieldMark(
    'Faith'
  )}faith, even if you have one already. If you haven’t founded a religion yet, it waits until you have before it can spread one.`,
  'Civilopedia.text.Borobudur':
    'A great stepped temple, which can only be built in a holy city, of any religion. When it is completed, three Missionaries of the religion its city follows appear there. If it follows none, they spread the religion you founded, or wait until you have founded one.',
  'Religion.name.Buddhism': 'Buddhism',
  'Religion.name.Christianity': 'Christianity',
  'Religion.name.Confucianism': 'Confucianism',
  'Religion.name.Hinduism': 'Hinduism',
  'Religion.name.Islam': 'Islam',
  'Religion.name.Judaism': 'Judaism',
  'Religion.name.Orthodoxy': 'Orthodoxy',
  'Religion.name.Protestantism': 'Protestantism',
  'Religion.name.Shinto': 'Shinto',
  'Religion.name.Sikhism': 'Sikhism',
  'Religion.name.Taoism': 'Taoism',
  'Religion.name.Tengriism': 'Tengriism',
  'Religion.name.Zoroastrianism': 'Zoroastrianism',
});

// A founding the player chose and couldn't make: it's no longer offered as it was, or they no longer have the faith.
i18next.addResources('en', 'notification', {
  // A hut's faith: before the player has founded a religion, as much as a pantheon costs; after, with a hint of a Great
  //  Prophet to come.
  'GoodyHut.action-performed.FaithGoodyHut.title': 'Exploration',
  'GoodyHut.action-performed.FaithGoodyHut.body': `You have found an old shrine, its offerings still tended: {{amount, number}} ${yieldMark(
    'Faith'
  )}Faith.`,
  'GoodyHut.action-performed.ProphetRumoursGoodyHut.title': 'Exploration',
  'GoodyHut.action-performed.ProphetRumoursGoodyHut.body': `Your explorers hear rumours of a great prophet, and the faithful are stirred: {{amount, number}} ${yieldMark(
    'Faith'
  )}Faith.`,
  'Religion.not-founded.pantheon.title': 'No pantheon founded',
  'Religion.not-founded.pantheon.body':
    'Our pantheon wasn’t founded: it is no longer offered as it was, or we no longer have the faith for it. Choose again from what is offered now.',
  'Religion.not-founded.religion.title': 'No religion founded',
  'Religion.not-founded.religion.body':
    'Our religion wasn’t founded: it is no longer offered as it was, or we no longer have the faith for it. Choose again from what is offered now.',
  'Religion.not-founded.enhancement.title': 'Religion not enhanced',
  'Religion.not-founded.enhancement.body':
    'Our religion wasn’t enhanced: those beliefs are no longer offered as they were. Choose again from what is offered now.',
});

// The Religion report, from the Game menu's reports.
i18next.addResources('en', 'default', {
  'ReligionReport.title': 'Religion',
  'ReligionReport.none': 'There is nothing to report yet.',
  'ReligionReport.faith': `${yieldMark(
    'Faith'
  )}Faith: {{faith, number}}, {{perTurn, number}} a turn`,
  'ReligionReport.pantheon.title': 'Your pantheon',
  'ReligionReport.pantheon.can': `You can found a pantheon now, for {{cost, number}} ${yieldMark(
    'Faith'
  )}faith.`,
  'ReligionReport.pantheon.faith': `A pantheon costs {{cost, number}} ${yieldMark(
    'Faith'
  )}faith: you haven’t enough yet.`,
  'ReligionReport.pantheon.none-left':
    'Every pantheon belief is held by another civilization: none is left to found one on.',
  'ReligionReport.pantheon.no-city': 'You need a city to found a pantheon.',
  'ReligionReport.pantheon.founded': 'You have a pantheon.',
  'ReligionReport.pantheon.barbarian': 'The barbarians found no pantheon.',
  'ReligionReport.pantheon.not-a-founder': 'You can’t found a pantheon.',
  'ReligionReport.religion.title': 'Your religion',
  'ReligionReport.religion.can': `You can found a religion now, for {{cost, number}} ${yieldMark(
    'Faith'
  )}faith.`,
  'ReligionReport.religion.faith': `Founding a religion costs {{cost, number}} ${yieldMark(
    'Faith'
  )}faith: you haven’t enough yet.`,
  'ReligionReport.religion.none-left':
    'The world has all the religions it can have: none is left to found.',
  'ReligionReport.religion.no-city': 'You need a city to found a religion.',
  'ReligionReport.religion.founded': 'You have founded a religion.',
  'ReligionReport.religion.barbarian': 'The barbarians found no religion.',
  'ReligionReport.religion.not-a-founder': 'You can’t found a religion.',
  'ReligionReport.founded':
    'You founded {{religion}} on turn {{turn, number}}.',
  'ReligionReport.founded-holy':
    'You founded {{religion}} on turn {{turn, number}}, in its holy city, {{- name, cityName}}.',
  'ReligionReport.following_one':
    '{{count, number}} city in the world follows it, {{own, number}} of them yours.',
  'ReligionReport.following_other':
    '{{count, number}} cities in the world follow it, {{own, number}} of them yours.',
  'ReligionReport.without_one':
    '{{count, number}} of your cities follows no religion.',
  'ReligionReport.without_other':
    '{{count, number}} of your cities follow no religion.',
  'ReligionReport.world.title': 'The world’s religions',
  'ReligionReport.world.count_one':
    '{{count, number}} religion founded. The world can have {{allowed, number}}, and {{left, number}} more can be founded.',
  'ReligionReport.world.count_other':
    '{{count, number}} religions founded. The world can have {{allowed, number}}, and {{left, number}} more can be founded.',
  'ReligionReport.world.religion': 'Religion',
  'ReligionReport.world.founder': 'Founded by',
  'ReligionReport.world.beliefs': 'Beliefs',
  'ReligionReport.world.cities': 'Cities following',
});

// The beliefs in the Civilopedia: a section for each kind, after the game's own, and the line under an entry's name.
i18next.addResources('en', 'default', {
  'Civilopedia.section.pantheonBelief': 'Pantheon beliefs',
  'Civilopedia.section.founderBelief': 'Founder beliefs',
  'Civilopedia.section.followerBelief': 'Follower beliefs',
  'Civilopedia.section.enhancerBelief': 'Enhancer beliefs',
  'Civilopedia.section.religionBelief': 'Religion beliefs',
  'Civilopedia.kind.pantheonBelief': 'Pantheon belief',
  'Civilopedia.kind.founderBelief': 'Founder belief',
  'Civilopedia.kind.followerBelief': 'Follower belief',
  'Civilopedia.kind.enhancerBelief': 'Enhancer belief',
  'Civilopedia.kind.religionBelief': 'Religion belief',
});

// And each belief's entry: its name and what it does, as the windows that offer it say them, so they're said once. The
//  keys are stored by their parts, as i18next splits them at each dot.
const beliefWords = (
  i18next.getResourceBundle('en', 'default') as {
    Belief?: { [part: string]: { [belief: string]: string } };
  }
).Belief;

i18next.addResources(
  'en',
  'default',
  Object.fromEntries(
    (['name', 'text'] as const).flatMap((part) =>
      Object.entries(beliefWords?.[part] ?? {}).map(([belief, words]) => [
        `Civilopedia.${part}.${belief}`,
        words,
      ])
    )
  )
);
