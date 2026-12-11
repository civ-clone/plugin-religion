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
    extensions = (load as unknown as { extensions: { [ext: string]: unknown } })
      .extensions;
  let icons: {
    religionIconName: (religion: string) => string | undefined;
    religionSprites: () => { [name: string]: string };
  };

  // The icons as the page has them: each image by its file, from the package's root, as a bundler gives its URL. The
  //  stub, and the modules loaded through it, go afterwards, so nothing after this test gets them.
  const loaded = (): string[] =>
      Object.keys(load.cache).filter(
        (file) =>
          file.endsWith('.png') || file === path.join(root, 'religionIcons.ts')
      ),
    previous = extensions['.png'];

  before((): void => {
    extensions['.png'] = (module: { exports: unknown }, file: string): void => {
      module.exports = {
        __esModule: true,
        default: path.relative(root, file).split(path.sep).join('/'),
      };
    };
    icons = load('./religionIcons');
  });

  after((): void => {
    loaded().forEach((file) => delete load.cache[file]);

    if (previous === undefined) {
      delete extensions['.png'];
    } else {
      extensions['.png'] = previous;
    }
  });

  Object.keys(religions).forEach((religion) => {
    const name = religion.toLowerCase(),
      file = path.join(root, 'art', 'religion', `${name}.png`);

    it(`draws ${religion}’s, 11 by 11, within the disc it’s drawn on, and gives it to the badge`, (): void => {
      const rows = readSprite(file),
        drawn = rows.flatMap((row, y) =>
          row.flatMap((pixel, x): [number, number][] =>
            pixel[3] > 0 ? [[x, y]] : []
          )
        );

      expect([rows[0].length, rows.length]).to.deep.equal([11, 11]);
      expect(drawn).not.to.deep.equal([]);
      // Inside the disc, round as it is: each pixel's centre within five pixels of the middle, as the icons are drawn,
      //  so a pixel's corner reaches about 5.7.
      expect(
        drawn.filter(([x, y]) => Math.hypot(x - 5, y - 5) > 5)
      ).to.deep.equal([]);
      expect(icons.religionIconName(religion)).to.equal(`religion/${name}`);
      expect(icons.religionSprites()[`religion/${name}`]).to.equal(
        `art/religion/${name}.png`
      );
    });
  });

  it('gives an icon for each of the world’s religions, and none for another', (): void => {
    expect(Object.keys(icons.religionSprites()).sort()).to.deep.equal(
      Object.keys(religions)
        .map((religion) => `religion/${religion.toLowerCase()}`)
        .sort()
    );
    expect(icons.religionIconName('NoSuchReligion')).to.equal(undefined);
  });

  it('gives them to every pack, and to Civilization’s imported set', (): void => {
    expect(page).to.match(
      /pluginArt, 'religion-icons', \{\s*packs: \['civ1-pixelart', 'hex-pixelart', 'iso-pixelart', 'civ1'\],\s*sprites: religionSprites\(\),/
    );
  });
});
