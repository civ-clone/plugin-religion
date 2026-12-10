// Each pixel-art pack's tiles, by the pack's id, and where this package's square sprites (32 by 32, drawn by the other
//  scripts here) go in them (`drawPacks.js`). `dir` is where in `art/` the pack's sprites are.
//  - `tile`: the pack's map tile, which the Holy Site fills as the pack's mine does. `shape` is its outline: nothing
//    is drawn outside it, as the packs draw nothing outside theirs, so a Holy Site never paints over a neighbouring
//    square.
//  - `unit`: the pack's unit sprite, and where the square figure stands in it (`dx`, `dy`): the hexagonal pack's 2px
//    lower, the isometric pack's in the middle of its taller sprite, reaching up out of the tile, as the packs' own
//    figures stand (their SPEC-HEX.md and SPEC-ISO.md, in civ-clone/civ1-tileset-pixelart).
const frames = {
  'civ1-pixelart': {
    dir: '',
    tile: { shape: 'square', width: 32, height: 32 },
    unit: { width: 32, height: 32, dx: 0, dy: 0 },
  },
  'hex-pixelart': {
    dir: 'hex',
    tile: { shape: 'hexagon', width: 32, height: 36 },
    unit: { width: 32, height: 36, dx: 0, dy: 2 },
  },
  'iso-pixelart': {
    dir: 'iso',
    tile: { shape: 'diamond', width: 64, height: 32 },
    unit: { width: 64, height: 48, dx: 16, dy: 4 },
  },
};

// Whether the pixel `x`, `y` of a tile of `shape` (its centre) is inside the shape: a pointy-topped hexagon's corners
//  are at its top and bottom middles and a quarter of its height in from them at its sides; a diamond's at its sides'
//  middles.
const inside = ({ shape, width, height }, x, y) => {
  if (x < 0 || y < 0 || x >= width || y >= height) {
    return false;
  }

  const cx = x + 0.5,
    cy = y + 0.5;

  if (shape === 'hexagon') {
    const side = height / 4,
      across = Math.abs(cx - width / 2) / (width / 2);

    return cy >= side * across && cy <= height - side * across;
  }

  if (shape === 'diamond') {
    return (
      Math.abs(cx - width / 2) / (width / 2) +
        Math.abs(cy - height / 2) / (height / 2) <=
      1
    );
  }

  return true;
};

// Whether the pixel `x`, `y` of a pack's unit sprite may be drawn, as the packs draw their own units: inside the tile on
//  the square and hexagonal packs, so a wide figure never paints over its neighbours' corners; on the isometric pack,
//  anywhere above the diamond's middle, where a figure reaches up out of its tile, and inside the diamond below it,
//  never beside its lower half (SPEC-ISO.md).
const onUnit = ({ tile, unit }, x, y) => {
  if (x < 0 || y < 0 || x >= unit.width || y >= unit.height) {
    return false;
  }

  const top = unit.height - tile.height;

  return tile.shape === 'diamond' && y < top + tile.height / 2
    ? true
    : inside(tile, x, y - top);
};

module.exports = { frames, inside, onUnit };
