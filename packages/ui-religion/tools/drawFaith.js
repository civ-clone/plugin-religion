// Draws Faith's icon for the square pixel-art pack (14 by 14, as the pack's other yields are), `art/faith.png`:
//  original art, made by this script, MIT licensed with the package. A lit candle in a brass holder, white and
//  lavender, so it's told from the bulb and the coin by its shape and its colour.
//
//   node tools/drawFaith.js
const path = require('path');
const writeSprite = require('./writeSprite');

const palette = {
  '.': null,
  k: [0x14, 0x10, 0x18], // outline
  o: [0xf0, 0x8a, 0x20], // flame
  y: [0xff, 0xf4, 0xa0], // flame's heart
  w: [0xf4, 0xf0, 0xfa], // wax
  W: [0xb4, 0xa8, 0xd2], // wax in shade
  b: [0xd0, 0x90, 0x18], // brass
  B: [0x7a, 0x4a, 0x08], // brass in shade
};

const rows = [
  '......kk......',
  '.....kook.....',
  '.....kook.....',
  '....kooyok....',
  '....koyyok....',
  '....koyyok....',
  '.....kook.....',
  '....kwwwWk....',
  '....kwwwWk....',
  '....kwwWWk....',
  '....kwwwWk....',
  '.kkkkwwwWkkkk.',
  '.kbbbbbbbbbBk.',
  '..kkkkkkkkkk..',
];

writeSprite(path.join(__dirname, '..', 'art', 'faith.png'), palette, rows, 14);
