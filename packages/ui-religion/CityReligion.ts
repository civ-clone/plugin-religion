import { CitySection } from '@civ-clone/ui-city/components/lib/citySections';
import ConfirmationWindow from '@civ-clone/ui-component-window/ConfirmationWindow';
import { beliefName } from './FoundPantheonAction';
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
//  (`faithPurchase`): the item by its class's name, and the cost.
type CityFaithPurchase = { item: string; cost: number };

// What the page sends to buy it: the action's name, the city's id, and the item and cost it was shown, which the
//  worker matches to the city's offer standing now. An offer that has changed since isn't taken.
declare global {
  interface TransportPlayerActionMap {
    BuyWithFaith: { id: string; item: string; cost: number };
  }
}

const purchaseOf = (city: object): CityFaithPurchase | null => {
  const purchase = (city as { faithPurchase?: unknown }).faithPurchase;

  return typeof purchase === 'object' &&
    purchase !== null &&
    typeof (purchase as CityFaithPurchase).item === 'string' &&
    typeof (purchase as CityFaithPurchase).cost === 'number'
    ? (purchase as CityFaithPurchase)
    : null;
};

const religionOf = (city: object): CityReligion | null => {
  const religion = (city as { religion?: unknown }).religion;

  return typeof religion === 'object' && religion !== null
    ? (religion as CityReligion)
    : null;
};

/**
 * The city screen's Religion section: what the city follows and the belief that religion holds, whether it is a holy
 *  city, how many of its citizens follow each religion, and a button to buy a Missionary with faith where it can. A city no
 *  religion has reached says it follows none.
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

    if (list.childElementCount > 0) {
      section.append(list);
    }

    // A button to buy what the city can with faith, which asks first, as it spends the faith: not in a rival's city.
    const purchase = purchaseOf(city);

    if (purchase !== null && !context.readOnly) {
      const buy = document.createElement('button'),
        item = t(`${purchase.item}.name`, { defaultValue: purchase.item });

      buy.type = 'button';
      buy.className = 'btn-secondary city-religion-buy';
      buy.textContent = t('City.religion.buy', {
        item,
        cost: purchase.cost,
        ...asText,
      });
      buy.addEventListener(
        'click',
        () =>
          new ConfirmationWindow(
            t('City.religion.buyTitle'),
            t('City.religion.buyBody', { item, cost: purchase.cost }),
            () =>
              context.transport.send('action', {
                name: 'BuyWithFaith',
                id: city.id,
                item: purchase.item,
                cost: purchase.cost,
              })
          )
      );
      section.append(buy);
    }

    return section;
  },
};

export default cityReligionSection;
