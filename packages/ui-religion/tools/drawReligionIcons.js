// Draws each religion's icon (11 by 11), `art/religion/<religion>.png`, as its badge on a city's plate shows it, on a
//  disc in the religion's colour (`religions.json`): original art, made by this script, MIT licensed with the package.
//  Each is the faith's own traditional public symbol, drawn plainly enough to read at the badge's size, inside the
//  disc's circle, so its corners are clear. The renderer draws it at the largest whole multiple of its size that fits
//  the disc, 11 pixels across on the pixel-art packs' smallest map and 22 or 33 larger, so it's drawn to read at 11;
//  smaller, on an imported set's smaller labels, it's smoothed down.
//
// Each is drawn in one ink, white, or near black on the yellows, and the yin-yang in both.
//
//   node tools/drawReligionIcons.js
const path = require('path');
const writeSprite = require('./writeSprite');
const religions = require('../religions.json');

const SIZE = 11;

// Each religion's symbol: `w` its ink, `k` the other ink, where it has both.
const icons = {
  // The dharma wheel: a rim, eight spokes and a hub.
  Buddhism: [
    '.....w.....',
    '...wwwww...',
    '..ww.w.ww..',
    '.w.w.w.w.w.',
    '.w..www..w.',
    'wwwwwwwwwww',
    '.w..www..w.',
    '.w.w.w.w.w.',
    '..ww.w.ww..',
    '...wwwww...',
    '.....w.....',
  ],
  // The Latin cross, bold.
  Christianity: [
    '...........',
    '....www....',
    '....www....',
    '..wwwwwww..',
    '..wwwwwww..',
    '....www....',
    '....www....',
    '....www....',
    '....www....',
    '....www....',
    '...........',
  ],
  // 文, culture and learning, written as a brush would.
  Confucianism: [
    '.....w.....',
    '.....w.....',
    '.wwwwwwwww.',
    '..w.....w..',
    '...w...w...',
    '....w.w....',
    '.....w.....',
    '....w.w....',
    '...w...w...',
    '..w.....w..',
    '...........',
  ],
  // Om, with its crescent and dot.
  Hinduism: [
    '...........',
    '.......w...',
    '.....w...w.',
    '......www..',
    '.www.......',
    '....w......',
    '..wwwwwww..',
    '....w....w.',
    '.w..w....w.',
    '..ww...ww..',
    '...........',
  ],
  // The star and crescent, the crescent open to the star.
  Islam: [
    '...........',
    '...wwww....',
    '..www......',
    '.www...w...',
    '.ww...www..',
    'www..wwwww.',
    '.ww...www..',
    '.www..w.w..',
    '..www......',
    '...wwww....',
    '...........',
  ],
  // The Star of David, its six points.
  Judaism: [
    '.....w.....',
    '....w.w....',
    '.wwww.wwww.',
    '.w.......w.',
    '..w.....w..',
    '..w.....w..',
    '..w.....w..',
    '.w.......w.',
    '.wwww.wwww.',
    '....w.w....',
    '.....w.....',
  ],
  // The Orthodox cross: the title above the bar, and the footrest below, slanting.
  Orthodoxy: [
    '.....w.....',
    '....www....',
    '.....w.....',
    '..wwwwwww..',
    '.....w.....',
    '.....w.....',
    '.....w.....',
    '...www.....',
    '.....www...',
    '.....w.....',
    '.....w.....',
  ],
  // A plain cross over the open Bible, told from Christianity's bold cross by its book.
  Protestantism: [
    '.....w.....',
    '.....w.....',
    '...wwwww...',
    '.....w.....',
    '.....w.....',
    '.....w.....',
    '.ww..w..ww.',
    '.wwww.wwww.',
    '.wwww.wwww.',
    '..www.www..',
    '...........',
  ],
  // A torii, the gate of a shrine.
  Shinto: [
    '...........',
    '..w.....w..',
    '.wwwwwwwww.',
    '..wwwwwww..',
    '...w...w...',
    '.wwwwwwwww.',
    '...w...w...',
    '...w...w...',
    '...w...w...',
    '...w...w...',
    '...........',
  ],
  // The khanda: the double-edged sword through the ring, and the two curved swords crossed below.
  Sikhism: [
    '.....w.....',
    '....www....',
    '....www....',
    '...wwwww...',
    '.w.w.w.w.w.',
    '.w.w.w.w.w.',
    '.w.wwwww.w.',
    '..w..w..w..',
    '...w.w.w...',
    '....www....',
    '...........',
  ],
  // The taijitu, yin and yang.
  Taoism: [
    '...........',
    '...wwwwk...',
    '..wwwkwwk..',
    '.wwwwkwwkk.',
    '.wwwwwwkkk.',
    '.wwwwwkkkk.',
    '.wwwkkkkkk.',
    '.wwkkwkkkk.',
    '..wkkwkkk..',
    '...wkkkk...',
    '...........',
  ],
  // The sky's sun, with its rays.
  Tengriism: [
    '.....w.....',
    '.....w.....',
    '..w.....w..',
    '....www....',
    '...wwwww...',
    'ww.wwwww.ww',
    '...wwwww...',
    '....www....',
    '..w.....w..',
    '.....w.....',
    '.....w.....',
  ],
  // The sacred fire, burning in its altar.
  Zoroastrianism: [
    '.....w.....',
    '....ww.....',
    '...www.w...',
    '..wwww.ww..',
    '..wwwwwww..',
    '...wwwww...',
    '...........',
    '.wwwwwwwww.',
    '...wwwww...',
    '..wwwwwww..',
    '...........',
  ],
};

const WHITE = [0xff, 0xff, 0xff],
  BLACK = [0x1c, 0x1c, 0x24];

// How light `rgb` is, as the renderer measures a disc for its glyph's ink (`inkOn`). Its threshold here is higher than
//  the renderer's, so that white, which reads best on a symbol, is kept on all but the yellows.
const luminance = (rgb) => {
  const [r, g, b] = rgb.map((value) => {
    const channel = value / 255;

    return channel <= 0.03928
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/**
 * The ink for `colour` (`#rrggbb`), and the other: white, as on most of the discs, or near black on a disc as light as
 *  the yellows, where white wouldn't stand out.
 */
const inks = (colour) =>
  luminance(
    [1, 3, 5].map((index) => parseInt(colour.slice(index, index + 2), 16))
  ) > 0.4
    ? [BLACK, WHITE]
    : [WHITE, BLACK];

module.exports = { SIZE, icons, inks };

if (require.main === module) {
  Object.entries(icons).forEach(([religion, rows]) => {
    const [ink, other] = inks(religions[religion]);

    writeSprite(
      path.join(
        __dirname,
        '..',
        'art',
        'religion',
        `${religion.toLowerCase()}.png`
      ),
      { '.': null, w: ink, k: other },
      rows,
      SIZE
    );
  });
}
