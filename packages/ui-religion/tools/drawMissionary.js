// Draws the Missionary's figure for the square pixel-art pack (32 by 32), `art/missionary.png`: original art, made by
//  this script, MIT licensed with the package. A hooded traveller with a staff and a book, and no faith's symbol, as
//  any religion's Missionary looks the same, in a grey habit. The figure only: `drawPacks.js`, run after this, stands
//  it on each pack's badge in the owner-colour keys, the square pack's in this same file.
//
//   node tools/drawMissionary.js
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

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

const width = 32,
  height = rows.length;

if (height !== 32 || rows.some((row) => row.length !== width)) {
  throw new Error('the Missionary must be 32 by 32');
}

const raw = Buffer.concat(
  rows.map((row) =>
    Buffer.concat([
      Buffer.from([0]),
      ...[...row].map((cell) => {
        if (!(cell in palette)) {
          throw new Error(`no colour for ${cell}`);
        }

        const colour = palette[cell];

        return Buffer.from(colour === null ? [0, 0, 0, 0] : [...colour, 255]);
      }),
    ])
  )
);

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;

  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }

  return c >>> 0;
});

const crc = (buffer) => {
  let c = 0xffffffff;

  for (const byte of buffer) {
    c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8);
  }

  return (c ^ 0xffffffff) >>> 0;
};

const chunk = (type, data) => {
  const length = Buffer.alloc(4),
    sum = Buffer.alloc(4),
    body = Buffer.concat([Buffer.from(type, 'ascii'), data]);

  length.writeUInt32BE(data.length);
  sum.writeUInt32BE(crc(body));

  return Buffer.concat([length, body, sum]);
};

const header = Buffer.alloc(13);

header.writeUInt32BE(width, 0);
header.writeUInt32BE(height, 4);
header.writeUInt8(8, 8); // bit depth
header.writeUInt8(6, 9); // RGBA

fs.writeFileSync(
  path.join(__dirname, '..', 'art', 'missionary.png'),
  Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', zlib.deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ])
);
