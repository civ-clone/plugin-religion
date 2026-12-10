// Draws the Great Prophet's figure for the square pixel-art pack (32 by 32), `art/greatprophet.png`: original art, made
//  by this script, MIT licensed with the package. The Missionary's figure (`drawMissionary.js`) grown old: a white
//  beard, a russet robe, a shepherd's crook, a gold sash and hem, and no faith's symbol, as any religion's prophet
//  looks the same. The figure only: `drawPacks.js`, run after this, stands it on each pack's badge in the owner-colour
//  keys, the square pack's in this same file.
//
//   node tools/drawGreatProphet.js
const path = require('path');
const writeSprite = require('./writeSprite');

const palette = {
  '.': null,
  k: [0x1a, 0x14, 0x10], // outline
  s: [0xe8, 0xb8, 0x8c], // skin
  S: [0xb8, 0x88, 0x60], // skin in the hood's shade
  g: [0xc8, 0x5a, 0x3c], // robe
  G: [0x8a, 0x36, 0x22], // robe shade
  t: [0x8a, 0x5a, 0x2c], // crook
  T: [0x5e, 0x3c, 0x1a], // crook shade
  w: [0xf4, 0xf2, 0xea], // beard
  W: [0xc2, 0xbf, 0xb4], // beard shade
  y: [0xf8, 0xc8, 0x30], // gold sash
  Y: [0xd0, 0x90, 0x18], // gold hem
  r: [0x6a, 0x4a, 0x2a], // sandals
};

const rows = [
  '................................',
  '...kkkkk........................',
  '..kttttTk.......................',
  '.ktTkktTk......kkkkk............',
  '..kk.ktTk.....kGGGGGk...........',
  '.....ktTk....kGgggggGk..........',
  '.....ktTk....kGgSSSgGk..........',
  '.....ktTk...kGgSsssSgGk.........',
  '.....ktTk...kGgsksksgGk.........',
  '.....ktTk...kGgswwwsgGk.........',
  '.....ktTk...kGgwwwwwgGk.........',
  '.....ktTk....kGwwwwWGk..........',
  '.....ktTkkkkkkGwwwwWGkkk........',
  '....kssTkggggggwwwwWggggk.......',
  '....kssTkgggggggwwwWggggk.......',
  '.....ktTkgggggggwwWgggggk.......',
  '.....ktTkggggkggwwWggkssk.......',
  '.....ktTkkkkkkgggwgggkSsk.......',
  '.....ktTk....kggyyyyggggk.......',
  '.....ktTk....kgggGrgggggk.......',
  '.....ktTk....kggggGrgggk........',
  '.....ktTk....kgggggGggggk.......',
  '.....ktTk...kggggggGgggggk......',
  '.....ktTk...kgggggGGgggggk......',
  '.....ktTk...kggggggGGggggk......',
  '.....ktTk..kgggggggGGgggggk.....',
  '.....ktTk..kYYYYYYGGGYYYYYk.....',
  '.....ktTk..kkkkkkkkkkkkkkkk.....',
  '.....ktTk.....krrk...krrk.......',
  '......kk......kkkk...kkkk.......',
  '................................',
  '................................',
];

writeSprite(
  path.join(__dirname, '..', 'art', 'greatprophet.png'),
  palette,
  rows,
  32
);
