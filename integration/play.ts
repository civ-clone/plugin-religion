// One game, as a worker plays it, for `run.js`: a set with Religion installed, through the worker's own receivers as
//  the page drives them. Each scenario is a process of its own, as each game is a worker: plugins can't be unloaded.
//
//   plain <file>         the add-on installed and not ticked: play, save
//   ticked <file>        ticked: play, save
//   load <file>          load <file>, play on, report
//   load-missing <file>  load <file> in a worker that doesn't have the add-on
//   page <file>          ticked, as a person: found from what the page is sent, after another player has (<file> unused)
//
// RELIGION_SET names the set (the default's otherwise), RELIGION_TURNS how long to play.
import { readFileSync, writeFileSync } from 'fs';
import Game from '@civ-clone/ui-worker-client/Game';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { instance as engine } from '@civ-clone/core-engine/Engine';
import { extensionNamed } from '@civ-clone/core-game/Extension';
import SimpleAIClient from '@civ-clone/simple-ai-client/SimpleAIClient';
import pluginSets from 'web-renderer/src/js/pluginSets';
import { pluginsFrom } from '@civ-clone/ui-worker-client/Plugins';
import { typeNameOf } from '@civ-clone/core-data-object/DataObject';
import { ReligionState, stateOf } from '@civ-clone/religion/lib/state';
import { missionaryTargets } from '@civ-clone/religion/lib/targets';
import GreatProphet from '@civ-clone/religion/GreatProphet';
import { kindOf } from '@civ-clone/core-religion/Belief';
import { SHRINE_FROM_SIZE } from '@civ-clone/religion/numbers';
import rankBuildItems from '@civ-clone/core-city-build/lib/rankBuildItems';
import Shrine from '@civ-clone/religion/Shrine';
import { contributedCivilopedia } from '@civ-clone/ui-worker-client/contributions';
import {
  pantheonBeliefs,
  religionBeliefs,
} from '@civ-clone/core-religion/BeliefRegistry';

// Each purchase with faith that went through, by its player: the page's and the computer players' alike.
const bought: { player: string; item: string }[] = [],
  buy = ReligionState.prototype.buy;

ReligionState.prototype.buy = function (
  this: ReligionState,
  ...args: Parameters<ReligionState['buy']>
): ReturnType<ReligionState['buy']> {
  const unit = buy.apply(this, args);

  if (unit !== null) {
    bought.push({
      player: String(args[0].id()),
      item: typeNameOf(args[1].item() as never),
    });
  }

  return unit;
};

const [scenario, file] = process.argv.slice(2) as [string, string],
  TURNS = Number(process.env.RELIGION_TURNS ?? 120),
  SET = process.env.RELIGION_SET ?? pluginSets.default;

let turns = 0;

const SEATS = [
  { kind: 'human' },
  { kind: 'computer' },
  { kind: 'computer' },
  { kind: 'computer' },
];

// What happened, counted once the add-on is in the game: importing it any sooner would put its rules in a game that
//  doesn't have it.
const counted = {
  // Great Prophets born.
  prophetsBorn: 0,
  spreads: 0,
  // Of them, a Great Prophet's.
  prophetSpreads: 0,
  majorityChanges: 0,
  // Cities won over to a religion other than by founding or a Missionary: at the start of a turn, by their neighbours'
  //  pressure, or by growing or shrinking. Not a city left following none, nor a holy city back to its own.
  byNeighbours: 0,
  // Missionaries that spread more often than they can, or weren't used up by their last.
  overspent: 0,
  // Religions founded while the world had more than half its players holding a city, rounded up (the barbarians not
  //  counted), and one: counted here as each is founded, not from the add-on's own count.
  overCap: 0,
  // Spreads a page couldn't ask for: the renderer's worker finds an order among the unit's actions towards the tile
  //  the order is aimed at, so one there must spread to the same city.
  unaskable: 0,
  // Spreads that didn't add exactly the Missionary's pressure for the religion it carries to the city it stood in.
  misspread: 0,
  // Religions whose holy city didn't follow them as they were founded.
  unconverted: [] as string[],
  // The orders to remove other religions given and those extinguishing a holy city, the religions
  //  left in a city by the first, and spreads in a city an Inquisitor of another religion guards.
  removals: 0,
  extinguishings: 0,
  heresiesLeft: 0,
  spreadsPast: 0,
  // Huts that offered anything, and of them, those that didn't offer faith among it; and huts that gave faith.
  hutsOffering: 0,
  hutsWithoutFaith: 0,
  hutFaith: 0,
};

// How often each Great Prophet spread its religion.
const prophetSpreads = new Map<unknown, number>();

// The computer players' units that couldn't act, or turns that ran out of actions, by the unit's class: the set's AI
//  logs them and carries on, so they would otherwise go unseen.
const aiFailures: string[] = [];

for (const [method, what] of [
  ['actionFailed', 'failed'],
  ['actionLimitReached', 'ran out of actions at'],
] as const) {
  const original = (SimpleAIClient.prototype as any)[method];

  (SimpleAIClient.prototype as any)[method] = function (
    this: unknown,
    action: any,
    ...rest: unknown[]
  ) {
    const item = action?.value?.();

    aiFailures.push(
      `${what} ${item ? typeNameOf(item.constructor as never) : action?.id?.()}`
    );

    return original.call(this, action, ...rest);
  };
}

// A turn ends at the first mandatory action no strategy answers: the question of founding a pantheon or a religion,
//  left so, would end a computer player's turn before its units and cities had acted. Each such, by its class.
const unanswered: string[] = [];

{
  const original = (SimpleAIClient.prototype as any).unhandledAction;

  (SimpleAIClient.prototype as any).unhandledAction = function (
    this: unknown,
    action: any,
    ...rest: unknown[]
  ) {
    const name = typeNameOf(action.constructor as never);

    if (name === 'PantheonOffered' || name === 'ReligionOffered') {
      unanswered.push(name);
    }

    return original?.call(this, action, ...rest);
  };
}

