import i18next from 'i18next';

i18next.addResources('en', 'addon', {
  'religion.name': 'Religion',
  'religion.description':
    'Cities gather faith, with which you found one of the world’s religions; it spreads from city to city, and by Missionaries.',
});

i18next.addResources('en', 'unit', {
  'Missionary.name': 'Missionary',
  'Action.SpreadReligion.name': 'Spread religion',
  'Action.SpreadReligion.icon': 'R',
});

i18next.addResources('en', 'yield', {
  'Faith.name': 'Faith',
});

i18next.addResources('en', 'default', {
  'City.religion.title': 'Religion',
  'City.religion.follows': 'Follows {{religion}}',
  'City.religion.none': 'Follows no religion',
  'City.religion.holyCity': 'The holy city of {{religion}}',
  'City.religion.followers_one': '{{religion}}: {{count}} citizen',
  'City.religion.followers_other': '{{religion}}: {{count}} citizens',
  'Actions.FoundReligion.title': 'Found a religion',
  'Actions.FoundReligion.body':
    'Spend {{cost}} faith to found {{religion}}? Your first city becomes its holy city.',
  'Actions.FoundReligion.confirm': 'Found it',
  'Civilopedia.name.Faith': 'Faith',
  'Civilopedia.text.Faith':
    'Every city produces faith, and one following a religion more. Gathered into your store, it founds a religion: 200 for the first in the world, and 100 more for each after it.',
  'Civilopedia.name.Religion': 'Religion',
  'Civilopedia.text.Religion':
    'Each player may found one religion, and a game has room for half its players and one. A city follows the religion most of its citizens do. Each turn, every city following a religion presses it on the cities within 10 squares, and a holy city five times as hard. A Missionary spreads its religion to a city it stands in or beside, twice.',
  'Civilopedia.text.Missionary':
    'Once you have founded a religion, any of your cities can build Missionaries. A Missionary in or beside a city that doesn’t follow your religion can spread it there, pressing it as hard as a size 1 city’s citizens. Spreading takes its turn, and after two it is used up.',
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
