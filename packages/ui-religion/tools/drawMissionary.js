// Draws the Missionary's figure for the square pixel-art pack (32 by 32), `art/missionary.png`: original art, made by
//  this script, MIT licensed with the package. A hooded traveller with a staff and a book, and no faith's symbol, as
//  any religion's Missionary looks the same, in a grey habit. The figure only: `drawPacks.js`, run after this, stands
//  it on each pack's badge in the owner-colour keys, the square pack's in this same file.
//
//   node tools/drawMissionary.js
const path = require('path');
const writeSprite = require('./writeSprite');

const palette = {
  '.': null,
  k: [0x1a, 0x14, 0x10], // outline
  s: [0xe8, 0xb8, 0x8c], // skin
  S: [0xb8, 0x88, 0x60], // skin in the hood's shade
  g: [0x8c, 0x84, 0x78], // robe
  G: [0x5c, 0x56, 0x4e], // robe shade
  t: [0x8a, 0x5a, 0x2c], // staff
  T: [0x5e, 0x3c, 0x1a], // staff shade
  b: [0x7a, 0x1e, 0x1e], // book
  p: [0xf2, 0xe6, 0xc2], // pages
  r: [0x6a, 0x4a, 0x2a], // rope belt and sandals
};

const rows = [
  '................................',
  '......kk........................',
  '.....ktTk.......................',
  '.....ktTk.......................',
  '.....ktTk....kkkkk..............',
  '.....ktTk...kGGGGGk.............',
  '.....ktTk..kGgggggGk............',
  '.....ktTk..kGgSSSgGk............',
  '.....ktTk.kGgSsssSgGk...........',
  '.....ktTk.kGgsksksgGk...........',
  '.....ktTk.kGgssssggGk...........',
  '.....ktTk..kGgsssgGk............',
  '.....ktTkkkkGGgggGGkkk..........',
  '....kssTkggggGGGGgggggk.........',
  '....kssTkgggggGGggggggk.........',
  '.....ktTkgggggGGgggbbbbk........',
  '.....ktTkggkggGGggkbppbk........',
  '.....ktTkkkkgggGgggkbpbk........',
  '.....ktTk..kggrrrrrkbbbk........',
  '.....ktTk..kgggGrgggkkk.........',
  '.....ktTk..kggggGrgggk..........',
  '.....ktTk..kgggggGggggk.........',
  '.....ktTk.kggggggGgggggk........',
  '.....ktTk.kgggggGGgggggk........',
  '.....ktTk.kggggggGGggggk........',
  '.....ktTkkgggggggGGgggggk.......',
  '.....ktTkkggggggGGGgggggk.......',
  '.....ktTkkkkkkkkkkkkkkkkk.......',
  '.....ktTk...krrk...krrk.........',
  '......kk....kkkk...kkkk.........',
  '................................',
  '................................',
];

writeSprite(
  path.join(__dirname, '..', 'art', 'missionary.png'),
  palette,
  rows,
  32
);
