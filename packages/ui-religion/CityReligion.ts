import { CitySection } from '@civ-clone/ui-city/components/lib/citySections';
import { beliefName } from './FoundPantheonAction';
import { t } from 'i18next';

// As `@civ-clone/religion` sends it with each of the player's cities (`religion`).
type CityReligion = {
  follows: string | null;
  holyCityOf: string | null;
  // Absent from a city last seen before religions held beliefs.
  beliefs?: string[];
  followers: { religion: string; count: number }[];
};

const religionName = (religion: string): string =>
  t(`Religion.name.${religion}`, { defaultValue: religion });

// The text is set as text, so i18next mustn't escape what it puts in it.
const asText = { interpolation: { escapeValue: false } };

const religionOf = (city: object): CityReligion | null => {
  const religion = (city as { religion?: unknown }).religion;

  return typeof religion === 'object' && religion !== null
    ? (religion as CityReligion)
    : null;
};

/**
 * The city screen's Religion section: what the city follows and the belief that religion holds, whether it is a holy
 *  city, and how many of its citizens follow each religion. A city no religion has reached has none.
 */
export const cityReligionSection: CitySection = {
  column: 'yields',
  order: 70,
  title: () => t('City.religion.title'),
  render: (city) => {
    const religion = religionOf(city);

    if (
      religion === null ||
      (religion.follows === null &&
        religion.holyCityOf === null &&
        religion.followers.length === 0)
    ) {
      return null;
    }

    const section = document.createElement('div'),
      follows = document.createElement('p');

    section.className = 'city-religion';
    follows.textContent =
      religion.follows === null
        ? t('City.religion.none')
        : t('City.religion.follows', {
            religion: religionName(religion.follows),
            ...asText,
          });
    section.append(follows);

    (religion.beliefs ?? []).forEach((belief) => {
      const held = document.createElement('p');

      held.textContent = t('City.religion.belief', {
        belief: beliefName(belief),
        ...asText,
      });
      section.append(held);
    });

    if (religion.holyCityOf !== null) {
      const holy = document.createElement('p');

      holy.textContent = t('City.religion.holyCity', {
        religion: religionName(religion.holyCityOf),
        ...asText,
      });
      section.append(holy);
    }

    const list = document.createElement('ul');

    religion.followers.forEach(({ religion: name, count }) => {
      const item = document.createElement('li');

      item.textContent = t('City.religion.followers', {
        religion: religionName(name),
        count,
        ...asText,
      });
      list.append(item);
    });

    section.append(list);

    return section;
  },
};

export default cityReligionSection;