const count = async (): Promise<void> => {
  const { SpreadReligion } = await import(
      '@civ-clone/core-religion/SpreadReligion'
    ),
    { PRESSURE_PER_CITIZEN } = await import('@civ-clone/religion/numbers'),
    { majority } = await import('@civ-clone/core-religion/followers'),
    { default: MajorityChanged } = await import(
      '@civ-clone/core-religion/Rules/MajorityChanged'
    ),
    { default: Effect } = await import('@civ-clone/core-rule/Effect'),
    { default: Founded } = await import(
      '@civ-clone/core-religion/Rules/Founded'
    ),
    perform = SpreadReligion.prototype.perform,
    spreadsBy = new Map<unknown, number>();

  let spreading = false;

  defaultGame.rules.register(
    new Founded(
      'religion-integration:religion/founded/converted',
      new Effect((founded: any): void => {
        const holyCity = founded.holyCity(),
          holding = defaultGame.players
            .entries()
            .filter(
              (player) =>
                typeNameOf(player.civilization().constructor as never) !==
                  'Barbarian' &&
                defaultGame.cities
                  .getByPlayer(player)
                  .some((city) => !city.destroyed())
            ).length;

        if (
          registry('core-religion:founded').length >
          Math.ceil(holding / 2) + 1
        ) {
          counted.overCap++;
        }

        if (
          majority(
            registry('core-religion:pressure').filter(
              (pressure) => pressure.city() === holyCity
            ),
            defaultGame.cityGrowth.getByCity(holyCity).size(),
            PRESSURE_PER_CITIZEN
          ) !== founded
        ) {
          counted.unconverted.push(typeNameOf(founded.religion()));
        }
      })
    ),
    new MajorityChanged(
      'religion-integration:city/majority-changed/count',
      new Effect((city: any, before: any, after: any): void => {
        counted.majorityChanges++;

        if (!spreading && after !== null && after.holyCity() !== city) {
          counted.byNeighbours++;
        }
      })
    )
  );

  const { RemoveHeresy } = await import('@civ-clone/religion/RemoveHeresy'),
    { ExtinguishReligion } = await import(
      '@civ-clone/religion/ExtinguishReligion'
    ),
    remove = RemoveHeresy.prototype.perform,
    extinguish = ExtinguishReligion.prototype.perform;

  RemoveHeresy.prototype.perform = function (
    this: InstanceType<typeof RemoveHeresy>
  ) {
    remove.call(this);
    counted.removals++;
    counted.heresiesLeft += registry('core-religion:pressure').filter(
      (pressure) =>
        pressure.city() === this.city() &&
        pressure.religion() !== this.religion()
    ).length;
  };

  ExtinguishReligion.prototype.perform = function (
    this: InstanceType<typeof ExtinguishReligion>
  ) {
    extinguish.call(this);
    counted.extinguishings++;
  };

  SpreadReligion.prototype.perform = function (
    this: typeof SpreadReligion.prototype
  ) {
    const city = this.city(),
      religion = this.religion(),
      carried = stateOf(defaultGame)!.religionOfUnit(this.unit()),
      before = pressureOn(city, religion),
      lastingBefore = lastingOn(city, religion);

    if (
      !this.unit()
        .actions(this.to())
        .some(
          (action: unknown) =>
            action instanceof SpreadReligion && action.city() === city
        )
    ) {
      counted.unaskable++;
    }

    // As hard as its religion's beliefs and the city's have it (Burning Zeal, Chosen Voice, Watchful Elders), as the
    //  city follows before the spread.
    const spread = stateOf(defaultGame)!.spreadPressure(
      this.unit(),
      city,
      religion
    );

    // As many as its player may, worked out by the add-on before the spread: Wandering Teachers, Retold Tales, Prophets'
    //  Chorus and what the rules add.
    const allowed = stateOf(defaultGame)!.spreadsOf(this.unit());

    if (stateOf(defaultGame)!.guarded(city, religion)) {
      counted.spreadsPast++;
    }

    spreading = true;

    try {
      perform.call(this);
    } finally {
      spreading = false;
    }

    counted.spreads++;

    if (this.unit().constructor.name === 'GreatProphet') {
      counted.prophetSpreads++;
      prophetSpreads.set(
        this.unit(),
        (prophetSpreads.get(this.unit()) ?? 0) + 1
      );
    }

    const unit = this.unit(),
      used = (spreadsBy.get(unit) ?? 0) + 1;

    spreadsBy.set(unit, used);

    if (used > allowed || unit.destroyed() !== (used === allowed)) {
      counted.overspent++;
    }

    // What it spreads lasts, as the rest of the city's pressure doesn't.
    if (
      religion !== carried ||
      pressureOn(city, religion) - before !== spread ||
      lastingOn(city, religion) - lastingBefore !== spread
    ) {
      counted.misspread++;
    }
  };
};

// Whether the huts opened are the harness's own, at the end, which aren't counted.
let probingHuts = false;

// What each hut offers, and the faith huts give: imported here, not before the add-on is in the game.
const countHuts = async (): Promise<void> => {
  const { default: GoodyHut } = await import(
      '@civ-clone/core-goody-hut/GoodyHut'
    ),
    { FaithGoodyHut } = await import('@civ-clone/religion/GoodyHuts'),
    actions = GoodyHut.prototype.actions,
    perform = FaithGoodyHut.prototype.perform;

  GoodyHut.prototype.actions = function (
    this: InstanceType<typeof GoodyHut>,
    ...args: Parameters<typeof actions>
  ) {
    const offered = actions.apply(this, args);

    if (offered.length > 0 && !probingHuts) {
      counted.hutsOffering++;

      if (!offered.some((action) => action instanceof FaithGoodyHut)) {
        counted.hutsWithoutFaith++;
      }
    }

    return offered;
  };

  FaithGoodyHut.prototype.perform = function (
    this: InstanceType<typeof FaithGoodyHut>
  ) {
    if (!probingHuts) {
      counted.hutFaith++;
    }

    return perform.call(this);
  };
};

// The turn each Great Prophet was born on.
const prophetBirths = new Map<any, number>();

// Each Great Prophet born, as the birth rule makes it.
const buildProphet = GreatProphet.build;

GreatProphet.build = function (
  this: typeof GreatProphet,
  ...args: Parameters<typeof GreatProphet.build>
) {
  counted.prophetsBorn++;

  const prophet = buildProphet.apply(this, args);

  prophetBirths.set(prophet, turns);

  return prophet;
};

// Each city's Shrine as a city on Auto ranks what it can build: whether it can build one, and whether the ranking has
//  it. Only one large enough, with no Shrine yet, should.
const shrineRanking = (): {
  offered: boolean;
  ranked: boolean;
  wanted: boolean;
}[] =>
  defaultGame.cities
    .entries()
    .filter((city) => !city.destroyed())
    .map((city) => {
      const cityBuild = defaultGame.cityBuilds.getByCity(city),
        offered = cityBuild
          .available()
          .some((buildItem) => buildItem.item() === Shrine),
        ranked = rankBuildItems(cityBuild, defaultGame.rules).some(
          ({ buildItem }) => buildItem.item() === Shrine
        ),
        wanted =
          defaultGame.cityGrowth.getByCity(city).size() >= SHRINE_FROM_SIZE &&
          !defaultGame.cityImprovements
            .getByCity(city)
            .some((improvement) => improvement instanceof Shrine);

      return { offered, ranked, wanted };
    });

