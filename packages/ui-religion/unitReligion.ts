import {
  getPreloadedImage,
  hasPreloadedImage,
} from '@civ-clone/ui-assets/lib/getPreloadedImage';
import { imageSize } from '@civ-clone/ui-assets/lib/imageSize';
import {
  interfaceArt,
  interfaceSpriteName,
} from '@civ-clone/ui-assets/lib/interfaceArt';
import type { UnitMark, UnitMarkBox } from '@civ-clone/ui-client/lib/unitMarks';
import type { UnitDetailRow } from '@civ-clone/ui-client/lib/unitDetailRows';
import { religionColour, religionIconName } from './religionIcons';
import { t } from 'i18next';

// The text is set as text, so i18next mustn't escape what it puts in it.
const asText = { interpolation: { escapeValue: false } };

const religionName = (religion: string): string =>
  t(`Religion.name.${religion}`, { defaultValue: religion, ...asText });

// The religion a Missionary, a Great Prophet or an Inquisitor carries, by its class's name (`religion`, which `religion` sends with
//  the player's own and `worker.ts` with everyone else's), or null for one with none, or another unit.
const carriedBy = (unit: object): string | null => {
  const religion = (unit as { religion?: unknown }).religion;

  return typeof religion === 'string' && religion !== '' ? religion : null;
};

// The interface's art, and its sprite of the religion's icon where that's loaded, or null.
const iconOf = (religion: string) => {
  const icon = religionIconName(religion),
    art = interfaceArt(),
    sprite = icon === undefined ? null : interfaceSpriteName(icon, art);

  return {
    art,
    sprite: sprite !== null && hasPreloadedImage(sprite, art) ? sprite : null,
  };
};

// What names how the disc looks, which changes as the art its icon is from does, or is loaded.
const flagOf = (religion: string): string => {
  const { art, sprite } = iconOf(religion);

  return `${religion} ${art.id} ${sprite ?? ''}`;
};

// A disc in the religion's colour, as a city's plate has it, with the faith's symbol, or its initial where the art has
//  no icon for it.
const drawReligion = (
  context: CanvasRenderingContext2D,
  { x, y, size }: UnitMarkBox,
  religion: string
): void => {
  const radius = size / 2,
    line = Math.max(1, Math.round(size / 12)),
    { art, sprite } = iconOf(religion);

  context.beginPath();
  context.arc(x + radius, y + radius, radius - line / 2, 0, Math.PI * 2);
  context.fillStyle = religionColour(religion);
  context.fill();
  context.lineWidth = line;
  context.strokeStyle = '#000000';
  context.stroke();

  if (sprite !== null) {
    const image = getPreloadedImage(sprite, art),
      [width, height] = imageSize(image);

    if (width > 0 && height > 0) {
      // As many whole times its size as fit, so its pixels stay sharp and even, or smoothed down where it doesn't fit once.
      const fit = (size - line) / Math.max(width, height),
        times = fit < 1 ? fit : Math.floor(fit),
        across = Math.round(width * times),
        down = Math.round(height * times);

      context.imageSmoothingEnabled = fit < 1;
      context.drawImage(
        image,
        Math.round(x + radius - across / 2),
        Math.round(y + radius - down / 2),
        across,
        down
      );

      return;
    }
  }

  context.fillStyle = '#ffffff';
  context.font = `bold ${Math.max(1, Math.round(size * 0.7))}px sans-serif`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(
    religionName(religion).charAt(0),
    x + radius,
    y + radius,
    size
  );
};

/**
 * Which religion a Missionary, a Great Prophet or an Inquisitor carries, on the map: any player's, as another's spreads theirs. The 3D
 *  map has the same disc on the unit's flag: drawn afresh for each religion, and as the art its icon is from changes.
 */
export const unitReligionMark: UnitMark = {
  order: 20,
  reads: ['religion'],
  mark: (unit) => {
    const religion = carriedBy(unit);

    return religion === null
      ? null
      : {
          text: religionName(religion),
          flag: flagOf(religion),
          draw: (context, box) => drawReligion(context, box, religion),
        };
  },
};

/** The same in the unit's details, before how many times it can still spread it. */
export const unitReligionRow: UnitDetailRow = {
  order: 9,
  row: (unit) => {
    const religion = carriedBy(unit);

    return religion === null
      ? null
      : {
          label: t('Unit.religion.label', { ns: 'unit' }),
          value: religionName(religion),
        };
  },
};
