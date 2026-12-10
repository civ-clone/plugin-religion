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
  // Where the disc goes on a square placed at `offsetX`, `offsetY`, and how big: in the bottom-left corner of a square
  //  grid's box; on a grid whose squares have their own shape (a diamond, a hexagon), toward the middle of the edge
  //  nearest that corner, small enough to stay inside it, so it isn't read as the neighbour's.
  #placeIn(
    offsetX: number,
    offsetY: number
  ): { x: number; y: number; radius: number } {
    const projection = this.projection(),
      { width, height } = projection.footprint(),
      outline = projection.outline?.(),
      largest = Math.max(3, Math.round(Math.min(width, height) * 0.2));

    if (outline === undefined || outline.length < 3) {
      return {
        x: offsetX + largest + 1,
        y: offsetY + height - largest - 1,
        radius: largest,
      };
    }

    const points = outline.map(([x, y]): [number, number] => [
        x * width,
        y * height,
      ]),
      edges = points.map(
        (point, index): [[number, number], [number, number]] => [
          point,
          points[(index + 1) % points.length],
        ]
      ),
      corner: [number, number] = [0, height],
      middle = ([[ax, ay], [bx, by]]: [[number, number], [number, number]]): [
        number,
        number
      ] => [(ax + bx) / 2, (ay + by) / 2],
      [mx, my] = edges
        .map(middle)
        .reduce((nearest, point) =>
          Math.hypot(point[0] - corner[0], point[1] - corner[1]) <
          Math.hypot(nearest[0] - corner[0], nearest[1] - corner[1])
            ? point
            : nearest
        ),
      x = width / 2 + (mx - width / 2) * 0.55,
      y = height / 2 + (my - height / 2) * 0.55,
      // How far it is to the nearest edge, which the disc stays inside.
      room = Math.min(
        ...edges.map(([[ax, ay], [bx, by]]) => {
          const length = Math.hypot(bx - ax, by - ay);

          return length === 0
            ? Math.hypot(x - ax, y - ay)
            : Math.abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / length;
        })
      );

    return {
      x: offsetX + x,
      y: offsetY + y,
      // Its stroke, a sixth of it each side, inside too.
      radius: Math.max(
        2,
        Math.min(largest, Math.floor((room - 0.5) / (1 + 1 / 6)))
      ),
    };
  }

  protected override drawTile(
    tile: Tile,
    offsetX: number,
    offsetY: number
  ): void {
    const religion = religionOf(tile.city);

    if (religion === null || religion.follows === null) {
      return;
    }

    const { x, y, radius } = this.#placeIn(offsetX, offsetY),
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