// The rankings every 10 turns, while cities still want Shrines: how many wanted one, and how many were ranked other
//  than they should be.
const shrineSamples = { wanted: 0, mismatched: 0 };

// How many turns each player started holding a city, by id: one born late may not have gathered faith yet.
const seated = new Map<string, number>();

// What a scenario does as a turn starts, before any player has it.
let onTurn: () => void = () => {};

engine.on('turn:start', (): void => {
  turns++;
  onTurn();

  if (turns % 10 === 0) {
    shrineRanking().forEach(({ offered, ranked, wanted }) => {
      shrineSamples.wanted += wanted ? 1 : 0;
      shrineSamples.mismatched +=
        ranked !== wanted || (wanted && !offered) ? 1 : 0;
    });
  }

  new Set(
    defaultGame.cities
      .entries()
      .filter((city) => !city.destroyed())
      .map((city) => String(city.player().id()))
  ).forEach((id) => seated.set(id, (seated.get(id) ?? 0) + 1));
});

const registry = (name: string): any[] => {
  const handle = extensionNamed(name);

  return handle === null
    ? []
    : (defaultGame.extension(handle) as any).entries();
};

const pressureOn = (city: any, religion: any): number =>
  registry('core-religion:pressure')
    .filter(
      (pressure) => pressure.city() === city && pressure.religion() === religion
    )
    .reduce((sum, pressure) => sum + pressure.value(), 0);

// How much of it lasts: what Missionaries and Great Prophets have spread there.
const lastingOn = (city: any, religion: any): number =>
  registry('religion:lasting-pressure')
    .filter(
      (lasting) => lasting.city() === city && lasting.religion() === religion
    )
    .reduce((sum, lasting) => sum + lasting.value(), 0);

// Told as the worker says a load has finished, before the game plays on from it: the automated person may act at
//  once, as buying a Missionary with their faith.
let onLoaded: (() => void) | null = null;

