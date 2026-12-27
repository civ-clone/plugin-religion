#!/usr/bin/env node
// Plays Religion in a checkout of civ-clone/web-renderer, as a player who installs it would (#1825):
//
//   node integration/run.js <web-renderer checkout>
//
// It copies each of `packages/*` into the checkout's `node_modules/@civ-clone/`, regenerates the checkout's plugin list, so the add-on is found as any installed one is, and plays each scenario of
// `play.ts` as a process of its own. The checkout must be installed (`pnpm install`); nothing of it is committed.

const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const webRenderer = path.resolve(process.argv[2] ?? '');

if (!fs.existsSync(path.join(webRenderer, 'buildPluginList.js'))) {
  process.stderr.write(
    'usage: node integration/run.js <web-renderer checkout>\n'
  );
  process.exit(2);
}

const here = path.resolve(__dirname, '..'),
  PACKAGES = fs
    .readdirSync(path.join(here, 'packages'))
    .filter((name) =>
      fs.existsSync(path.join(here, 'packages', name, 'package.json'))
    ),
  installedIn = (name) =>
    path.join(webRenderer, 'node_modules', '@civ-clone', name),
  installed = installedIn('religion');

// Real directories, not links: their imports must resolve from the checkout's `node_modules`, so the game has one
//  copy of each engine and UI package.
// Each run's copy is the packages as they are now: a file an earlier run copied that they no longer have (a compiled
//  `page.js` since dropped) is taken out, file by file, or the build would take it.
const filesIn = (directory) =>
  fs.existsSync(directory)
    ? fs
        .readdirSync(directory, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) =>
          path.relative(directory, path.join(entry.parentPath, entry.name))
        )
    : [];

PACKAGES.forEach((name) => {
  // A link would be written through, into whatever it points at. One to a release pnpm installed (web-renderer pins
  //  Religion itself, civ-clone/web-renderer#1969) is only the link that's taken out, so the copy goes in its place and
  //  the store is untouched; `pnpm install --force` puts it back. Any other link (a linked checkout) is left to be dealt
  //  with by hand.
  if (
    fs.existsSync(installedIn(name)) &&
    fs.lstatSync(installedIn(name)).isSymbolicLink() &&
    fs.realpathSync(installedIn(name)).split(path.sep).includes('.pnpm')
  ) {
    fs.unlinkSync(installedIn(name));
  }

  if (
    fs.existsSync(installedIn(name)) &&
    fs.lstatSync(installedIn(name)).isSymbolicLink()
  ) {
    process.stderr.write(
      `${installedIn(
        name
      )} is a link: install the checkout's packages over it by hand, or use another checkout.\n`
    );
    process.exit(2);
  }

  const source = path.join(here, 'packages', name),
    target = installedIn(name),
    copied = (file) => !file.split(path.sep).includes('tests'),
    wanted = new Set(filesIn(source).filter(copied));

  filesIn(target)
    .filter((file) => !wanted.has(file))
    .forEach((file) => fs.unlinkSync(path.join(target, file)));

  wanted.forEach((file) => {
    fs.mkdirSync(path.dirname(path.join(target, file)), { recursive: true });
    fs.copyFileSync(path.join(source, file), path.join(target, file));
  });
});

['buildPluginList.js', 'buildTranslationList.js'].forEach((script) =>
  execFileSync(process.execPath, [script], {
    cwd: webRenderer,
    stdio: 'ignore',
  })
);

// A UI package imports only what web-renderer's packages export, each as a peer (its own suite, which checks every
//  installed outside UI package), and the packages' ranges match the checkout's.
const packagesCheck = (() => {
  try {
    return execFileSync('npm', ['run', '--silent', 'test:packages'], {
      cwd: webRenderer,
      encoding: 'utf8',
    });
  } catch (error) {
    return (error.stdout || '') + (error.stderr || '');
  }
})();

const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'religion-')),
  bundle = path.join(directory, 'play.js');

// Beside the installed package, so that the driver's imports resolve from the checkout, as the plugin's do: one copy
//  of each module.
const driver = path.join(installed, '.integration', 'play.ts');

fs.mkdirSync(path.dirname(driver), { recursive: true });
fs.copyFileSync(path.join(__dirname, 'play.ts'), driver);

