// Draws each pixel-art pack's sprites from the figures and the square Holy Site the other scripts here draw: original
//  art, made by these scripts, MIT licensed with the package. Each pack's is fitted as civ-clone/civ1-tileset-pixelart
//  fits its own to that grid (`frames.js`):
//  - the Missionary, the Great Prophet and the Inquisitor: the figure, standing on the pack's badge (`badges.js`) in the owner-colour
//    keys, where the pack's own figures stand, casting the shadow theirs do, and kept to where theirs are drawn;
//  - the Holy Site, on the hexagon: the square's, 2px lower, as the pack's mine is;
//  - the Holy Site, on the diamond: the square's shrine in the diamond's middle, as the pack's mine is, and its
//    standing stones set round it in the diamond, which is too low to hold the square's ring of them.
//  The faith icon is the interface's, which every pack shares, as the packs share their other yields'. Run again, it
//  draws the same: a figure's owner-colour pixels, the square badge's and shadow, are left out when it's stood on a
//  badge. `drawMissionary.js`, `drawGreatProphet.js` and `drawInquisitor.js` draw the bare figures into the square pack's files, which this
//  then stands on their badge, so run it after any.
//
//   node tools/drawMissionary.js && node tools/drawGreatProphet.js && node tools/drawHolySite.js
//   node tools/drawInquisitor.js && node tools/drawPacks.js
const fs = require('fs');
const path = require('path');
const readSprite = require('./readSprite');
const writeSprite = require('./writeSprite');
const badges = require('./badges');
const { frames, onUnit } = require('./frames');

const art = path.join(__dirname, '..', 'art'),
  square = (name) => readSprite(path.join(art, `${name}.png`)),
  blank = (width, height) =>
    Array.from({ length: height }, () =>
      Array.from({ length: width }, () => null)
    );

// `sprite`'s drawn pixels, those `keep` keeps by their place in it, put into `into` at `dx`, `dy`.
const paste = (into, sprite, dx, dy, keep = () => true) =>
  sprite.forEach((row, y) =>
    row.forEach((pixel, x) => {
      const to = into[y + dy];

      if (pixel[3] > 0 && to !== undefined && x + dx in to && keep(x, y)) {
        to[x + dx] = pixel.slice(0, 3);
      }
    })
  );

// Writes `pixels` (each `[r, g, b]` or null) through `writeSprite`, a letter for each colour.
const write = (file, pixels) => {
  const letters =
      'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789',
    palette = { '.': null },
    byColour = new Map();

  const rows = pixels.map((row) =>
    row
      .map((pixel) => {
        if (pixel === null) {
          return '.';
        }

        const colour = pixel.join(',');

        if (!byColour.has(colour)) {
          const letter = letters[byColour.size];

          byColour.set(colour, letter);
          palette[letter] = pixel;
        }

        return byColour.get(colour);
      })
      .join('')
  );

  fs.mkdirSync(path.dirname(file), { recursive: true });
  writeSprite(file, palette, rows, pixels[0].length, pixels.length);
};

// The owner-colour keys, light and dark, which only a badge is drawn in.
const keys = { b: [0x60, 0xe0, 0x64], a: [0x2c, 0x78, 0x00] },
  isKey = (pixel) =>
    Object.values(keys).some((key) =>
      key.every((value, i) => pixel[i] === value)
    );

const holySite = square('holysite'),
  figures = Object.fromEntries(
    ['missionary', 'greatprophet', 'inquisitor'].map((name) => [
      name,
      square(name),
    ])
  );

// A pack's unit: the figure on the pack's badge, casting its shadow 1px right and 1px down onto the badge in the dark
//  key, as the pack's own figures do, and nothing drawn where the pack draws none of its units (`onUnit`).
const unitOf = (pack, figure) => {
  const frame = frames[pack],
    { dx, dy } = frame.unit,
    badge = badges[pack],
    sprite = badge.map((row) => [...row].map((cell) => keys[cell] ?? null)),
    drawn = (x, y) =>
      figure[y]?.[x]?.[3] > 0 &&
      !isKey(figure[y][x]) &&
      onUnit(frame, x + dx, y + dy);

  figure.forEach((row, y) =>
    row.forEach((pixel, x) => {
      if (drawn(x, y) && badge[y + dy + 1]?.[x + dx + 1] === 'b') {
        sprite[y + dy + 1][x + dx + 1] = keys.a;
      }
    })
  );

  paste(sprite, figure, dx, dy, drawn);

  return sprite;
};

Object.entries(frames).forEach(([pack, { dir }]) =>
  Object.entries(figures).forEach(([name, figure]) =>
    write(path.join(art, dir, `${name}.png`), unitOf(pack, figure))
  )
);

Object.entries(frames)
  .filter(([, { dir }]) => dir !== '')
  .forEach(([pack, { dir, tile }]) => {
    const site = blank(tile.width, tile.height);

    if (tile.shape === 'hexagon') {
      paste(site, holySite, 0, 2);
    }

    if (tile.shape === 'diamond') {
      // The shrine on its platform, without the standing stones either side of it.
      paste(
        site,
        holySite,
        16,
        -1,
        (x, y) => y >= 3 && y <= 23 && x >= 6 && x <= 25
      );

      // A tall standing stone either side, and short ones behind and in front.
      const tall = holySite.slice(13, 19).map((row) => row.slice(1, 5)),
        short = holySite.slice(25, 29).map((row) => row.slice(7, 11));

      [
        [12, 11],
        [48, 11],
      ].forEach(([x, y]) => paste(site, tall, x, y));
      [
        [22, 6],
        [38, 6],
        [17, 20],
        [43, 20],
      ].forEach(([x, y]) => paste(site, short, x, y));
    }

    write(path.join(art, dir, 'holysite.png'), site);

    console.log(`${pack}: art/${dir}/`);
  });