const receivers = new Map<string, (data: any, meta?: any) => void>(),
  // What listens for one answer: a person's choice from a list, which `page` answers with the first.
  onceReceivers = new Map<string, (data: any) => void>(),
  sent: { channel: string; data: any }[] = [],
  replies: { channel: string; data: any; id: number }[] = [],
  transport: any = {
    receive: (channel: string, handler: (data: any) => void) => {
      receivers.set(channel, handler);

      return () => {};
    },
    receiveOnce: (channel: string, handler: (data: any) => void) => {
      onceReceivers.set(channel, handler);

      return () => {};
    },
    reply: (channel: string, data: any, id: number) => {
      replies.push({ channel, data, id });
    },
    request: () => new Promise(() => {}),
    send: (channel: string, data: any) => {
      sent.push({ channel, data });

      if (
        channel === 'notification' &&
        typeof data === 'string' &&
        data.startsWith('loaded')
      ) {
        onLoaded?.();
      }

      // A person asked to choose from a list (a hut's gift, say) chooses the first, as the page would be answered.
      if (channel === 'chooseFromList' && scenario === 'page') {
        setTimeout(() => {
          const [choice] = data.choices();

          onceReceivers.get('chooseFromList')?.(choice?.id());
        }, 0);
      }
    },
  },
  until = async (done: () => boolean, tries = 60000): Promise<boolean> => {
    for (let i = 0; i < tries; i++) {
      if (done()) {
        return true;
      }

      await new Promise((resolve) => setTimeout(resolve, 10));
    }

    return false;
  },
  ask = async (channel: string, data: unknown): Promise<any> => {
    const id = 1000 + replies.length + sent.length;

    receivers.get(channel)!(data, { id });

    let answered: { data: any } | undefined, refused: any;

    await until(() => {
      answered = replies.find((candidate) => candidate.id === id);
      refused = sent.find(
        (candidate) =>
          candidate.channel === 'requestFailed' && candidate.data?.id === id
      );

      return answered !== undefined || refused !== undefined;
    });

    if (answered === undefined) {
      throw new Error(refused?.data?.message ?? `${channel} wasn't answered`);
    }

    return answered.data;
  },
  saved = (): any => {
    receivers.get('save')!({ name: 'religion' });

    const message = [...sent]
      .reverse()
      .find(({ channel }) => channel === 'saveGame');

    return message ? JSON.parse(message.data.data) : null;
  },
  loadFinished = (): boolean =>
    sent.some(
      ({ channel, data }) =>
        channel === 'loadFailed' ||
        (channel === 'notification' &&
          typeof data === 'string' &&
          data.startsWith('loaded'))
    ),
  loadFailure = (): string | null =>
    sent.find(({ channel }) => channel === 'loadFailed')?.data?.message ?? null,
  // What of the plugin is in this game.
  present = () => ({
    missionary: defaultGame.availableCityBuildItems
      .entries()
      .some((Item) => typeNameOf(Item) === 'Missionary'),
    rules: defaultGame.rules
      .entries()
      .filter((rule) => /^(religion|base-yield-faith):/.test(rule.id() ?? ''))
      .length,
  }),
  // The beliefs' Civilopedia entries, as the add-on's worker part lists them: each belief the game offers, by its
  //  name, with its entry's kind and what it links to, by their names.
  beliefEntries = () => {
    const entries = contributedCivilopedia(defaultGame),
      beliefs = [
        ...defaultGame.extension(pantheonBeliefs).entries(),
        ...defaultGame.extension(religionBeliefs).entries(),
      ];

    return Object.fromEntries(
      beliefs.map((belief) => {
        const listed = entries.filter(({ Item }) => Item === belief);

        return [
          belief.name,
          {
            listed: listed.length,
            kind: listed[0]?.kind ?? null,
            ownKind: defaultGame
              .extension(pantheonBeliefs)
              .entries()
              .includes(belief)
              ? 'pantheon'
              : kindOf(belief) ?? 'religion',
            links: (listed[0]?.links ?? []).map((Link) => Link.name),
          },
        ];
      })
    );
  },
  // The units Religion's Wonders say they give, each with what its Civilopedia page is: one the cities can build has
  //  one from the rules (`built`), any other only if the add-on lists it (its kind and links), and with neither (null)
  //  its class name would be shown.
  unitsGiven = () => {
    const entries = contributedCivilopedia(defaultGame),
      buildable = defaultGame.availableCityBuildItems.entries() as Function[];

    return Object.fromEntries(
      defaultGame.rules
        .entries()
        .flatMap((rule) => rule.descriptions())
        .filter(({ type }) => type === 'religion_free_units')
        .map((fields) => {
          const given = fields.unit as Function,
            listed = entries.find(({ Item }) => Item === given);

          return [
            given.name,
            buildable.includes(given)
              ? 'built'
              : listed === undefined
              ? null
              : {
                  kind: listed.kind,
                  links: (listed.links ?? []).map((Link) => Link.name),
                },
          ];
        })
    );
  },
  // The game's religion, as plain data: what a load must bring back as it was.
  religion = () => ({
    stores: registry('base-yield-faith:stores').reduce(
      (stores: { [player: string]: number }, store) => {
        const id = String(store.player().id());

        stores[id] = (stores[id] ?? 0) + 1;

        return stores;
      },
      {}
    ),
    majorities: registry('core-religion:majorities')
      .map(
        (record) =>
          `${record.city().id()} ${
            record.religion() === null
              ? null
              : typeNameOf(record.religion().religion())
          }`
      )
      .sort(),
    seated: Object.fromEntries(seated),
    faith: Object.fromEntries(
      registry('base-yield-faith:stores').map((store) => [
        String(store.player().id()),
        store.value(),
      ])
    ),
    founded: registry('core-religion:founded').map((founded) => ({
      religion: typeNameOf(founded.religion()),
      founder: String(founded.founder().id()),
      holyCity: String(founded.holyCity().id()),
      turn: founded.turn(),
    })),
    // Who has been asked whether to found a pantheon or a religion, and answered.
    asked: registry('religion:founding-asked')
      .map((asked) => `${asked.player().id()} ${asked.kind()}`)
      .sort(),
    // Each religion enhanced, by name.
    enhanced: registry('core-religion:enhancements').map((enhancement) =>
      typeNameOf(enhancement.religion().religion())
    ),
    heldBeliefs: registry('core-religion:held-beliefs').map((held) => ({
      religion: typeNameOf(held.religion().religion()),
      belief: typeNameOf(held.belief()),
      kind: kindOf(held.belief()),
    })),
    bought,
    shrines: defaultGame.cityImprovements
      .entries()
      .filter(
        (improvement) =>
          improvement.constructor.name === 'Shrine' && !improvement.destroyed()
      )
      .map((shrine) => String(shrine.city().player().id())),
    // Each city's Shrine as a city on Auto ranks what it can build: whether it can build one, and whether the ranking
    //  has it. Only one large enough, with no Shrine yet, should.
    shrineRanking: shrineRanking(),
    pantheons: registry('core-religion:pantheons').map((pantheon) => ({
      player: String(pantheon.player().id()),
      belief: typeNameOf(pantheon.belief()),
      turn: pantheon.turn(),
    })),
    // Pantheons the barbarians founded, which they can't.
    barbarianPantheons: registry('core-religion:pantheons').filter(
      (pantheon) =>
        typeNameOf(pantheon.player().civilization().constructor as never) ===
        'Barbarian'
    ).length,
    // Religions the barbarians founded, which they can't.
    barbarianFounders: registry('core-religion:founded').filter(
      (founded) =>
        typeNameOf(founded.founder().civilization().constructor as never) ===
        'Barbarian'
    ).length,
    // Pressures and majorities left for cities destroyed, which go with them.
    destroyedCityRecords: [
      ...registry('core-religion:pressure'),
      ...registry('core-religion:majorities'),
    ].filter((record) => record.city().destroyed()).length,
    pressures: registry('core-religion:pressure')
      .map(
        (pressure) =>
          `${pressure.city().id()} ${typeNameOf(
            pressure.religion().religion()
          )} ${pressure.value()}`
      )
      .sort(),
    missionaries: defaultGame.units
      .entries()
      .filter(
        (unit) =>
          ['Missionary', 'GreatProphet', 'Inquisitor'].includes(
            typeNameOf(unit.constructor as never)
          ) && !unit.destroyed()
      )
      .map((unit) => String(unit.id()))
      .sort(),
    // The religions with no holy city any more.
    extinguished: registry('religion:extinguished-holy-cities')
      .map((ended) => typeNameOf(ended.religion().religion()))
      .sort(),
    spreadsUsed: registry('religion:missionary-spreads')
      .map((spreads) => `${spreads.unit().id()} ${spreads.used()}`)
      .sort(),
    // Each city that has followed a religion other than as its holy city, once: Welcome Gifts and Convert Offerings
    //  give only the first time.
    converted: registry('religion:converted')
      .map(
        (converted) =>
          `${converted.city().id()} ${typeNameOf(
            converted.religion().religion()
          )}`
      )
      .sort(),
  }),
  // The faith every city standing gathers a turn, by where it comes from (`religion:shrine`, `religion:following`...),
  //  and what of it there is to gather it: Shrines, Temples and cities following a religion.
  faithBySource = (): {
    faith: { [source: string]: number };
    shrines: number;
    temples: number;
    following: number;
  } => {
    const cities = defaultGame.cities
        .entries()
        .filter((city) => !city.destroyed()),
      standing = (name: string): number =>
        defaultGame.cityImprovements
          .entries()
          .filter(
            (improvement) =>
              typeNameOf(improvement.constructor as never) === name &&
              !improvement.destroyed() &&
              !improvement.city().destroyed()
          ).length,
      state = stateOf(defaultGame)!,
      faith: { [source: string]: number } = {};

    cities.forEach((city) =>
      city
        .yields()
        .filter(
          (cityYield) => typeNameOf(cityYield.constructor as never) === 'Faith'
        )
        .forEach((cityYield) =>
          cityYield.values().forEach(([value, source]) => {
            faith[source] = (faith[source] ?? 0) + value;
          })
        )
    );

    return {
      faith,
      shrines: standing('Shrine'),
      temples: standing('Temple'),
      following: cities.filter((city) => state.majority(city) !== null).length,
    };
  },
  // Each city's religion, by the add-on's own reckoning, once it's in the game.
  majorities = async (): Promise<{ [city: string]: string | null }> => {
    const { majority } = await import('@civ-clone/core-religion/followers'),
      { PRESSURE_PER_CITIZEN } = await import('@civ-clone/religion/numbers'),
      pressures = registry('core-religion:pressure');

    return Object.fromEntries(
      defaultGame.cities
        .entries()
        .filter((city) => !city.destroyed())
        .map((city) => {
          const followed = majority(
            pressures.filter((pressure) => pressure.city() === city),
            defaultGame.cityGrowth.getByCity(city).size(),
            PRESSURE_PER_CITIZEN
          );

          return [
            String(city.id()),
            followed === null ? null : typeNameOf(followed.religion()),
          ];
        })
    );
  },
  report = (what: object): void => {
    process.stdout.write(`\n${JSON.stringify(what)}\n`);
    process.exit(0);
  },
  workerErrors = () =>
    sent
      .filter(({ channel }) => channel === 'workerError')
      .map(({ data }) => data);

