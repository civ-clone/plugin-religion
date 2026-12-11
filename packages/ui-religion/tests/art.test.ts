import * as fs from 'fs';
import * as path from 'path';
import { createRequire } from 'module';
import { expect } from 'chai';

type Shape = { shape: string; width: number; height: number };
type Frame = {
  dir: string;
  tile: Shape;
  unit: { width: number; height: number };
};

// The package, from the repository's root, where the tests run: a test here may run as an ES module, which has no
//  `require` or `__dirname` of its own.
const root = path.join(process.cwd(), 'packages', 'ui-religion'),
  load = createRequire(path.join(root, 'package.json'));

const { frames, inside, onUnit } = load('./tools/frames') as {
    frames: { [pack: string]: Frame };
    inside: (shape: Shape, x: number, y: number) => boolean;
    onUnit: (frame: Frame, x: number, y: number) => boolean;
  },
  readSprite = load('./tools/readSprite') as (file: string) => number[][][];

const page = fs.readFileSync(path.join(root, 'page.ts'), 'utf8'),
  // Each sprite of a pack's, by its name in the pack, its file's name, and what it's drawn the size of.
  sprites = [
    ['units/missionary', 'missionary', 'unit'],
    ['units/greatprophet', 'greatprophet', 'unit'],
    ['improvements/holysite', 'holysite', 'tile'],
  ] as const;

// Where `file` is drawn: each drawn pixel's place.
const drawnIn = (file: string): [number, number][] =>
  readSprite(file).flatMap((row, y) =>
    row.flatMap((pixel, x): [number, number][] =>
      pixel[3] > 0 ? [[x, y]] : []
    )
  );

describe('the religion’s map art', (): void => {
  Object.entries(frames).forEach(([pack, frame]) => {
    const fileOf = (name: string): string =>
      path.join(root, 'art', frame.dir, `${name}.png`);

    it(`has each sprite for ${pack}, the size of its tile or its units`, (): void => {
      sprites.forEach(([, name, size]) => {
        const file = fileOf(name),
          { width, height } = frame[size],
          rows = readSprite(file);

        expect([rows[0].length, rows.length], file).to.deep.equal([
          width,
          height,
        ]);
        expect(drawnIn(file), file).not.to.deep.equal([]);
      });
    });

    it(`draws the Holy Site nothing outside ${pack}'s tile, so it never paints over a neighbouring square`, (): void => {
      expect(
        drawnIn(fileOf('holysite')).filter(
          ([x, y]) => !inside(frame.tile, x, y)
        )
      ).to.deep.equal([]);
    });

    it(`stands ${pack}'s units on its badge, in the owner-colour keys the pack recolours to each player's`, (): void => {
      const badge = (load('./tools/badges') as { [pack: string]: string[] })[
          pack
        ],
        light = [0x60, 0xe0, 0x64],
        dark = [0x2c, 0x78, 0x00],
        is = (pixel: number[], key: number[]): boolean =>
          key.every((channel, i) => pixel[i] === channel);

      ['missionary', 'greatprophet'].forEach((name) => {
        const rows = readSprite(fileOf(name)),
          figure: [number, number][] = [],
          // The badge's border is in the dark key, and its face in the light one or the figure's shadow in the dark;
          //  the key colours are nowhere else, and nothing of the badge is left out.
          wrong = rows.flatMap((row, y) =>
            row.flatMap((pixel, x): string[] => {
              const cell = badge[y][x],
                key = is(pixel, light) || is(pixel, dark);

              if (pixel[3] > 0 && !key) {
                figure.push([x, y]);
              }

              return (cell === 'a' && key && !is(pixel, dark)) ||
                (cell === '.' && key) ||
                (cell !== '.' && pixel[3] === 0)
                ? [`${x},${y}`]
                : [];
            })
          );

        expect(wrong, name).to.deep.equal([]);
        // The figure is there, standing where the pack's own stand: its feet on the badge's lowest rows.
        expect(figure.length, name).to.be.above(100);
        expect(Math.max(...figure.map(([, y]) => y)), name).to.equal(
          frame.unit.dy + 29
        );
      });
    });

    it(`draws ${pack}'s units nowhere the pack draws none of its own, so they never paint over a neighbouring tile`, (): void => {
      ['missionary', 'greatprophet'].forEach((name) =>
        expect(
          drawnIn(fileOf(name)).filter(([x, y]) => !onUnit(frame, x, y)),
          name
        ).to.deep.equal([])
      );
    });

    it(`gives ${pack} each sprite, by the name the pack draws it by`, (): void => {
      // The pack's sprites, as page.ts lists them, and where it imports each from.
      const listed = page.match(new RegExp(`'${pack}': \\{([^}]*)\\}`))?.[1],
        images = Object.fromEntries(
          [...(listed ?? '').matchAll(/'([\w/]+)': (\w+),/g)].map(
            ([, name, image]) => [name, image]
          )
        );

      expect(Object.keys(images).sort()).to.deep.equal(
        sprites.map(([name]) => name).sort()
      );

      sprites.forEach(([name, file]) =>
        expect(page).to.contain(
          `import ${images[name]} from './art/${
            frame.dir === '' ? '' : `${frame.dir}/`
          }${file}.png';`
        )
      );
    });
  });

  it('gives every pack the faith icon, the interface’s, which the packs share', (): void => {
    expect(page).to.contain("sprites: { 'city/faith': faith, ...sprites }");
    expect(readSprite(path.join(root, 'art', 'faith.png')).length).to.equal(14);
  });
});

describe('the religions’ icons', (): void => {
  const religions = load('./religions.json') as { [religion: string]: string },
    icons = fs.readFileSync(path.join(root, 'religionIcons.ts'), 'utf8');

  Object.keys(religions).forEach((religion) => {
    const file = path.join(
      root,
      'art',
      'religion',
      `${religion.toLowerCase()}.png`
    );

    it(`draws ${religion}’s, 11 by 11, within the disc it’s drawn on, and gives it to the badge`, (): void => {
      const rows = readSprite(file),
        drawn = rows.flatMap((row, y) =>
          row.flatMap((pixel, x): [number, number][] =>
            pixel[3] > 0 ? [[x, y]] : []
          )
        );

      expect([rows[0].length, rows.length]).to.deep.equal([11, 11]);
      expect(drawn).not.to.deep.equal([]);
      // Clear of the disc's edge, which rings a holy city's: within five pixels of the middle.
      expect(
        drawn.filter(([x, y]) => Math.hypot(x - 5, y - 5) > 5)
      ).to.deep.equal([]);
      expect(icons).to.contain(
        `import ${religion.toLowerCase()} from './art/religion/${religion.toLowerCase()}.png';`
      );
      expect(icons).to.contain(`${religion}: ${religion.toLowerCase()},`);
    });
  });

  it('gives them to every pack, and to Civilization’s imported set', (): void => {
    expect(page).to.match(
      /pluginArt, 'religion-icons', \{\s*packs: \['civ1-pixelart', 'hex-pixelart', 'iso-pixelart', 'civ1'\],\s*sprites: religionSprites\(\),/
    );
  });
});