require(path.join(webRenderer, 'node_modules', 'esbuild')).buildSync({
  entryPoints: [driver],
  bundle: true,
  keepNames: true,
  platform: 'node',
  format: 'cjs',
  target: 'node18',
  outfile: bundle,
  logLevel: 'error',
  alias: { 'web-renderer': webRenderer },
});

// The page part's belief links, in web-renderer's test DOM (`page.ts`), bundled as the driver is.
const pageDriver = path.join(installed, '.integration', 'page.ts'),
  pageBundle = path.join(directory, 'page.js');

fs.copyFileSync(path.join(__dirname, 'page.ts'), pageDriver);

require(path.join(webRenderer, 'node_modules', 'esbuild')).buildSync({
  entryPoints: [pageDriver],
  bundle: true,
  keepNames: true,
  platform: 'node',
  format: 'cjs',
  target: 'node18',
  outfile: pageBundle,
  logLevel: 'error',
  alias: { 'web-renderer': webRenderer },
  // The test DOM's canvas is optional, and the add-on's art is drawn by the page, never here.
  external: ['canvas'],
  loader: { '.png': 'dataurl', '.svg': 'text' },
});

const pageParts = JSON.parse(
  execFileSync(process.execPath, [pageBundle], {
    cwd: webRenderer,
    encoding: 'utf8',
  })
    .trim()
    .split('\n')
    .slice(-1)[0]
);

const play = (scenario, file, env = {}) => {
  const output = execFileSync(process.execPath, [bundle, scenario, file], {
    cwd: webRenderer,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    env: { ...process.env, ...env },
  });

  return JSON.parse(output.trim().split('\n').slice(-1)[0]);
};

const plainFile = path.join(directory, 'plain.json'),
  tickedFile = path.join(directory, 'ticked.json'),
  plain = play('plain', plainFile),
  ticked = play('ticked', tickedFile),
  loaded = play('load', tickedFile),
  loadedPlain = play('load', plainFile),
  missing = play('load-missing', tickedFile),
  missingPlain = play('load-missing', plainFile),
  // As a person, founding from what the page is sent after another player has founded.
  asPerson = play('page', path.join(directory, 'page.json'));

const NOTHING = { missionary: false, rules: 0 },
  { religion } = ticked,
  founders = religion.founded.map(({ founder }) => founder);

// Every other set the add-on is offered for, played with it ticked: "addable to any rules". Its classes meeting
//  another set's of the same name would throw as they registered.
const otherSets = plain.offeredFor
  .filter((set) => set !== ticked.set)
  .map((set) => [
    set,
    play('ticked', path.join(directory, `${set}.json`), {
      RELIGION_SET: set,
    }),
  ]);

// Every game played with it ticked.
const played = [ticked, ...otherSets.map(([, report]) => report)];

// Turns a Great Prophet born has had to reach a city and spread its religion.
const SETTLED_TURNS = 25;

// The report without what isn't saved: the purchases made in this process, which a save doesn't count.
// What the game itself keeps: not what this run counted of it.
const unsaved = ({ bought, seated, ...saved }) => saved;