console.error = () => {};
console.warn = () => {};

const withoutReligion = {
  ...pluginSets,
  addOns: pluginSets.addOns.filter(({ id }) => id !== 'religion'),
};

new Game(
  transport,
  pluginsFrom(
    (scenario === 'load-missing' ? withoutReligion : pluginSets) as never
  )
);

// Every object the worker has sent the page, by id: a reference to one it hasn't is one the page can't follow.
const sentIds = (): Set<string> => {
  const ids = new Set<string>();

  sent
    .filter(
      ({ channel }) => channel === 'gameData' || channel === 'gameDataPatch'
    )
    .forEach(({ data }) =>
      JSON.stringify(data, (key, value) => {
        if (
          key === 'objects' &&
          value !== null &&
          typeof value === 'object' &&
          !Array.isArray(value)
        ) {
          Object.keys(value).forEach((id) => ids.add(id));
        }

        return value;
      })
    );

  return ids;
};

// The last of the player's actions named `name` the page was sent, as the page reads it: its value only where the page
//  has the object the reference names.
const lastSent = (name: string): any => {
  const ids = sentIds();
  let found: any = null;

  sent
    .filter(({ channel }) => channel === 'gameDataPatch')
    .forEach(({ data }) =>
      JSON.stringify(data, (key, value) => {
        if (value !== null && typeof value === 'object' && value._ === name) {
          const ref = value.value?.['#ref'];

          found = {
            ...value,
            value:
              ref === undefined
                ? value.value
                : ids.has(ref)
                ? { id: ref }
                : undefined,
          };
        }

        return value;
      })
    );

  return found;
};

// The references in the player's actions named `name` that the page couldn't follow when it was sent them, as it hadn't
//  been sent what they name by then: each one a page logs as missing, and leaves out of what it shows. One never sent
//  at all is said so, so the check can't pass for want of it.
const danglingIn = (name: string): string[] => {
  const ids = new Set<string>(),
    refs: string[] = [];
  let found = false;

  sent
    .filter(
      ({ channel }) => channel === 'gameData' || channel === 'gameDataPatch'
    )
    .forEach(({ data }) => {
      const actions: any[] = [];

      // What this send holds, which the page has from now on, and the actions named `name` in it.
      JSON.stringify(data, (key, value) => {
        if (
          key === 'objects' &&
          value !== null &&
          typeof value === 'object' &&
          !Array.isArray(value)
        ) {
          Object.keys(value).forEach((id) => ids.add(id));
        }

        if (value !== null && typeof value === 'object' && value._ === name) {
          actions.push(value);
        }

        return value;
      });

      actions.forEach((action) => {
        found = true;

        JSON.stringify(action, (key, value) => {
          if (key === '#ref' && typeof value === 'string' && !ids.has(value)) {
            refs.push(value);
          }

          return value;
        });
      });
    });

  return found ? refs : [`${name} not sent`];
};

