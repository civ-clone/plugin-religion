import type { CityPlateBadge } from '@civ-clone/ui-map/lib/cityPlateBadges';
import { t } from 'i18next';

// A colour for each of the world's religions, told apart from each other and from the civilisations' own: none of
//  them a faith's own colour, as the badge carries no faith's symbol.
const colours: { [religion: string]: string } = {
  Buddhism: '#e0a030',
  Christianity: '#5080d0',
  Confucianism: '#c04040',
  Hinduism: '#e07020',
  Islam: '#30a060',
  Judaism: '#7060c0',
  Orthodoxy: '#a07040',
  Protestantism: '#40a0c0',
  Shinto: '#d05090',
  Sikhism: '#d0c040',
  Taoism: '#606060',
  Tengriism: '#3070a0',
  Zoroastrianism: '#a04020',
};

// The ring round a holy city's badge: white, which stands out on every religion's colour, on the banner and the land.
const HOLY_CITY = '#ffffff';

// The text is set as text, so i18next mustn't escape what it puts in it.
const asText = { interpolation: { escapeValue: false } };

const religionName = (religion: string): string =>
  t(`Religion.name.${religion}`, { defaultValue: religion, ...asText });

/**
 * Each city's religion on its plate on the map, beside its size on the banner and after its name on the classic label:
 *  a disc in the religion's colour with its initial, ringed in white for that religion's holy city. A city that follows
 *  none has none; another player's city shows what it followed when last seen. The tooltip says which, and whether
 *  it's a holy city, of that religion or another.
 */
export const religionBadge: CityPlateBadge = {
  order: 1,
  title: () => t('City.religion.title'),
  badge: (city) => {
    const religion = (
      city as {
        religion?: { follows: string | null; holyCityOf: string | null };
      }
    ).religion;

    if (typeof religion !== 'object' || religion === null) {
      return null;
    }

    const { follows, holyCityOf } = religion;

    if (follows === null) {
      return null;
    }

    const name = religionName(follows);

    return {
      colour: colours[follows] ?? '#808080',
      glyph: name.charAt(0),
      // Only for the holy city of the religion it shows: another's is in its tooltip.
      ring: holyCityOf === follows ? HOLY_CITY : null,
      tooltip:
        holyCityOf === null
          ? t('City.religion.follows', { religion: name, ...asText })
          : holyCityOf === follows
          ? t('City.religion.badge.holy', { religion: name, ...asText })
          : t('City.religion.badge.holyOf', {
              religion: name,
              holy: religionName(holyCityOf),
              ...asText,
            }),
    };
  },
};

export default religionBadge;
