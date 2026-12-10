import { City, Tile } from '@civ-clone/ui-protocol/types';
import Map from '@civ-clone/ui-map/components/Map';

// A colour for each of the world's religions, told apart from each other and from the civilisations' own: none of
//  them a faith's own colour, as the marks carry no faith's symbol.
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

const religionOf = (
  city: City | null
): { follows: string | null; holyCityOf: string | null } | null => {
  const religion = (city as { religion?: unknown } | null)?.religion;

  return typeof religion === 'object' && religion !== null
    ? (religion as { follows: string | null; holyCityOf: string | null })
    : null;
};

/**
 * Each city's religion on the map, as a disc in the corner of its square in the religion's colour, with its initial
 *  where the squares are big enough to read it: ringed in gold for a holy city. A city that follows none has none. Another player's city shows what it followed
 *  when last seen.
 */
export class ReligionMarks extends Map {
  protected override drawTile(
    tile: Tile,
    offsetX: number,
    offsetY: number
  ): void {
    const religion = religionOf(tile.city);

    if (religion === null || religion.follows === null) {
      return;
    }

    const { width, height } = this.projection().footprint(),
      radius = Math.max(3, Math.round(Math.min(width, height) * 0.2)),
      x = offsetX + radius + 1,
      y = offsetY + height - radius - 1,
      context = this.context();

    context.save();
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fillStyle = colours[religion.follows] ?? '#808080';
    context.fill();
    context.lineWidth = Math.max(1, radius / 3);
    context.strokeStyle = religion.holyCityOf === null ? '#000000' : '#ffd700';
    context.stroke();

    // Its initial only where it can be read: not on Civ1's 16-pixel squares.
    if (radius >= 6) {
      context.fillStyle = '#ffffff';
      context.font = `bold ${Math.round(radius * 1.3)}px sans-serif`;
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText(religion.follows.charAt(0), x, y + 1);
    }

    context.restore();
  }
}

export default ReligionMarks;
