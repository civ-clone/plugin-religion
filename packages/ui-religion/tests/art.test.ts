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

const { frames, inside } = load('./tools/frames') as {
    frames: { [pack: string]: Frame };
    inside: (shape: Shape, x: number, y: number) => boolean;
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
        keys: { [cell: string]: number[] } = {
          b: [0x60, 0xe0, 0x64],
          a: [0x2c, 0x78, 0x00],
        };

      ['missionary', 'greatprophet'].forEach((name) => {
        const rows = readSprite(fileOf(name)),
          // Each of the badge's pixels the figure doesn't cover is in its key; the figure's own are in neither key.
          wrong = rows.flatMap((row, y) =>
            row.flatMap((pixel, x): string[] => {
              const key = keys[badge[y][x]],
                isKey = Object.values(keys).some((value) =>
                  value.every((channel, i) => pixel[i] === channel)
                );

              return (key &&
                isKey &&
                !key.every((channel, i) => pixel[i] === channel)) ||
                (!key && isKey) ||
                (key && pixel[3] === 0)
                ? [`${x},${y}`]
                : [];
            })
          );

        expect(wrong, name).to.deep.equal([]);
      });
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
