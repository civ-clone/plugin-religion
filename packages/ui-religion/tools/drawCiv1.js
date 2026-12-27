// Draws this package's sprites for Civilization's imported set, as its own are drawn: units 15 by 15 on their owner's box, tiles 16 by 16 and icons 7 by 7, in flat
//  colours. Original art, drawn here a letter a pixel, MIT licensed with the package; nothing is taken from the game's.
//  Run it with node from anywhere; it writes `art/civ1`.
const fs = require('fs'),
  path = require('path'),
  write = require('./writeSprite');
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
// The colours, by letter; the second part are the land's.
const P = Object.fromEntries(
  Object.entries({
    k: '#000000',
    d: '#4c4c4c',
    g: '#88888c',
    w: '#e8e8e8',
    b: '#8c5828',
    s: '#c89860',
    r: '#802014',
    B: '#304cb0',
    t: '#00a8a8',
    c: '#0ce0e8',
    y: '#fcfc94',
    G: '#2c7800',
    L: '#60e064',
    p: '#788cfc',
    // the land's
    n: '#202020',
    e: '#343434',
    f: '#606060',
    h: '#a4a4a4',
    H: '#d0d0d0',
    m: '#587020',
    M: '#709030',
    l: '#6cb054',
    o: '#547c18',
    j: '#184400',
    i: '#606cc8',
    O: '#e07820',
    R: '#b04818',
    q: '#5c2010',
    z: '#bcb454',
    P: '#d86088',
    u: '#9048a8',
  }).map(([a, b]) => [a, hex(b)])
);
P['.'] = null;
const out = path.join(__dirname, '..', 'art', 'civ1');
fs.mkdirSync(out, { recursive: true });
const put = (name, rows, w, h = w) =>
  write(path.join(out, name + '.png'), P, rows, w, h);
// A figure, 13 by 13 (its last row the ground's), on the box a unit stands on.
const unit = (name, rows) =>
  put(
    name,
    [
      'w' + 'G'.repeat(14),
      ...rows.map((r) => 'w' + r.replace(/\./g, 'L') + 'G'),
      'w'.repeat(15),
    ],
    15
  );
unit('missionary', [
  '.....bbb.....',
  '....bsssb....',
  '....bkskb..s.',
  '....bsssb..b.',
  '....kbbbk.sb.',
  '...bbbkbbbsb.',
  '...bwwkwwb.b.',
  '...swwkwws.b.',
  '....bbbbb..b.',
  '....yyyyy..b.',
  '....bkbbb..b.',
  '....bkbbb..b.',
  'bbbksskssdbbb',
]);
unit('greatprophet', [
  '.bbb..www....',
  '.b.b.wwwww...',
  '...b.wsssw...',
  '...b.wkskw...',
  '...b.wsssw.s.',
  '...b.wwwww.s.',
  '...srrwwwrrr.',
  '...srrwwwrr..',
  '...b.rrwrr...',
  '...b.yyyyy...',
  '...b.rrkrr...',
  '...b.rrkrr...',
  'bbbbksskssdbb',
]);
unit('inquisitor', [
  '.y....rrr....',
  '.y....ddd....',
  'yOy.ddddddd..',
  '.b...kskk....',
  '.b...ssss....',
  '.b.dddwwddd..',
  '.sddddwwdddd.',
  '.b.dddwwdrrd.',
  '.b..ddwwdrrs.',
  '....rrrrr....',
  '....ddwwd....',
  '...dddwwdd...',
  'bbbbksskssdbb',
]);
put(
  'faith',
  ['...k...', '..kyk..', '..kyk..', '.kwwgk.', '.kwwgk.', '.kwwgk.', '.kyyyk.'],
  7
);
put(
  'holysite',
  [
    '................',
    '.......y........',
    '.......y........',
    '.......k........',
    '......www.......',
    '.....wwwhg......',
    '....wwwwhgg.....',
    '...wwwwwhggg....',
    '..kkkkkkkkkkk...',
    '...wgwkkwgwg....',
    '...wgwkkwgwg....',
    '...wgwkkwgwg....',
    '..wwwwwwwwwgg...',
    '.hhhhhhhhhhhgg..',
    '................',
    '................',
  ],
  16
);