const checks = [
  ['the add-on is offered', plain.offered.includes('religion'), true],
  ['the page part’s belief links can be drawn', pageParts.error ?? null, null],
  [
    'a Missionary’s religion is on the map, in its details and on its orders’ buttons, and nothing is for a unit with none',
    pageParts.unit,
    {
      text: 'Taoism',
      flag: 'Taoism',
      drawn: 3,
      initial: 'T',
      row: { label: 'Religion', value: 'Taoism' },
      none: [
        [null, null],
        [null, null],
      ],
      labels: [
        'Spread Taoism',
        'Enhance Taoism',
        'Extinguish the holy city of Taoism',
      ],
      removes: ['Remove Islam', 'Remove Islam and Taoism'],
      keys: {
        R: ['SpreadReligion', 'RemoveHeresy'],
        X: ['ExtinguishReligion'],
      },
    },
  ],
  [
    'the founding window sends the religion and beliefs checked, by its button and by Enter on a choice, and says so where only one religion is left',
    pageParts.windows && {
      byButton: pageParts.windows.byButton,
      byEnter: pageParts.windows.byEnter,
      last: /the last of the world’s religions/.test(
        pageParts.windows.last ?? ''
      ),
    },
    {
      byButton: [
        {
          name: 'ReligionOffered',
          id: 'offer',
          religion: 'Taoism',
          chosen: ['MotherShrineBelief', 'FieldBlessingsBelief'],
        },
      ],
      byEnter: [
        {
          name: 'ReligionOffered',
          id: 'offer',
          religion: 'Shinto',
          chosen: ['AlmsBowlsBelief', 'FieldBlessingsBelief'],
        },
      ],
      last: true,
    },
  ],
  [
    'every window offering beliefs answers once to Enter on a choice, in each interface, and not to one held down',
    pageParts.entered,
    Object.fromEntries(
      ['modern', 'classic'].map((ui) => [
        ui,
        {
          PantheonOffered: [0, ['PantheonOffered', 'HearthSpiritsBelief']],
          ReligionOffered: [
            0,
            ['ReligionOffered', ['AlmsBowlsBelief', 'FieldBlessingsBelief']],
          ],
          ReligionEnhancementOffered: [
            0,
            [
              'ReligionEnhancementOffered',
              ['FieldBlessingsBelief', 'FervourBelief'],
            ],
          ],
        },
      ])
    ),
  ],
  [
    'the Shrine and the Gathering Hall have pages, the second’s with its price and what it gathers',
    pageParts.buildingPages,
    [true, true, true],
  ],
  [
    'each thing a city can buy with faith is offered, and asked about, with the article its name needs',
    pageParts.purchases,
    [
      [
        'Buy a Missionary for 100 faith',
        'Buy a Missionary here for 100 faith?',
      ],
      [
        'Buy an Inquisitor for 100 faith',
        'Buy an Inquisitor here for 100 faith?',
      ],
    ],
  ],
  [
    'a belief’s link goes where its name goes in the line, in the translation’s order',
    pageParts.order,
    {
      city: ['Belief: ', '[Alms Bowls]'],
      first: ['[Alms Bowls]', ' is held'],
    },
  ],
  [
    'a belief with an entry is a button whose tooltip, shown on focus, says what it does and that it opens the entry, and which a click closes',
    [
      pageParts.linked?.tag,
      pageParts.linked?.focused?.length,
      pageParts.linked?.focused?.[0],
      pageParts.linked?.focused?.[2],
      pageParts.linked?.clicked,
    ],
    [
      'BUTTON',
      3,
      'Alms Bowls',
      'Open the Civilopedia entry for Alms Bowls',
      null,
    ],
  ],
  [
    'one with no entry is its name alone, reached by Tab, with what it does and nothing about an entry',
    [
      pageParts.unlinked?.tag,
      pageParts.unlinked?.tabindex,
      pageParts.unlinked?.rows?.length,
    ],
    ['SPAN', '0', 2],
  ],
  [
    'the Religion report puts a link in each belief’s place, each told apart by where it is',
    pageParts.report && {
      placesLeft: pageParts.report.placesLeft,
      names: pageParts.report.names,
    },
    {
      placesLeft: 0,
      names: [
        [
          'SPAN',
          'Hearth Spirits',
          'religion-report-belief:pantheon:HearthSpiritsBelief',
        ],
        [
          'BUTTON',
          'Alms Bowls',
          'religion-report-belief:religion:AlmsBowlsBelief',
        ],
        [
          'SPAN',
          'Field Blessings',
          'religion-report-belief:religion:FieldBlessingsBelief',
        ],
        [
          'BUTTON',
          'Alms Bowls',
          'religion-report-belief:world-Shinto:AlmsBowlsBelief',
        ],
        [
          'SPAN',
          'Field Blessings',
          'religion-report-belief:world-Shinto:FieldBlessingsBelief',
        ],
        [
          'SPAN',
          'Temple Lands',
          'religion-report-belief:world-Taoism:TempleLandsBelief',
        ],
      ],
    },
  ],
  [
    'the Religion report’s world religions are in the reports’ table, each founder named as the other reports name a people, one not met as an unknown civilization, and the player’s own marked',
    // The player has no cities in it, so their own religion's count is their cities following it now: none.
    pageParts.report?.world,
    [
      ['Shinto', 'Japanese', '0', true],
      ['Taoism', 'an unknown civilization', '1', false],
    ],
  ],
  [
    'each belief has a Civilopedia entry of its own kind, linking to its pantheon or religion, faith, and the buildings and units its text names',
    Object.entries(ticked.civilopedia ?? {}).filter(
      ([name, { listed, kind, ownKind, links }]) =>
        listed !== 1 ||
        kind !== `${ownKind}Belief` ||
        !links.includes(ownKind === 'pantheon' ? 'Pantheon' : 'Religion') ||
        !links.includes('Faith') ||
        (name === 'OpenDoorsBelief' && !links.includes('Temple')) ||
        (name === 'GatheringHallsBelief' && !links.includes('GatheringHall'))
    ),
    [],
  ],
  [
    'and there are beliefs of every kind',
    [
      ...new Set(
        Object.values(ticked.civilopedia ?? {}).map(({ kind }) => kind)
      ),
    ].sort(),
    ['enhancerBelief', 'followerBelief', 'founderBelief', 'pantheonBelief'],
  ],
  [
    'each unit a Wonder gives has a page its name opens, the Great Prophet’s leading to what it does, in every set',
    [ticked, ...otherSets.map(([, report]) => report)].map(
      ({ unitsGiven }) => unitsGiven
    ),
    [ticked, ...otherSets].map(() => ({
      GreatProphet: {
        kind: 'unit',
        links: ['Religion', 'Faith', 'HolySite', 'HagiaSophia'],
      },
      Missionary: 'built',
    })),
  ],
  ['unticked, a game has nothing of it', plain.present, NOTHING],
  [
    'and saves nothing of it',
    // Other add-ons on by default (Civilizations) may be named: only this one mustn't be.
    [(plain.addOns ?? []).includes('religion'), plain.inManifest, plain.saved],
    [false, null, []],
  ],
  [
    'ticked, its unit and rules are in the game',
    [ticked.present.missionary, ticked.present.rules > 0],
    [true, true],
  ],
  ['the barbarians found no religion', religion.barbarianFounders, 0],
  [
    // Not whose they are now: a city that changes hands without a capture, in a civil war, keeps its Shrine.
    'Shrines are built',
    religion.shrines.length > 0,
    true,
  ],
  [
    'a city on Auto ranks a Shrine where it is wanted, during the game and at its end, and offers none where it is built',
    [
      ticked.shrineSamples.wanted > 0,
      ticked.shrineSamples.mismatched,
      religion.shrineRanking.filter(
        ({ offered, ranked, wanted }) =>
          ranked !== wanted || (wanted && !offered)
      ).length,
    ],
    [true, 0, 0],
  ],
  [
    // In any set, as with what else takes a religion founded early enough: when the first comes is luck.
    'Missionaries are bought with faith, and only by players who founded a religion',
    [
      played.some(({ religion }) =>
        religion.bought.some(({ item }) => item === 'Missionary')
      ),
      played.every(({ religion }) =>
        religion.bought
          .filter(({ item }) => item === 'Missionary')
          .every(({ player }) =>
            religion.founded.some(({ founder }) => founder === player)
          )
      ),
    ],
    [true, true],
  ],
  [
    'each religion holds a founder belief and one or two follower beliefs, an enhancer at most, and no two the same',
    [
      religion.founded.every(({ religion: founded }) => {
        const kinds = religion.heldBeliefs
          .filter((held) => held.religion === founded)
          .map(({ kind }) => kind);
        const count = (kind) => kinds.filter((held) => held === kind).length;

        return (
          count('founder') === 1 &&
          count('follower') >= 1 &&
          count('follower') <= 2 &&
          count('enhancer') <= 1
        );
      }),
      new Set(religion.heldBeliefs.map(({ belief }) => belief)).size ===
        religion.heldBeliefs.length,
    ],
    [true, true],
  ],
  [
    'computer players found pantheons, each on a belief no other holds, and the barbarians none',
    [
      religion.pantheons.length > 0,
      new Set(religion.pantheons.map(({ belief }) => belief)).size ===
        religion.pantheons.length,
      religion.barbarianPantheons,
    ],
    [true, true, 0],
  ],
  [
    "a city destroyed keeps no religion's records",
    religion.destroyedCityRecords,
    0,
  ],
  // Faith comes from Shrines, Temples, Cathedrals, Wonders and cities following a religion, not from every city: a
  //  player who has built none may have none yet. Someone has gathered it, as everything else here needs it.
  [
    'players gather faith: someone has some, or has spent it founding a religion or a pantheon',
    Object.values(religion.faith).some((faith) => faith > 0) ||
      religion.founded.length > 0 ||
      religion.pantheons.length > 0,
    true,
  ],
  // Where there's one standing at the save, it gathers faith: each source's own, counted from each city's yields.
  [
    'Shrines, Temples and cities following a religion gather faith, where any stand at the save',
    ['shrines', 'temples', 'following'].map((what) => {
      const { faith, ...standing } = ticked.faithBySource,
        source = {
          shrines: 'religion:shrine',
          temples: 'religion:temple',
          following: 'religion:following',
        }[what];

      return standing[what] === 0 || (faith[source] ?? 0) > 0;
    }),
    [true, true, true],
  ],
  [
    // Its holy city is its founder's oldest city, as `found` has it (the unit tests).
    'computer players found religions, each one, each a different religion',
    [
      religion.founded.length > 0,
      new Set(founders).size === founders.length,
      new Set(religion.founded.map(({ religion }) => religion)).size ===
        religion.founded.length,
    ],
    [true, true, true],
  ],
  [
    'no more religions than half the players holding a city, rounded up, and one, as each is founded',
    ticked.counted.overCap,
    0,
  ],
  // Not that it keeps it: a holy city can be won over later, as in Civilization V.
  [
    'each holy city follows its religion as it is founded',
    ticked.counted.unconverted,
    [],
  ],
  [
    'religions spread from city to city: more cities follow one than were founded in, in some set',
    played.some(
      ({ majorities, religion }) =>
        Object.values(majorities).filter((name) => name !== null).length >
        religion.founded.length
    ),
    true,
  ],
  [
    // In any set: whether one game this long founds soon enough for a Missionary to arrive is luck.
    'computer players build Missionaries and spread with them, each spread the religion it carries, at its strength, and one a page could ask for',
    [
      played.some(({ counted }) => counted.spreads > 0),
      ...['misspread', 'unaskable'].map((kind) =>
        played.map(({ counted }) => counted[kind])
      ),
    ],
    [true, played.map(() => 0), played.map(() => 0)],
  ],
  [
    'a Missionary spreads as often as it may at most, a Great Prophet too, and each is used up by its last',
    ticked.counted.overspent,
    0,
  ],
  [
    // Whether a game this long has a city worth one, and a founder with the faith, is luck: the label says how many.
    `an Inquisitor leaves no other religion in the city it removes them from, and nobody spreads one where another’s stands (${played.reduce(
      (sum, { inquisitors }) => sum + inquisitors.bought,
      0
    )} bought, ${played.reduce(
      (sum, { inquisitors }) => sum + inquisitors.removals,
      0
    )} used)`,
    played.map(({ inquisitors }) => [
      inquisitors.left,
      inquisitors.spreadsPast,
    ]),
    played.map(() => [0, 0]),
  ],
  [
    // Not that one is born: a founder's faith may not reach a prophet's in the turns played, as they spend it. Nor that
    //  every one spreads: one may be killed, or have no city left on its land to spread to.
    `no Great Prophet idles for ${SETTLED_TURNS} turns with a city on its land to spread to`,
    ticked.prophets
      .filter(
        ({ alive, born, spreads, targets }) =>
          alive &&
          spreads === 0 &&
          targets > 0 &&
          ticked.turnsPlayed - born >= SETTLED_TURNS
      )
      .map(({ born }) => born),
    [],
  ],
  [
    // By neighbours or by Missionaries: now that neighbours' pressure fades, whether one wins a city over in a game
    //  this long is luck (the rules' tests show it can).
    'cities are won over, and each change of religion is told to the rules',
    [
      played.some(({ counted }) => counted.byNeighbours + counted.spreads > 0),
      played.some(({ counted }) => counted.majorityChanges > 0),
    ],
    [true, true],
  ],
  [
    'its save names the add-on and holds its state',
    [
      ticked.addOns,
      ticked.inManifest !== null,
      [
        'base-yield-faith:stores',
        'core-religion:founded',
        'core-religion:pressure',
        'core-religion:majorities',
        ...(religion.pantheons.length > 0 ? ['core-religion:pantheons'] : []),
        ...(religion.heldBeliefs.length > 0
          ? ['core-religion:held-beliefs']
          : []),
        ...(religion.enhanced.length > 0 ? ['core-religion:enhancements'] : []),
        // Who has said "Not now" to founding, so a load doesn't ask them again.
        'religion:founding-asked',
        // Only while a Missionary has one spread left: an empty registry isn't saved.
        ...(religion.extinguished.length > 0
          ? ['religion:extinguished-holy-cities']
          : []),
        ...(religion.spreadsUsed.length > 0
          ? ['religion:missionary-spreads']
          : []),
        // What Missionaries have spread, which lasts.
        ...(ticked.counted.spreads > 0 ? ['religion:lasting-pressure'] : []),
        // The cities that have followed a religion other than as its holy city: an empty registry isn't saved.
        ...(religion.converted.length > 0 ? ['religion:converted'] : []),
      ].every((name) => ticked.saved.includes(name)),
    ],
    [['religion'], true, true],
  ],
  [
    'the game names its UI package, for the page to start',
    ticked.uiPackages,
    ['@civ-clone/ui-religion'],
  ],
  [
    'whose imports of the renderer are of what it exports, as peers',
    /^PASS packages/m.test(packagesCheck) ||
      packagesCheck.trim().split('\n').slice(-12).join('\n'),
    true,
  ],
  [
    'no worker errors',
    [plain.workerErrors, ticked.workerErrors, loaded.workerErrors],
    [[], [], []],
  ],
  [
    'no computer player leaves the question of founding unanswered, which would end its turn early',
    [
      ticked.unanswered,
      loaded.unanswered,
      ...otherSets.map(([, report]) => report.unanswered),
    ],
    [[], [], ...otherSets.map(() => [])],
  ],
  [
    "no Missionary, Great Prophet or Inquisitor fails to act or uses up a computer player's turn, in any set",
    [
      ...ticked.aiFailures,
      ...loaded.aiFailures,
      ...otherSets.flatMap(([, report]) => report.aiFailures),
    ].filter(
      (failure) =>
        failure.endsWith(' Missionary') ||
        failure.endsWith(' GreatProphet') ||
        failure.endsWith(' Inquisitor')
    ),
    [],
  ],
  ['a save made with it loads with it', loaded.failure, null],
  [
    'with its religions, faith, pressure and Missionaries as they were',
    unsaved(loaded.atLoad),
    unsaved(religion),
  ],
  [
    // A player born later (in a civil war, or a barbarian) has a store of their own. Whether a city changes religion in
    //  the five turns is luck: the label says how many did, so a pass with none says so.
    `and plays on for five turns: the same religions, one store a player, and each change of religion told from what the city followed (${
      loaded.changedAfterLoad === 0
        ? 'no change, so not exercised'
        : `${loaded.changedAfterLoad} changes`
    })`,
    [
      loaded.playedOn,
      loaded.later.founded.slice(0, religion.founded.length),
      Object.keys(religion.faith).every((id) => id in loaded.later.faith),
      Object.values(loaded.later.stores).every((count) => count === 1),
      loaded.retold,
    ],
    [true, religion.founded, true, true, 0],
  ],
  [
    // Civ2's sets choose a hut's outcome their own way, not from what the rules offer, so they have no faith in them.
    //  Whether a hut in the game gave faith is luck, so a hut is opened by each unit at the end as well.
    'a hut holds faith as one more of what it gives, wherever its set picks among what huts offer, and gives it',
    [
      [ticked, ...otherSets.map(([, report]) => report)]
        .filter(({ counted }) => counted.hutsOffering > 0)
        .every(({ counted }) => counted.hutsWithoutFaith === 0),
      (ticked.hutProbe?.faith ?? 0) > 0,
      [ticked, ...otherSets.map(([, report]) => report)]
        .map(({ hutProbe }) => hutProbe ?? {})
        .some((probe) => 'no faith' in probe || 'wrong amount' in probe),
    ],
    [true, true, false],
  ],
  [
    'it is offered for other sets too, and they are played',
    otherSets.length > 0,
    true,
  ],
  ...otherSets.map(([set, report]) => [
    `on ${set} too, pantheons or religions are founded, each spread is at its strength, and there are no worker errors`,
    [
      report.present.missionary,
      // A pantheon at least: when a set's first religion comes is luck in a game this long, as it is in Civ1's.
      report.religion.founded.length + report.religion.pantheons.length > 0,
      // Not that a city is won over: with no faith of a city's own and pressure that fades, a game this long may found
      //  its first religion late enough that none is yet. The checks above ask it of some set.
      report.counted.misspread,
      report.workerErrors,
    ],
    [true, true, 0, []],
  ]),
  [
    // Each offer is made afresh once another player has founded: the page has only a reference to it, so it sends the
    //  offer's id from the action's own key.
    'a person founds a pantheon and a religion from what the page is sent, after another player has founded',
    [asPerson.pantheonFounded, asPerson.religionFounded, asPerson.workerErrors],
    [true, true, []],
  ],
  [
    'the first time, each is a question the person must answer, sent to the page with nothing it cannot follow; not now leaves it beside End Turn, and nothing is asked again',
    [
      asPerson.asked,
      asPerson.sent,
      asPerson.afterDeclining,
      asPerson.stillAsked,
    ],
    [
      [true, true],
      {
        pantheonQuestion: true,
        religionQuestion: true,
        standingBefore: false,
        pantheon: true,
        dangling: [],
      },
      false,
      [],
    ],
  ],
  [
    "the page is sent the person's Religion report: their pantheon and religion, founded, among the world's",
    asPerson.religionReport,
    {
      pantheon: true,
      pantheonRefusal: 'founded',
      foundingRefusal: 'founded',
      own: 1,
      religions: 2,
      founders: true,
    },
  ],
  [
    'a founding the offer does not hold is refused, and the person told so, in words the page has',
    asPerson.refusedNotice,
    true,
  ],
  [
    'a person chooses which religion to found, from every one not yet founded, and one already founded is refused',
    asPerson.religionChoice,
    { offered: true, many: true, refusedFounded: true, founded: true },
  ],
  [
    'a Great Prophet in the holy city sets out to enhance the religion, and the person enhances it from the question the page is sent, which names the religion and holds nothing the page cannot follow, using it up',
    asPerson.enhancement,
    {
      offered: true,
      sent: true,
      dangling: [],
      named: true,
      chosen: true,
      enhanced: true,
      prophetUsed: true,
    },
  ],
  [
    'the page is sent what each city can buy with faith, each by its id, and the person buys a Missionary by it',
    asPerson.purchase,
    { sent: true, spent: true, made: true },
  ],
  [
    "each question is sent with its offer's id under its own key, the offer standing now, which the page sends back",
    asPerson.offerKeys,
    [true, true],
  ],
  [
    // Refused for the add-on it names, not for any other reason.
    'a save made with it is refused without it, naming it',
    // As the renderer refuses it ("There is no "religion" add-on here"), or the engine ("Save needs plugins that are not
    //  loaded: @civ-clone/religion"); the message itself where it's anything else.
    typeof missing.failure === 'string' &&
    (/"religion" add-on/.test(missing.failure) ||
      /not loaded: .*@civ-clone\/religion\b/.test(missing.failure))
      ? true
      : missing.failure,
    true,
  ],
  [
    'a save made without it is unaffected, with it installed or not',
    [loadedPlain.failure, loadedPlain.present, missingPlain.failure],
    [null, NOTHING, null],
  ],
];

let failed = 0;

checks.forEach(([label, actual, expected]) => {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);

  failed += ok ? 0 : 1;

  process.stdout.write(
    `${ok ? '  ok  ' : '  FAIL'} ${label}${
      ok
        ? ''
        : `: ${JSON.stringify(actual)} (expected ${JSON.stringify(expected)})`
    }\n`
  );
});

process.stdout.write(
  `\n${failed === 0 ? 'PASS' : 'FAIL'} religion in web-renderer (${
    checks.length - failed
  }/${checks.length}; ${religion.founded
    .map(({ religion, turn }) => `${religion} on turn ${turn}`)
    .join(', ')}; first pantheon on turn ${Math.min(
    ...religion.pantheons.map(({ turn }) => turn)
  )}; ${ticked.counted.spreads} spreads; ${
    ticked.counted.byNeighbours
  } won over by neighbours or growth; ${ticked.counted.hutFaith} of ${
    ticked.counted.hutsOffering
  } huts gave faith; ${
    Object.values(ticked.majorities).filter((name) => name !== null).length
  } of ${Object.keys(ticked.majorities).length} cities following)\n`
);
process.exit(failed === 0 ? 0 : 1);
