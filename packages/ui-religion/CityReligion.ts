import { CitySection } from '@civ-clone/ui-city/components/lib/citySections';
import { t } from 'i18next';

// As `@civ-clone/religion` sends it with each of the player's cities (`religion`).
type CityReligion = {
  follows: string | null;
  holyCityOf: string | null;
  followers: { religion: string; count: number }[];
};

const religionName = (religion: string): string =>
  t(`Religion.name.${religion}`, { defaultValue: religion });

const religionOf = (city: object): CityReligion | null => {
  const religion = (city as { religion?: unknown }).religion;

  return typeof religion === 'object' && religion !== null
    ? (religion as CityReligion)
    : null;
};

/**
 * The city screen's Religion section: what the city follows, whether it is a holy city, and how many of its citizens
 *  follow each religion. A city no religion has reached has none.
 */
export const cityReligionSection: CitySection = {
  column: 'yields',
  order: 70,
  title: () => t('City.religion.title'),
  render: (city) => {
    const religion = religionOf(city);

    if (
      religion === null ||
      (religion.follows === null && religion.followers.length === 0)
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
          });
    section.append(follows);

    if (religion.holyCityOf !== null) {
      const holy = document.createElement('p');

      holy.textContent = t('City.religion.holyCity', {
        religion: religionName(religion.holyCityOf),
      });
      section.append(holy);
    }

    const list = document.createElement('ul');

    religion.followers.forEach(({ religion: name, count }) => {
      const item = document.createElement('li');

      item.textContent = t('City.religion.followers', {
        religion: religionName(name),
        count,
      });
      list.append(item);
    });

    section.append(list);

    return section;
  },
};

export default cityReligionSection;
