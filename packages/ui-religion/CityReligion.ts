import { CitySection } from '@civ-clone/ui-city/components/lib/citySections';
import ConfirmationWindow from '@civ-clone/ui-component-window/ConfirmationWindow';
import { beliefLink, withBeliefLink } from './beliefLink';
import { religionIconElement } from './religionIcons';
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

// What the city can buy with faith, as `@civ-clone/religion` sends it with each of the player's cities
//  (`faithPurchases`): each offer's id, the item by its class's name, and the cost.
type CityFaithPurchase = { id: string; item: string; cost: number };

// What the page sends to buy one: the action's name, the city's id and the offer's, with the item and cost it was shown,
//  which the worker matches to the offer standing now. An offer that has changed since isn't taken.
declare global {
  interface TransportPlayerActionMap {
    BuyWithFaith: { id: string; offer: string; item: string; cost: number };
  }
}

const purchasesOf = (city: object): CityFaithPurchase[] => {
  const purchases = (city as { faithPurchases?: unknown }).faithPurchases;

  return Array.isArray(purchases)
    ? purchases.filter(
        (purchase): purchase is CityFaithPurchase =>
          typeof purchase === 'object' &&
          purchase !== null &&
          typeof purchase.id === 'string' &&
          typeof purchase.item === 'string' &&
          typeof purchase.cost === 'number'
      )
    : [];
};

// An item's name: a building's, as the city screen names it, or a unit's.
const itemName = (item: string): string =>
  t(`Improvement.${item}.name`, {
    ns: 'city',
    defaultValue: t(`${item}.name`, { defaultValue: item }),
  });

const religionOf = (city: object): CityReligion | null => {
  const religion = (city as { religion?: unknown }).religion;

  return typeof religion === 'object' && religion !== null
    ? (religion as CityReligion)
    : null;
};

/**
 * The city screen's Religion section: what the city follows and the beliefs that religion holds, each a link to its
 *  Civilopedia entry with what it does in a tooltip; whether it is a holy city, how many of its citizens follow each
 *  religion, and a button for each thing it can buy with faith. A city no religion has reached says it follows none.
 */
export const cityReligionSection: CitySection = {
  column: 'yields',
  order: 70,
  title: () => t('City.religion.title'),
  render: (city, context) => {
    const religion = religionOf(city);

    // Nothing sent: a game without Religion. A city no religion has reached says it follows none, below.
    if (religion === null) {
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

    // The religion's icon before it, as the city's badge on the map has it.
    const icon =
      religion.follows === null ? null : religionIconElement(religion.follows);

    if (icon !== null) {
      follows.prepend(icon);
    }

    section.append(follows);

    (religion.beliefs ?? []).forEach((belief) => {
      const held = document.createElement('p');

      // Its name links to its Civilopedia entry, and says what it does when it's pointed at or reached by Tab.
      held.append(
        ...withBeliefLink(
          'City.religion.belief',
          {},
          beliefLink(
            context.transport,
            belief,
            `religion-belief:${city.id}:${belief}`
          )
        )
      );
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

    if (list.childElementCount > 0) {
      section.append(list);
    }

    // A button to buy each thing the city can with faith, which asks first, as it spends the faith: not in a rival's
    //  city. An item whose name needs its own article ("an Inquisitor") has its own sentences, as the city screen's
    //  growth line does.
    if (!context.readOnly) {
      purchasesOf(city).forEach((purchase) => {
        const buy = document.createElement('button'),
          item = itemName(purchase.item);

        buy.type = 'button';
        buy.className = 'btn-secondary city-religion-buy';
        buy.textContent = t(
          [`City.religion.buy-${purchase.item}`, 'City.religion.buy'],
          {
            item,
            cost: purchase.cost,
            ...asText,
          }
        );
        buy.addEventListener(
          'click',
          () =>
            new ConfirmationWindow(
              t('City.religion.buyTitle'),
              t(
                [
                  `City.religion.buyBody-${purchase.item}`,
                  'City.religion.buyBody',
                ],
                {
                  item,
                  cost: purchase.cost,
                  ...asText,
                }
              ),
              () =>
                context.transport.send('action', {
                  name: 'BuyWithFaith',
                  id: city.id,
                  offer: purchase.id,
                  item: purchase.item,
                  cost: purchase.cost,
                })
            )
        );
        section.append(buy);
      });
    }

    return section;
  },
};

export default cityReligionSection;