// The page's part (`page`): a game a few turns in, its first player a person's, who is offered a pantheon and a
//  religion only after another player has founded, as an offer is made afresh each time one is: each offer goes to the
//  page as it would, and the page answers from what it was sent, as `ui-religion` reads it. Each is first a question
//  they must answer: the pantheon's not now, and then founded from the standing offer; the religion founded from the
//  question, the last of those it offers, after a belief and a religion it doesn't hold are refused and the player
//  told so.
const page = async (): Promise<void> => {
  const { offerId } = await import('@civ-clone/ui-religion/offerId');

  await ask('choosePluginSet', { id: SET, addOns: ['religion'] });
  await count();

  Object.entries({
    width: 40,
    height: 26,
    difficulty: 'Chieftain',
    seats: SEATS,
  }).forEach(([option, value]) =>
    receivers.get('setOption')!({ name: option, value })
  );

  let startedBefore = 0;

  // The person takes their own turns from turn 3, from the moment it starts: asked for once this saw that it had, a
  //  slow machine's game played on with them automated, and they had founded a religion by then.
  onTurn = () => {
    if (turns !== 3) {
      return;
    }

    startedBefore = sent.filter(
      ({ channel }) => channel === 'turnStarted'
    ).length;
    receivers.get('setOption')!({ name: 'automateLocalPlayer', value: false });
  };

  receivers.get('start')!(null);

  if (!(await until(() => turns >= 3))) {
    throw new Error('the game never reached turn 3');
  }

  if (
    !(await until(
      () =>
        sent.filter(({ channel }) => channel === 'turnStarted').length >
        startedBefore
    ))
  ) {
    throw new Error("the person's turn never came");
  }

  const state = stateOf(defaultGame)!,
    [person, ...others] = defaultGame.players
      .entries()
      .filter((player) => state.cities(player).length > 0),
    // One who hasn't founded yet, as computer players may have.
    other = others.find((player) => state.founded().byFounder(player) === null),
    // The religions founded before these two, whoever founded them.
    religionsBefore = state.founded().entries().length,
    asking = defaultGame.extension(
      extensionNamed('religion:founding-asked')!
    ) as any,
    pantheons = defaultGame.extension(
      extensionNamed('core-religion:pantheons')!
    ) as any,
    // A page action, as the page sends one, and what the worker sent back for it.
    act = async (action: object): Promise<void> => {
      const before = sent.filter(
        ({ channel }) => channel === 'actionHandled'
      ).length;

      receivers.get('action')!(action);

      await until(
        () =>
          sent.filter(({ channel }) => channel === 'actionHandled').length >
          before
      );
    };

  // Another player founds first: with the faith, a pantheon on any belief left and a religion. The person has neither,
  //  and the faith for both.
  pantheons
    .entries()
    .filter((pantheon: any) => [person, other].includes(pantheon.player()))
    .forEach((pantheon: any) => pantheons.unregister(pantheon));

  if (other === undefined) {
    throw new Error('every other player had founded a religion by turn 3');
  }

  // Nor been asked, as the automated person may have been.
  asking
    .entries()
    .filter((asked: any) => asked.player() === person)
    .forEach((asked: any) => asking.unregister(asked));

  if (state.founded().byFounder(person) !== null) {
    throw new Error('the person founded a religion while automated');
  }

  state.store(other).add(1000);
  state.foundPantheon(other, state.pantheonBeliefsFor(other)![0]!);
  state.found(other, state.offerFor(other)!, state.foundingChoice(other));
  state.store(person).add(1000);

  // What the person may choose from: every religion not yet founded, as the game has them.
  const unfounded = (
      defaultGame.extension(extensionNamed('core-religion:religions')!) as any
    )
      .entries()
      .filter((religion: any) => state.founded().byReligion(religion) === null)
      .map((religion: any) => typeNameOf(religion)),
    otherReligion = typeNameOf(
      state.founded().byFounder(other)!.religion() as never
    );

  // Anything the page sends is followed by the player's actions, as they are now.
  await act({ name: 'ReassignWorkers', id: 'nothing' });

  // What the page sends to found with: the first belief offered of each kind the question asks for, as the window
  //  chooses to begin with.
  const choiceOf = (question: any): string[] =>
    (question?.picks ?? []).flatMap((kind: string | null, index: number) => {
      const offered: string[] = (
          question?.[kind === null ? 'beliefs' : `${kind}Beliefs`] ?? []
        ).map(({ _ }: { _: string }) => _),
        nth = (question?.picks ?? [])
          .slice(0, index)
          .filter((pick: string | null) => pick === kind).length;

      return nth < offered.length ? [offered[nth]] : [];
    });

  // The first time, each is a question the person must answer before their turn ends.
  const mandatory = (): string[] =>
      person
        .mandatoryActions()
        .map((action) => typeNameOf(action.constructor as never)),
    asked = mandatory(),
    pantheonQuestion = lastSent('PantheonOffered'),
    religionQuestion = lastSent('ReligionOffered'),
    standingBefore = lastSent('FoundPantheon') !== null,
    // The id each question was sent with, from its own key: the page sends it back as it is, whatever its value, a
    //  reference the page may not be able to follow, gives (`offerId`). It's the offer standing now.
    offerKeys = [
      [pantheonQuestion, state.pantheonOffer(person)],
      [religionQuestion, state.offer(person)],
    ].map(
      ([question, offer]) =>
        typeof question?.offer === 'string' &&
        offer !== null &&
        question.offer === String(offer.id())
    );

  // Not now, for the pantheon: it's answered, and stands as an offer beside End Turn, which founds it.
  await act({
    name: 'PantheonOffered',
    id: offerId(pantheonQuestion ?? {}),
    decline: true,
  });

  const pantheonAction = lastSent('FoundPantheon'),
    afterDeclining = mandatory();

  await act({
    name: 'FoundPantheon',
    id: offerId(pantheonAction ?? {}),
    chosen: pantheonAction?.beliefs?.[0]?._,
  });

  // A choice the offer doesn't hold: refused, and the person told.
  await act({
    name: 'ReligionOffered',
    id: offerId(religionQuestion ?? {}),
    chosen: 'NoSuchBelief',
  });

  // The notice, and the words the page shows for it: its key's title and body in the `notification` namespace.
  const { default: i18next } = await import('i18next');

  if (!i18next.isInitialized) {
    await i18next.init({ lng: 'en', resources: {} });
  }

  await import('@civ-clone/ui-religion/translations/en');

  // The keys of the notices sent, wherever in the data they are.
  const noticeKeys: string[] = [];

  sent
    .filter(({ channel }) => channel === 'gameNotification')
    .forEach(({ data }) =>
      JSON.stringify(data, (key, value) => {
        if (
          key === 'key' &&
          typeof value === 'string' &&
          value.startsWith('Religion.')
        ) {
          noticeKeys.push(value);
        }

        return value;
      })
    );

  const refusedNotice =
    noticeKeys.includes('Religion.not-founded.religion') &&
    noticeKeys.every((key) =>
      ['title', 'body'].every(
        (part) =>
          typeof i18next.getResource('en', 'notification', `${key}.${part}`) ===
          'string'
      )
    );

  // A religion the offer doesn't hold, the one the other player has just founded: refused too.
  await act({
    name: 'ReligionOffered',
    id: offerId(religionQuestion ?? {}),
    religion: otherReligion,
    chosen: choiceOf(religionQuestion),
  });

  const refusedFounded = state.founded().byFounder(person) === null,
    offeredReligions: string[] = (religionQuestion?.religions ?? []).map(
      ({ _ }: { _: string }) => _
    ),
    // Not the first, which is all a person could found before they chose.
    chosenReligion = offeredReligions[offeredReligions.length - 1];

  // The religion, from the question itself.
  await act({
    name: 'ReligionOffered',
    id: offerId(religionQuestion ?? {}),
    religion: chosenReligion,
    chosen: choiceOf(religionQuestion),
  });

  const personFounded = state.founded().byFounder(person);

  // The Religion report the page is sent with the player: theirs, as it is now.
  await act({ name: 'ReassignWorkers', id: 'nothing' });

  const religionReportSent = (() => {
    let found: any = null;

    sent
      .filter(({ channel }) => channel === 'gameDataPatch')
      .forEach(({ data }) =>
        JSON.stringify(data, (key, value) => {
          if (key === 'religionReport' && value !== null) {
            found = value;
          }

          return value;
        })
      );

    return found;
  })();

  // Enhancing: a Great Prophet born in the person's holy city sets out to, with the unit action the page offers, and
  //  the question that raises goes to the page, which answers it with the first belief of each kind it asks for.
  const enhancement = await (async () => {
    if (personFounded === null) {
      return null;
    }

    const prophet = GreatProphet.build(
        personFounded.holyCity(),
        defaultGame.rules
      ),
      setOut = prophet
        .actions(prophet.tile())
        .find((action) => action.constructor.name === 'EnhanceReligion');

    setOut?.perform();

    // The page is sent the question with the player's actions.
    await act({ name: 'ReassignWorkers', id: 'nothing' });

    const question = lastSent('ReligionEnhancementOffered'),
      chosen = choiceOf(question);

    await act({
      name: 'ReligionEnhancementOffered',
      id: offerId(question ?? {}),
      chosen,
    });

    return {
      offered: setOut !== undefined,
      sent: question !== null && typeof question.offer === 'string',
      // With nothing in it the page can't follow, and naming the religion it would enhance.
      dangling: danglingIn('ReligionEnhancementOffered'),
      named:
        question?.religionType?._ ===
        typeNameOf(personFounded.religion() as never),
      chosen: chosen.length > 0,
      enhanced: (
        defaultGame.extension(
          extensionNamed('core-religion:enhancements')!
        ) as any
      ).isEnhanced(personFounded),
      prophetUsed: prophet.destroyed(),
    };
  })();

  // Buying with faith from the page: the holy city's offers, as the page is sent them, each by its id, and the
  //  Missionary bought by the id the page sends back.
  const purchase = await (async () => {
    if (personFounded === null) {
      return null;
    }

    const holyCity = personFounded.holyCity();

    // A purchase that can't go through, as the page could send one that has gone: refused, it sends the page the
    //  player's cities with what each can buy now.
    state.store(person).add(1000);

    const before = sent.length;

    await act({
      name: 'BuyWithFaith',
      id: holyCity.id(),
      offer: 'gone',
      item: 'Missionary',
      cost: 0,
    });

    let offers: any[] | null = null;

    sent
      .slice(before)
      .filter(({ channel }) => channel === 'gameDataPatch')
      .forEach(({ data }) =>
        JSON.stringify(data, function (this: any, key, value) {
          if (
            key === 'faithPurchases' &&
            Array.isArray(value) &&
            this?.id === holyCity.id()
          ) {
            offers = value;
          }

          return value;
        })
      );

    const missionary = (offers ?? []).find(
        (offer: any) => offer.item === 'Missionary'
      ),
      faith = state.store(person).value(),
      units = defaultGame.units.getByPlayer(person);

    if (missionary !== undefined) {
      await act({
        name: 'BuyWithFaith',
        id: holyCity.id(),
        offer: missionary.id,
        item: missionary.item,
        cost: missionary.cost,
      });
    }

    const made = defaultGame.units
      .getByPlayer(person)
      .filter((unit: any) => !units.includes(unit));

    return {
      sent: missionary !== undefined,
      spent: faith - state.store(person).value() === missionary?.cost,
      made:
        made.length === 1 &&
        made[0]!.constructor.name === 'Missionary' &&
        made[0]!.tile() === holyCity.tile(),
    };
  })();

  report({
    purchase,
    enhancement,
    religionReport:
      religionReportSent === null
        ? null
        : {
            pantheon: religionReportSent.pantheon !== null,
            pantheonRefusal: religionReportSent.pantheonRefusal,
            foundingRefusal: religionReportSent.foundingRefusal,
            own: religionReportSent.religions.filter(
              (religion: any) => religion.own
            ).length,
            // Theirs and the other player's, beside any founded before them.
            religions: religionReportSent.religions.length - religionsBefore,
            // Each religion's founder by their civilization, as the page names one: their own always, and another's
            //  only as who did found it, or not at all where they haven't met.
            founders: religionReportSent.religions.every(
              (sentReligion: any) => {
                const founded = state
                    .founded()
                    .entries()
                    .find(
                      (religion: any) =>
                        typeNameOf(religion.religion()) ===
                        sentReligion.religion
                    ),
                  civilization = founded?.founder().civilization() as any;

                return (
                  founded !== undefined &&
                  (sentReligion.founder === null
                    ? founded.founder() !== person
                    : sentReligion.founder ===
                      typeNameOf(
                        (civilization.sourceClass?.() ??
                          civilization.constructor) as never
                      ))
                );
              }
            ),
          },
    asked: ['PantheonOffered', 'ReligionOffered'].map((name) =>
      asked.includes(name)
    ),
    sent: {
      pantheonQuestion: pantheonQuestion !== null,
      religionQuestion: religionQuestion !== null,
      standingBefore,
      pantheon: pantheonAction !== null,
      // Nothing in either question the page can't follow.
      dangling: [
        ...danglingIn('PantheonOffered'),
        ...danglingIn('ReligionOffered'),
        ...danglingIn('FoundPantheon'),
      ],
    },
    afterDeclining: afterDeclining.includes('PantheonOffered'),
    pantheonFounded: state.belief(person) !== null,
    religionFounded: state.founded().byFounder(person) !== null,
    stillAsked: mandatory().filter((name) =>
      ['PantheonOffered', 'ReligionOffered'].includes(name)
    ),
    refusedNotice,
    offerKeys,
    religionChoice: {
      offered: JSON.stringify(offeredReligions) === JSON.stringify(unfounded),
      many: offeredReligions.length > 1,
      refusedFounded,
      founded:
        personFounded !== null &&
        typeNameOf(personFounded.religion() as never) === chosenReligion,
    },
    workerErrors: workerErrors(),
  });
};

