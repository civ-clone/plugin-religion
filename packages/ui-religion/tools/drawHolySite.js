// Draws the Holy Site's map sprite for the square pixel-art pack (32 by 32), `art/holysite.png`: original art, made by
//  this script, MIT licensed with the package. A small domed shrine of pale stone with a gold finial and a dark
//  doorway, on a stepped platform, with a ring of standing stones round it. No faith's symbol, as any religion's Holy
//  Site looks the same. Open elsewhere, so the terrain shows round it, as the pack's mine does.
//
//   node tools/drawHolySite.js
const path = require('path');
const writeSprite = require('./writeSprite');

const palette = {
  '.': null,
  k: [0x1a, 0x14, 0x10], // outline
  s: [0xe4, 0xdc, 0xc6], // stone
  S: [0xb0, 0xa4, 0x8a], // stone shade
  d: [0x7a, 0x6e, 0x5a], // stone in deep shade
  y: [0xf8, 0xc8, 0x30], // gold
  Y: [0xd0, 0x90, 0x18], // gold shade
  o: [0x2a, 0x20, 0x18], // doorway
  g: [0x9a, 0x94, 0x88], // standing stone
  G: [0x66, 0x60, 0x58], // standing stone shade
};

// Each row is drawn from its first column; the rest of the 32 is open.
const rows = [
  '',
  '',
  '',
  '               kk',
  '              kyYk',
  '              kyYk',
  '               kk',
  '             kkyYkk',
  '           kkssssSSkk',
  '          ksssssssSSSk',
  '         kssssssssSSSSk',
  '         kssssssssSSSSk',
  '        kkkkkkkkkkkkkkkk',
  '  kk     ksSkssssksSSk     kk',
  ' kgGk    ksSkskkskdSSk    kgGk',
  ' kgGk    ksSkkookkdSSk    kgGk',
  ' kgGk    ksSkoooodkSSk    kgGk',
  ' kgGk    ksSkoooodkSSk    kgGk',
  ' kkkk    ksSkoooodkSSk    kkkk',
  '        kkkkkkkkkkkkkkkk',
  '       ksssssssssssSSSSk',
  '   kk kkkkkkkkkkkkkkkkkkk kk',
  '  kgGkksssssssssssssSSSSkkgGk',
  '  kgGkkkkkkkkkkkkkkkkkkkkkgGk',
  '  kkkk                   kkkk',
  '        kk          kk',
  '       kgGk        kgGk',
  '       kgGk        kgGk',
  '       kkkk        kkkk',
  '',
  '',
  '',
].map((row) => row.padEnd(32, '.').replace(/ /g, '.'));

writeSprite(
  path.join(__dirname, '..', 'art', 'holysite.png'),
  palette,
  rows,
  32
);
