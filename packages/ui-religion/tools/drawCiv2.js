// Draws this package's sprites for Civilization II's imported set, as its own are drawn: units 64 by 48, tiles 64 by 32, and icons 10 by 10 on the map and 14 by 14 in the screens,
//  shaded with the grain its art has (`shading.js`). Original art, drawn here in code, MIT licensed with the package;
//  nothing is taken from the game's. Run it with node from anywhere; it writes `art/civ2`, and, from the same drawings
//  made finer (`fine.js`), `art/civ3` for Civilization III's: units 128 by 104, and a tile 128 by 64.
const fs = require('fs'),
  path = require('path');
const { Art } = require('./shading'),
  FineArt = require('./fine');
// Cloth: lit from the left, with folds down it.
const cloth =
  (folds, base = 0.78, fall = 0.55) =>
  (u, y) =>
    base - u * fall + Math.sin(u * Math.PI * 2 * folds + y * 0.06) * 0.2;

const draw = (set, Canvas) => {
  const out = path.join(__dirname, '..', 'art', set),
    f = (n) => path.join(out, n + '.png');
  fs.mkdirSync(out, { recursive: true });
{
  // The Missionary: a friar in a brown habit, with a book and a staff.
  const a = new Canvas(64, 48);
  a.poly(
    [
      [27, 23],
      [37, 23],
      [40, 42],
      [24, 42],
    ],
    'brown',
    cloth(2.5, 0.95, 0.75),
    0.07
  );
  a.poly(
    [
      [27, 15.5],
      [36, 15.5],
      [38, 24],
      [26, 24],
    ],
    'brown',
    cloth(1, 0.95, 0.7),
    0.07
  );
  // the sleeve that holds the staff, and the one that holds the book
  a.poly(
    [
      [27, 15.5],
      [29, 19],
      [24, 27],
      [21, 25],
      [23, 19],
    ],
    'brown',
    (u) => 0.98 - u * 0.55,
    0.06
  );
  a.poly(
    [
      [36, 15.5],
      [40, 20],
      [40, 26],
      [34, 28],
      [33, 25],
      [36, 22],
    ],
    'brown',
    (u) => 0.72 - u * 0.55,
    0.06
  );
  a.ell(31.5, 16, 5, 2.2, 'brown', (u, v) => 0.6 - u * 0.35 - v * 0.2, 0.05);
  a.ell(31.5, 11, 3.4, 4.4, 'skin', (u, v) => 0.82 - u * 0.42 - v * 0.12, 0.03);
  // a ring of hair, and a short beard
  a.rows(
    28,
    6,
    {
      h: '#3b2307',
      H: '#774717',
      s: '#f7cbaf',
      t: '#ebb38f',
      k: '#2b1b00',
      e: '#ffffff',
    },
    [
      '..sst..',
      '.Hssth.',
      'Hhsttth',
      'Hh...hh',
      'hhkskhH',
      'H.....h',
      '.......',
      '.HkkHh.',
      '..HHh..',
    ]
  );
  // belt and cord
  a.line(27, 24, 37, 24, ['#fff3cf', '#c7b797', '#978367']);
  a.line(30, 25, 30, 34, ['#fff3cf', '#c7b797', '#fff3cf', '#978367']);
  a.px(31, 34, '#c7b797').px(29, 35, '#fff3cf').px(30, 35, '#978367');
  // the book
  a.poly(
    [
      [31, 20],
      [37, 21],
      [37, 27],
      [31, 26],
    ],
    'red',
    (u) => 0.98 - u * 0.5,
    0.04
  );
  a.line(31, 26, 36, 27, '#fff3cf');
  a.px(33, 22, '#fbe700')
    .px(34, 22, '#f3b707')
    .px(33, 23, '#f3b707')
    .px(34, 24, '#bf972f')
    .px(33, 24, '#fbe700');
  a.px(36, 26, '#ebb38f')
    .px(36, 25, '#f7cbaf')
    .px(37, 25, '#cf9773')
    .px(37, 26, '#c76f2b');
  // the staff, and the hand on it
  a.line(21, 9, 21, 43, [
    '#9f731f',
    '#6b3f13',
    '#8b5f17',
    '#4b2b0b',
    '#774717',
    '#4b2b0b',
  ]);
  a.line(22, 10, 22, 42, '#2b1b00');
  a.px(21, 8, '#af8327').px(22, 9, '#6b3f13');
  a.rows(20, 23, { a: '#f7cbaf', b: '#ebb38f', c: '#c76f2b' }, [
    'ab.',
    'abc',
    '.bc',
  ]);
  a.rows(27, 41, { a: '#cf9773', b: '#a75f23', k: '#2b1b00' }, [
    'aab.aab',
    'kkkkkkkk',
  ]);
  a.shadow(30, 43, 11, 2);
  a.standing();
  a.save(f('missionary'));
}
{
  // The Great Prophet: an old man, white-bearded, a blue mantle over white, a crook in one hand and the other raised.
  const a = new Canvas(64, 48);
  a.poly(
    [
      [28, 16],
      [36, 16],
      [38, 42],
      [25, 42],
    ],
    'white',
    cloth(1.5, 0.85, 0.7),
    0.06
  );
  // the mantle, open down the front
  a.poly(
    [
      [28, 15],
      [30, 16],
      [30, 27],
      [29, 41],
      [25, 41],
      [26, 27],
    ],
    'blue',
    cloth(1.2, 0.95, 0.6),
    0.06
  );
  a.poly(
    [
      [33, 16],
      [36, 15],
      [37.5, 27],
      [39, 41],
      [35.5, 41],
      [34.5, 27],
    ],
    'blue',
    cloth(1.2, 0.7, 0.6),
    0.06
  );
  a.line(29, 17, 29, 27, ['#fbe700', '#bf972f']);
  a.line(34, 17, 35, 27, ['#f3b707', '#9f731f']);
  a.line(28, 28, 28, 40, ['#ef9f07', '#9f731f']);
  a.line(36, 28, 36, 40, ['#bf972f', '#774717']);
  // the arm with the crook, and the raised arm
  a.poly(
    [
      [27, 15],
      [28, 20],
      [23, 27],
      [20, 24],
      [23, 18],
    ],
    'blue',
    (u) => 1 - u * 0.6,
    0.05
  );
  a.poly(
    [
      [36, 15],
      [38, 20],
      [45, 14],
      [44, 9],
      [41, 10],
      [39, 14],
    ],
    'blue',
    (u, y) => 0.85 - u * 0.35 - (y - 9) * 0.03,
    0.05
  );
  a.rows(41, 5, { a: '#f7cbaf', b: '#ebb38f', c: '#c76f2b' }, [
    '.a.a.',
    '.abac',
    '.bbbc',
    '..bb.',
    '..bc.',
  ]);
  a.line(41, 10, 44, 9, ['#ffff00', '#ef9f07']);
  // head, long white hair and beard
  a.ell(32, 10.5, 4, 4.8, 'white', (u, v) => 0.95 - u * 0.4 - v * 0.15, 0.05);
  a.rows(
    29,
    8,
    {
      a: '#f7cbaf',
      b: '#ebb38f',
      c: '#cf9773',
      k: '#3b2307',
      w: '#ffffff',
      g: '#b7b7b7',
    },
    ['.aabb.', '.wabg.', '.kabkc', '.aacb.', 'wwcwgg']
  );
  a.poly(
    [
      [28.5, 12],
      [35.5, 12],
      [34.5, 18],
      [32, 22],
      [30, 18],
    ],
    'white',
    (u, y) => 1.02 - u * 0.42 - (y % 3 === 0 ? 0.12 : 0),
    0.05
  );
  a.line(31, 13, 33, 13, '#975b57');
  a.line(27, 26, 37, 26, ['#ffff00', '#fbe700', '#ef9f07', '#bf972f']);
  a.line(28, 27, 36, 27, ['#bf972f', '#774717']);
  a.line(25, 40, 39, 40, ['#e7e7e7', '#b7b7b7', '#979797']);
  // the crook
  a.line(20, 8, 20, 43, [
    '#af8327',
    '#8b5f17',
    '#9f731f',
    '#6b3f13',
    '#8b5f17',
    '#4b2b0b',
  ]);
  a.line(21, 10, 21, 42, '#2b1b00');
  a.rows(15, 3, { a: '#bf972f', b: '#9f731f', c: '#4b2b0b' }, [
    '..aab.',
    '.ab.cb',
    '.b...b',
    '.bc..b',
    '.....b',
  ]);
  a.rows(19, 22, { a: '#f7cbaf', b: '#ebb38f', c: '#c76f2b' }, [
    'ab.',
    'abc',
    '.bc',
  ]);
  a.rows(27, 41, { a: '#cf9773', b: '#a75f23', k: '#2b1b00' }, [
    'aab.aab',
    'kkkk.kkkk',
  ]);
  a.shadow(30, 43, 12, 2);
  a.standing();
  a.save(f('greatprophet'));
}
{
  // The Inquisitor: a robed figure in black with a white scapular and a broad hat, a torch in one hand and a book in the
  //  other.
  const a = new Canvas(64, 48);
  a.poly(
    [
      [27, 17],
      [37, 17],
      [41, 42],
      [24, 42],
    ],
    'dark',
    cloth(2.5, 0.95, 0.6),
    0.06
  );
  // the scapular, down the front
  a.poly(
    [
      [30, 17],
      [34, 17],
      [35, 41],
      [30, 41],
    ],
    'white',
    cloth(0.8, 0.95, 0.5),
    0.05
  );
  // the arm with the torch, and the one with the book
  a.poly(
    [
      [27, 17],
      [29, 21],
      [24, 27],
      [20, 24],
      [23, 19],
    ],
    'dark',
    (u) => 0.98 - u * 0.5,
    0.05
  );
  a.poly(
    [
      [36, 17],
      [40, 21],
      [40, 28],
      [35, 29],
      [34, 26],
      [36, 23],
    ],
    'dark',
    (u) => 0.8 - u * 0.5,
    0.05
  );
  a.line(26, 27, 38, 27, ['#ff4f3f', '#c71f0f', '#8b0f07']);
  a.line(26, 28, 38, 28, ['#c71f0f', '#8b0f07', '#5b0700']);
  a.ell(32, 12.5, 3.3, 4.2, 'skin', (u, v) => 0.8 - u * 0.42 - v * 0.12, 0.03);
  a.rows(30, 12, { k: '#2b1b00', c: '#a75f23' }, ['k.k.', '....', '.cc.']);
  // the hat: its crown, its band and its broad brim
  a.poly(
    [
      [29, 4],
      [35, 4],
      [36, 9],
      [28, 9],
    ],
    'dark',
    (u) => 0.95 - u * 0.6,
    0.05
  );
  a.line(28, 8, 36, 8, ['#ff4f3f', '#c71f0f', '#8b0f07']);
  a.ell(32, 9.8, 8, 1.7, 'dark', (u, v) => 0.9 - u * 0.5 - v * 0.3, 0.05);
  // the book
  a.poly(
    [
      [34, 22],
      [40, 23],
      [40, 30],
      [34, 29],
    ],
    'red',
    (u) => 0.98 - u * 0.5,
    0.04
  );
  a.line(34, 29, 39, 30, '#fff3cf');
  a.px(39, 27, '#ebb38f').px(39, 28, '#cf9773').px(40, 27, '#c76f2b');
  // the torch, its flame, and the hand on it
  a.line(21, 13, 21, 31, ['#9f731f', '#6b3f13', '#8b5f17', '#4b2b0b']);
  a.line(22, 13, 22, 30, '#2b1b00');
  a.line(20, 13, 23, 13, ['#bf972f', '#4b2b0b']);
  a.rows(19, 5, { r: '#c74f0f', o: '#ef9f07', y: '#ffff00', w: '#ffffff' }, [
    '..r..',
    '..or.',
    '.royr',
    '.oyyo',
    'royyo',
    'oywyo',
    'oywyo',
    '.oyo.',
  ]);
  a.rows(20, 23, { a: '#f7cbaf', b: '#ebb38f', c: '#c76f2b' }, [
    'ab.',
    'abc',
    '.bc',
  ]);
  a.rows(27, 41, { a: '#6b3f13', b: '#4b2b0b', k: '#2b1b00' }, [
    'aab.aab',
    'kkkkkkkk',
  ]);
  a.shadow(30, 43, 11, 2);
  a.standing();
  a.save(f('inquisitor'));
}
{
  // A Holy Site: a small domed shrine in a paved court.
  const a = new Canvas(64, 32);
  a.poly(
    [
      [32, 17],
      [52, 25],
      [32, 31],
      [12, 25],
    ],
    'cream',
    (u, y, x) => 0.72 - u * 0.25 + ((x + y * 2) % 6 === 0 ? -0.2 : 0),
    0.07
  );
  a.poly(
    [
      [23, 15],
      [41, 15],
      [41, 26],
      [23, 26],
    ],
    'white',
    (u) => 1 - u * 0.65,
    0.05
  );
  for (const x of [25, 29, 34, 38]) a.line(x, 17, x, 25, '#4b4b4b');
  a.poly(
    [
      [30, 18],
      [34, 18],
      [34, 26],
      [30, 26],
    ],
    'dark',
    () => 0.2,
    0.1
  );
  a.line(22, 15, 41, 15, ['#ffffff', '#b7b7b7', '#7b7b7b']);
  a.line(22, 26, 41, 26, ['#e7e7e7', '#979797', '#5b5b5b']);
  a.ell(32, 14.5, 7.5, 7.5, 'gold', (u, v) => 0.5 - u * 0.42 - v * 0.2, 0.05);
  a.poly(
    [
      [23, 15],
      [41, 15],
      [41, 18],
      [23, 18],
    ],
    'white',
    (u) => 1 - u * 0.65,
    0.04
  );
  a.poly(
    [
      [24, 18],
      [40, 18],
      [40, 26],
      [24, 26],
    ],
    'white',
    (u, y, x) => (x % 4 < 1 ? 0.25 : 1 - u * 0.6),
    0.05
  );
  a.poly(
    [
      [30, 19],
      [34, 19],
      [34, 26],
      [30, 26],
    ],
    'dark',
    () => 0.2,
    0.1
  );
  a.line(32, 3, 32, 7, ['#fbe700', '#9f731f']);
  a.diamond();
  a.save(f('holysite'));
}
};
draw('civ2', Art);
draw('civ3', FineArt);
// Its icons, which Civilization III's screens have none of a size for: they use the interface's own.
const f = (n) => path.join(__dirname, '..', 'art', 'civ2', n + '.png');
const FAITH = {
  k: '#2b1b00',
  y: '#ffff00',
  o: '#eb830b',
  w: '#ffffff',
  l: '#b7dff7',
  p: '#7f8bd7',
  b: '#f3b707',
  B: '#9f731f',
};
{
  // Faith, 10 by 10: a candle in a brass holder.
  const a = new Art(10, 10);
  a.rows(0, 0, FAITH, [
    '....kk....',
    '...koyk...',
    '...koyk...',
    '....kk....',
    '..kwwlpk..',
    '..kwwlpk..',
    '..kwwlpk..',
    '.kkwwlpkk.',
    '.kbbbbBBk.',
    '..kkkkkk..',
  ]);
  a.save(f('faith'));
}
{
  // And for the screens, 14 by 14.
  const a = new Art(14, 14);
  a.rows(0, 0, FAITH, [
    '......kk......',
    '.....kyok.....',
    '....koyyok....',
    '....kowyok....',
    '.....kook.....',
    '......kk......',
    '....kwwlpk....',
    '....kwwlpk....',
    '....kwwlpk....',
    '....kwwlpk....',
    '....kwwlpk....',
    '..kkkwwlpkkk..',
    '.kbbbbbbbBBBk.',
    '..kkkkkkkkkk..',
  ]);
  a.save(f('faith-screen'));
}