(async (): Promise<void> => {
  receivers.get('setOption')!({ name: 'automateLocalPlayer', value: true });

  if (scenario === 'page') {
    await page();

    return;
  }

  if (scenario === 'plain' || scenario === 'ticked') {
    const offered = await ask('pluginSets', []);

    if (scenario === 'ticked') {
      await ask('choosePluginSet', { id: SET, addOns: ['religion'] });
      await count();
      await countHuts();
    }

    Object.entries({
      width: 40,
      // Even, as a staggered isometric world (the Civ2 sets') must be to wrap north to south.
      height: 26,
      difficulty: 'Chieftain',
      seats: SEATS,
    }).forEach(([option, value]) =>
      receivers.get('setOption')!({ name: option, value })
    );

    receivers.get('start')!(null);

    if (!(await until(() => turns >= TURNS))) {
      throw new Error(
        `the game never reached turn ${TURNS}: ${JSON.stringify({
          // How far it got, and whose turn it stopped in, with what they had left to do: a turn that never ends.
          turn: turns,
          current: defaultGame.currentPlayers.entries().map((player) => {
            // Asking for a player's actions runs the rules, which may be what throws: not to hide the stall.
            try {
              return {
                player: String(player.id()),
                actions: player
                  .actions()
                  .map((action) => typeNameOf(action.constructor as never)),
              };
            } catch (error) {
              return { player: String(player.id()), actions: String(error) };
            }
          }),
          aiFailures,
          workerErrors: workerErrors(),
        })}`
      );
    }

    // Computer players found before they're asked, so hardly any is: a player who said "Not now" is made here, for the
    //  load to bring back, as a person's would be.
    if (scenario === 'ticked') {
      const first = defaultGame.players
        .entries()
        .find((player) => defaultGame.cities.getByPlayer(player).length > 0);

      if (first !== undefined) {
        stateOf(defaultGame)?.answered(first, 'pantheon');
      }
    }

    const written = saved();

    writeFileSync(file, JSON.stringify(written));

    // A hut opened by each player's units, as the game's own huts are, whatever the game's luck left in them: whether
    //  each that the set's huts give anything offers faith, and whether performing it adds its amount to the store.
    //  After the save is written, as it changes the game.
    const religionAtSave = religion(),
      countedAtSave = { ...counted },
      faithAtSave = scenario === 'ticked' ? faithBySource() : null;

    probingHuts = true;

    const hutProbe = await (async () => {
      const { default: GoodyHut } = await import(
          '@civ-clone/core-goody-hut/GoodyHut'
        ),
        { FaithGoodyHut } = await import('@civ-clone/religion/GoodyHuts'),
        state = stateOf(defaultGame);

      if (state === null) {
        return null;
      }

      return defaultGame.units
        .entries()
        .filter((unit) => !unit.destroyed())
        .map((unit) => {
          const offered = new GoodyHut(unit.tile()).actions(unit),
            faith = offered.find(
              (action) => action instanceof FaithGoodyHut
            ) as InstanceType<typeof FaithGoodyHut> | undefined;

          if (offered.length === 0) {
            return 'nothing';
          }

          if (faith === undefined) {
            return 'no faith';
          }

          const store = state.store(unit.player()),
            before = store.value();

          faith.perform();

          return store.value() === before + faith.amount() && faith.amount() > 0
            ? 'faith'
            : 'wrong amount';
        })
        .reduce(
          (counts, outcome) => ({
            ...counts,
            [outcome]: (counts[outcome] ?? 0) + 1,
          }),
          {} as { [outcome: string]: number }
        );
    })();

    report({
      offered: (offered.addOns ?? []).map(({ id }: { id: string }) => id),
      offeredFor:
        pluginSets.addOns.find(({ id }) => id === 'religion')?.sets ?? [],
      set: SET,
      present: present(),
      religion: religionAtSave,
      majorities: scenario === 'ticked' ? await majorities() : {},
      civilopedia: scenario === 'ticked' ? beliefEntries() : null,
      unitsGiven: scenario === 'ticked' ? unitsGiven() : null,
      counted: countedAtSave,
      hutProbe,
      faithBySource: faithAtSave,
      // Each Great Prophet's birth turn and how often it spread.
      // Each Great Prophet's birth turn, how often it spread, and, if it lives, how many cities on its land it could
      //  still spread to.
      prophets: [...prophetBirths].map(([prophet, born]) => {
        const state = stateOf(defaultGame),
          religion = state?.founded().byFounder(prophet.player()) ?? null;

        return {
          born,
          spreads: prophetSpreads.get(prophet) ?? 0,
          alive: !prophet.destroyed(),
          targets:
            prophet.destroyed() || state === null || religion === null
              ? 0
              : missionaryTargets(
                  prophet.tile(),
                  religion,
                  defaultGame.cities,
                  defaultGame.landMasses,
                  state,
                  prophet.player()
                ).length,
        };
      }),
      shrineSamples,
      turnsPlayed: turns,
      inquisitors: {
        bought: bought.filter(({ item }) => item === 'Inquisitor').length,
        removals: counted.removals,
        extinguishings: counted.extinguishings,
        left: counted.heresiesLeft,
        spreadsPast: counted.spreadsPast,
        standing: stateOf(defaultGame)?.inquisitors().length ?? 0,
        taken:
          stateOf(defaultGame)
            ?.founded()
            .entries()
            .filter((religion) => {
              const city = stateOf(defaultGame)!.holyCityOf(religion);

              return city !== null && city.player() !== religion.founder();
            }).length ?? 0,
      },
      seats: SEATS.length,
      players: defaultGame.players
        .entries()
        .filter((player) => defaultGame.cities.getByPlayer(player).length > 0)
        .length,
      addOns: written.addOns ?? null,
      inManifest: written.engine.plugins['@civ-clone/religion'] ?? null,
      saved: Object.keys(written.registries).filter((name) =>
        /^(core-religion|base-yield-faith|religion):/.test(name)
      ),
      uiPackages: (() => {
        // The first hand-over, as the page reads it: the hierarchy is a reference into its objects.
        const data = sent.find(({ channel }) => channel === 'gameData')?.data;

        return data?.objects?.[data.hierarchy?.['#ref']]?.uiPackages ?? null;
      })(),
      workerErrors: workerErrors(),
      aiFailures,
      unanswered,
    });

    return;
  }

  const read = JSON.parse(readFileSync(file, 'utf8'));

  let loadedAs: ReturnType<typeof religion> | null = null;

  onLoaded = () => {
    loadedAs ??= religion();
  };

  receivers.get('load')!({ data: JSON.stringify(read) });

  await until(loadFinished);

  const failure = loadFailure();

  if (failure !== null) {
    report({ failure, present: present() });

    return;
  }

  const atLoad = loadedAs ?? religion(),
    turnsAtLoad = turns;

  // Each change of religion after the load must start from what the city followed before it, as saved: a record that
  //  didn't come back would tell every following city again, from nothing.
  const { default: MajorityChanged } = await import(
      '@civ-clone/core-religion/Rules/MajorityChanged'
    ),
    { default: Effect } = await import('@civ-clone/core-rule/Effect'),
    followed = new Map<unknown, unknown>(
      registry('core-religion:majorities').map((record) => [
        record.city(),
        record.religion(),
      ])
    );

  let retold = 0,
    changedAfterLoad = 0;

  defaultGame.rules.register(
    new MajorityChanged(
      'religion-integration:city/majority-changed/after-load',
      new Effect((city: any, before: any, after: any): void => {
        changedAfterLoad++;

        if ((followed.get(city) ?? null) !== before) {
          retold++;
        }

        followed.set(city, after);
      })
    )
  );

  const playedOn = await until(() => turns >= turnsAtLoad + 5);

  report({
    failure,
    playedOn,
    present: present(),
    atLoad,
    later: religion(),
    retold,
    changedAfterLoad,
    workerErrors: workerErrors(),
    aiFailures,
    unanswered,
  });
})().catch((error: Error) => {
  process.stdout.write(
    `\n${JSON.stringify({ error: error.message, stack: error.stack })}\n`
  );
  process.exit(1);
});
