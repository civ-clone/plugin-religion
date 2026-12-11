/// <reference path="./images.d.ts" />
import buddhism from './art/religion/buddhism.png';
import christianity from './art/religion/christianity.png';
import confucianism from './art/religion/confucianism.png';
import hinduism from './art/religion/hinduism.png';
import islam from './art/religion/islam.png';
import judaism from './art/religion/judaism.png';
import orthodoxy from './art/religion/orthodoxy.png';
import protestantism from './art/religion/protestantism.png';
import religions from './religions.json';
import shinto from './art/religion/shinto.png';
import sikhism from './art/religion/sikhism.png';
import taoism from './art/religion/taoism.png';
import tengriism from './art/religion/tengriism.png';
import zoroastrianism from './art/religion/zoroastrianism.png';

// Each of the world's religions' colour and icon (`tools/drawReligionIcons.js`), by its class's name: the colour told
//  apart from each other's and from the civilisations' own, and the icon the faith's own symbol, drawn in an ink that
//  stands out on that colour. One list for the badge on the map, the city screen and the report.

/** Each religion's colour, by its class's name (`religions.json`, which the icons' script reads too). */
export const religionColours: { readonly [religion: string]: string } =
  religions;

/** Each religion's icon, by its class's name: the URL of its image. */
export const religionIcons: { readonly [religion: string]: string } = {
  Buddhism: buddhism,
  Christianity: christianity,
  Confucianism: confucianism,
  Hinduism: hinduism,
  Islam: islam,
  Judaism: judaism,
  Orthodoxy: orthodoxy,
  Protestantism: protestantism,
  Shinto: shinto,
  Sikhism: sikhism,
  Taoism: taoism,
  Tengriism: tengriism,
  Zoroastrianism: zoroastrianism,
};

/** A colour for a religion with none of its own, such as one another plugin adds. */
export const OTHER_RELIGION = '#808080';

const has = (map: object, religion: string): boolean =>
  Object.prototype.hasOwnProperty.call(map, religion);

/** The religion's colour, or `OTHER_RELIGION`'s for one with none. */
export const religionColour = (religion: string): string =>
  has(religionColours, religion) ? religionColours[religion]! : OTHER_RELIGION;

/** The interface's name for the religion's icon (`religion/buddhism`), or undefined for one with none. */
export const religionIconName = (religion: string): string | undefined =>
  has(religionIcons, religion)
    ? `religion/${religion.toLowerCase()}`
    : undefined;

/** Each religion's icon by the interface's name for it, as every pack's art has them. */
export const religionSprites = (): { [name: string]: string } =>
  Object.fromEntries(
    Object.entries(religionIcons).map(([religion, url]) => [
      religionIconName(religion)!,
      url,
    ])
  );

/**
 * The religion's icon on its colour's disc, as the map's badge shows it, as HTML for a line of text in a window, or
 *  nothing for a religion with no icon. Hidden from screen readers, as the words beside it say which.
 */
export const religionIconHTML = (religion: string): string =>
  has(religionIcons, religion)
    ? `<span class="religion-icon" aria-hidden="true" style="background-color: ${religionColour(
        religion
      )}"><img src="${religionIcons[religion]}" alt=""></span>`
    : '';

/** As `religionIconHTML`, as an element, or null. */
export const religionIconElement = (religion: string): HTMLElement | null => {
  const html = religionIconHTML(religion);

  if (html === '') {
    return null;
  }

  const template = document.createElement('template');

  template.innerHTML = html;

  return template.content.firstElementChild as HTMLElement;
};
