import type { CityPlateBadge } from '@civ-clone/ui-map/lib/cityPlateBadges';
import { religionColour, religionIconName } from './religionIcons';
import { t } from 'i18next';

// The ring round a holy city's badge: white, which stands out on every religion's colour, on the banner and the land.
const HOLY_CITY = '#ffffff';

// The text is set as text, so i18next mustn't escape what it puts in it.
const asText = { interpolation: { escapeValue: false } };

const religionName = (religion: string): string =>
  t(`Religion.name.${religion}`, { defaultValue: religion, ...asText });

/**
 * Each city's religion on its plate on the map, beside its size on the banner and after its name on the classic label:
 *  a disc in the religion's colour with its icon, the faith's own symbol, or its initial where the art has no icon for
 *  it, ringed in white for that religion's holy city. A city that follows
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
      colour: religionColour(follows),
      glyph: name.charAt(0),
      icon: religionIconName(follows),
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
