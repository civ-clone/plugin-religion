// Draws the Inquisitor's figure for the square pixel-art pack (32 by 32), `art/inquisitor.png`: original art, made by
//  this script, MIT licensed with the package. A black-robed figure in a broad hat, with a white scapular, a red sash, a
//  burning torch and a closed book, and no faith's symbol, as any religion's Inquisitor looks the same. The figure only:
//  `drawPacks.js`, run after this, stands it on each pack's badge in the owner-colour keys, the square pack's in this
//  same file.
//
//   node tools/drawInquisitor.js
const path = require('path');
const writeSprite = require('./writeSprite');

const palette = {
  '.': null,
  k: [0x1a, 0x14, 0x10], // outline
  s: [0xe8, 0xb8, 0x8c], // skin
  S: [0xb8, 0x88, 0x60], // skin in the hat's shade
  g: [0x4a, 0x46, 0x56], // robe and hat
  G: [0x30, 0x2c, 0x3a], // robe and hat shade
  w: [0xf0, 0xec, 0xe0], // scapular
  W: [0xc4, 0xbe, 0xae], // scapular shade
  r: [0xb8, 0x24, 0x24], // sash, hat band and book
  t: [0x8a, 0x5a, 0x2c], // torch
  T: [0x5e, 0x3c, 0x1a], // torch shade
  y: [0xff, 0xe0, 0x60], // flame
  o: [0xf0, 0x80, 0x20], // flame's edge
  b: [0x6a, 0x4a, 0x2a], // shoes
};

const rows = [
  '................................',
  '......kk........................',
  '.....kook.......................',
  '.....koyok......kkk.............',
  '....koyyok....kkgggkk...........',
  '....koyyok....kgggGGk...........',
  '....kkoykk....krrrrrk...........',
  '.....kTTk..kkkkgggGGkkkk........',
  '.....ktTk.kggggggGGGGGGGk.......',
  '.....ktTk..kkkkSSSSSkkkk........',
  '.....ktTk.....kskskSk...........',
  '.....ktTk.....kssssSk...........',
  '.....ktTk......kssSk............',
  '.....ktTkkkkkkkgwwGkkkk.........',
  '....kssTkgggggggwwGggGGk........',
  '....kssTkgggggggwwGgggGk........',
  '.....ktTkgggggkgwwGkrrrrk.......',
  '......kk.kkkkkkgwwGkrrrrk.......',
  '............kggrrrrkrrrsk.......',
  '............kgggwWGkrrrrk.......',
  '............kgggwWGGkkkk........',
  '............kgggwWGgGk..........',
  '............kgggwWGggGk.........',
  '...........kggggwWGggGk.........',
  '...........kggggwWGGggGk........',
  '...........kggggwWGGggGk........',
  '..........kgggggwWGGgggGk.......',
  '..........kkkkkkkkkkkkkkk.......',
  '.............kbbk...kbbk........',
  '.............kkkk...kkkk........',
  '................................',
  '................................',
];

writeSprite(
  path.join(__dirname, '..', 'art', 'inquisitor.png'),
  palette,
  rows,
  32
);
