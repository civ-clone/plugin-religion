// The page part's belief links, as `run.js` checks them in web-renderer's test DOM: where a belief's name goes in its
//  line, its tooltip, a name with no Civilopedia entry, and the Religion report's names. Prints what it found as one
//  line of JSON.

// Must stay first: modules read `document` as they load.
import 'web-renderer/tests/ui/lib/dom';
import 'web-renderer/tests/ui/lib/interfaces';
// The art the page draws with, registered though none of it is loaded here.
import 'web-renderer/tests/ui/lib/artPacks';

import i18next from 'i18next';
import i18nOptions from 'web-renderer/packages/game/app/i18nOptions';
import { loadCivilopedia } from '@civ-clone/ui-client/lib/civilopedia';
import { hideTooltip } from '@civ-clone/ui-component-tooltip/Tooltip';

const wait = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms)),
  shownRows = (): string[] | null => {
    const panel = document.getElementById('tooltip');

    return panel === null || panel.hidden
      ? null
      : Array.from(panel.querySelectorAll('h4, dt')).map(
          (element) => element.textContent ?? ''
        );
  },
  words = (nodes: Node[]): string[] =>
    nodes.map((node) =>
      node instanceof Element ? `[${node.textContent}]` : node.textContent ?? ''
    );

(async () => {
  await i18next.init({ ...i18nOptions, lng: 'en' });
  // The renderer's words the links use (the Civilopedia's), then the add-on's.
  await import('web-renderer/packages/reports/translations/en');
  // The renderer's own words the report's table uses ("an unknown civilization").
  await import('web-renderer/packages/protocol/translations/en');
  await import('@civ-clone/ui-religion/translations/en');

  const { beliefLink, withBeliefLink } = await import(
      '@civ-clone/ui-religion/beliefLink'
    ),
    { ReligionReport } = await import('@civ-clone/ui-religion/ReligionReport');

  // The Civilopedia as the worker sends it: one belief has an entry, another hasn't.
  const transport = {
    request: async (request: { channel(): string }) =>
      request.channel() === 'getCivilopedia'
        ? [
            {
              key: 'AlmsBowlsBelief',
              name: 'AlmsBowlsBelief',
              kind: 'founderBelief',
              requires: [],
              leadsTo: [],
              cost: null,
              stats: null,
              effects: [],
            },
          ]
        : [],
  } as any;

  await loadCivilopedia(transport);

  i18next.addResource(
    'en',
    'default',
    'Test.belief.first',
    '{{belief}} is held'
  );

  const linked = beliefLink(transport, 'AlmsBowlsBelief', 'test:alms'),
    unlinked = beliefLink(transport, 'FieldBlessingsBelief', 'test:field');

  document.body.append(linked, unlinked);

  // Focus shows the tooltip at once, as a keyboard's does; a click (opening the entry) closes it.
  linked.dispatchEvent(new Event('focus'));

  const focused = shownRows();

  linked.dispatchEvent(new Event('click'));

  const clicked = shownRows();

  hideTooltip();
  unlinked.dispatchEvent(new Event('focus'));

  const unlinkedRows = shownRows();

  hideTooltip();

  // The report, with a pantheon, a religion of the player's own and another's, sharing a belief with it.
  const report = new ReligionReport(
      {
        id: 'player',
        cities: [],
        religionReport: {
          faith: 10,
          faithPerTurn: 2,
          pantheon: 'HearthSpiritsBelief',
          pantheonRefusal: null,
          pantheonCost: 10,
          foundingRefusal: null,
          foundingCost: 150,
          religionsAllowed: 3,
          religionsLeft: 1,
          citiesWithoutReligion: 0,
          religions: [
            {
              religion: 'Shinto',
              own: true,
              founder: 'Japanese',
              holyCity: null,
              turn: 40,
              beliefs: ['AlmsBowlsBelief', 'FieldBlessingsBelief'],
              cities: 2,
              ownCities: 2,
            },
            {
              religion: 'Taoism',
              own: false,
              founder: null,
              holyCity: null,
              turn: 50,
              beliefs: ['TempleLandsBelief'],
              cities: 1,
              ownCities: 0,
            },
          ],
        },
      } as any,
      transport
    ),
    names = Array.from(
      report.element().querySelectorAll<HTMLElement>('.religion-belief')
    );

  // The founding window, as a person sees it: what it sends for the religion and beliefs they check, by its main button
  //  and by Enter on a choice, and its words where only one religion is left.
  const { FoundReligionAction } = await import(
      '@civ-clone/ui-religion/FoundReligionAction'
    ),
    actionsSent: any[] = [],
    windowTransport = {
      ...transport,
      send: (channel: string, data: unknown) => {
        if (channel === 'action') {
          actionsSent.push(data);
        }
      },
    } as any,
    openWindow = (religions: string[]): HTMLElement => {
      new FoundReligionAction(
        {
          _: 'ReligionOffered',
          id: 'action',
          offer: 'offer',
          value: { offer: 'offer' },
          cost: 150,
          religions: religions.map((_) => ({ _ })),
          founderBeliefs: [
            { _: 'AlmsBowlsBelief' },
            { _: 'MotherShrineBelief' },
          ],
          followerBeliefs: [
            { _: 'FieldBlessingsBelief' },
            { _: 'TempleLandsBelief' },
          ],
          picks: ['founder', 'follower'],
        } as any,
        windowTransport
      ).activate();

      const open = document.querySelectorAll<HTMLElement>('dialog.window');

      return open[open.length - 1]!;
    },
    // Checks `value` among the radios named `name`, as a click would: linkedom's `:checked` reads the attribute.
    check = (window: HTMLElement, name: string, value: string): void =>
      window
        .querySelectorAll<HTMLInputElement>(`input[name="${name}"]`)
        .forEach((input) =>
          input.toggleAttribute('checked', input.value === value)
        ),
    radios = (window: HTMLElement): HTMLInputElement[] =>
      Array.from(
        window.querySelectorAll<HTMLInputElement>('input[type=radio]')
      );

  const chooseWindow = openWindow(['Shinto', 'Taoism']),
    [religionGroup, founderGroup] = [
      ...new Set(radios(chooseWindow).map((input) => input.name)),
    ];

  check(chooseWindow, religionGroup!, 'Taoism');
  check(chooseWindow, founderGroup!, 'MotherShrineBelief');
  chooseWindow.querySelector<HTMLElement>('.btn-primary')?.click();

  const byButton = actionsSent.splice(0),
    enterWindow = openWindow(['Shinto', 'Taoism']);

  radios(enterWindow)[0]!.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })
  );

  const byEnter = actionsSent.splice(0),
    lastWindow = openWindow(['Shinto']),
    lastText = lastWindow.querySelector('.religion-window p')?.textContent;

  // Every window that offers beliefs, in each interface, whose window has keys of its own: Enter on a choice does what
  //  its main button does, once, and Enter held down since before it opened does nothing.
  const { applyInterface, interfaces } = await import(
      '@civ-clone/ui-platform/lib/interfaceMode'
    ),
    { FoundPantheonAction } = await import(
      '@civ-clone/ui-religion/FoundPantheonAction'
    ),
    { EnhanceReligionAction } = await import(
      '@civ-clone/ui-religion/EnhanceReligionAction'
    ),
    offered = {
      id: 'action',
      offer: 'offer',
      value: { offer: 'offer' },
      cost: 10,
      religions: [{ _: 'Shinto' }],
      religionType: { _: 'Shinto' },
      beliefs: [{ _: 'HearthSpiritsBelief' }],
      founderBeliefs: [{ _: 'AlmsBowlsBelief' }],
      followerBeliefs: [{ _: 'FieldBlessingsBelief' }],
      enhancerBeliefs: [{ _: 'FervourBelief' }],
    },
    entered: { [ui: string]: { [question: string]: unknown[] } } = {};

  for (const { id } of interfaces()) {
    applyInterface(id, null);
    entered[id] = {};

    for (const [question, Question, picks] of [
      ['PantheonOffered', FoundPantheonAction, [null]],
      ['ReligionOffered', FoundReligionAction, ['founder', 'follower']],
      [
        'ReligionEnhancementOffered',
        EnhanceReligionAction,
        ['follower', 'enhancer'],
      ],
    ] as [string, any, unknown[]][]) {
      new Question(
        { ...offered, _: question, picks },
        windowTransport
      ).activate();

      const open = document.querySelectorAll<HTMLElement>('dialog.window'),
        press = (init: object): void => {
          const event = new KeyboardEvent('keydown', {
            key: 'Enter',
            bubbles: true,
            cancelable: true,
          });

          // linkedom's events take neither from what they're made with.
          Object.entries(init).forEach(([name, value]) =>
            Object.defineProperty(event, name, { value })
          );
          radios(open[open.length - 1]!)[0]!.dispatchEvent(event);
        };

      press({ repeat: true });
      press({ isComposing: true });

      const held = actionsSent.splice(0).length;

      press({});
      entered[id]![question] = [
        held,
        ...actionsSent.splice(0).map(({ name, chosen }) => [name, chosen]),
      ];
    }
  }

  // The faith buildings' own pages say what they gather.
  const { GATHERING_HALL_COST, GATHERING_HALL_FAITH } = await import(
      '@civ-clone/religion/numbers'
    ),
    pageOf = (item: string): string =>
      i18next.t(`Civilopedia.text.${item}`, { defaultValue: '' }),
    buildingPages = [
      pageOf('Shrine') !== '',
      pageOf('GatheringHall').includes(`for ${GATHERING_HALL_COST},`),
      pageOf('GatheringHall').includes(`gathers ${GATHERING_HALL_FAITH} `),
    ];

  // A Missionary's religion on the map, in its details and on its orders' buttons, as the worker sends it by name.
  const { GameScope } = await import('@civ-clone/ui-platform/lib/registry'),
    { default: startPage } = await import('@civ-clone/ui-religion/page'),
    { keyToActions } = await import('@civ-clone/ui-client/lib/unitActionKeys'),
    { unitReligionMark, unitReligionRow } = await import(
      '@civ-clone/ui-religion/unitReligion'
    ),
    { actionLabel } = await import('@civ-clone/ui-client/lib/unitActions'),
    drawn: unknown[] = [],
    canvas = new Proxy({} as any, {
      get: (_, name) =>
        ['fillText'].includes(String(name))
          ? (text: string) => drawn.push(text)
          : () => undefined,
      set: (_, name, value) => {
        if (name === 'fillStyle') {
          drawn.push(value);
        }

        return true;
      },
    }),
    carrier = { _: 'Missionary', religion: 'Taoism' } as any,
    mark = unitReligionMark.mark(carrier);

  mark?.draw(canvas, { x: 0, y: 0, size: 12 });

  // The whole of the page part, started as a game does: every key and button it registers is free.
  const scope = new GameScope();

  startPage(scope);

  // What the city screen's button for each thing bought with faith says, and what it then asks.
  const { cityReligionSection } = await import(
      '@civ-clone/ui-religion/CityReligion'
    ),
    purchases = ['Missionary', 'Inquisitor'].map((item) => {
      const section = cityReligionSection.render(
          {
            id: 'City-1',
            religion: { follows: 'Taoism', followers: [], holyCityOf: null },
            faithPurchases: [{ id: 'offer', item, cost: 100 }],
          } as any,
          { transport, readOnly: false } as any
        ) as HTMLElement,
        button = section.querySelector<HTMLElement>('.city-religion-buy')!;

      button.click();

      const windows = Array.from(document.querySelectorAll('.window')),
        asked = windows[windows.length - 1]?.textContent ?? '';

      // Without the marks its icon is drawn from, which aren't seen.
      return [button.textContent, /Buy an? .*?\?/.exec(asked)?.[0]].map(
        (text) => text?.replace(/[\u{E0000}-\u{E007F}]/gu, '')
      );
    });

  process.stdout.write(
    `\n${JSON.stringify({
      purchases,
      unit: {
        text: mark?.text,
        // On the 3D map's flag, drawn rather than said: which religion's, and in which art.
        flag: mark?.flag?.split(' ')[0],
        drawn: drawn.length,
        initial: drawn[drawn.length - 1],
        row: unitReligionRow.row(carrier),
        none: [{ _: 'Missionary', religion: null }, { _: 'Settlers' }].map(
          (unit: any) => [
            unitReligionMark.mark(unit),
            unitReligionRow.row(unit),
          ]
        ),
        labels: ['SpreadReligion', 'EnhanceReligion', 'ExtinguishReligion'].map(
          (_) => actionLabel({ _, religion: 'Taoism' } as any)
        ),
        removes: [['Islam'], ['Islam', 'Taoism']].map((removes) =>
          actionLabel({ _: 'RemoveHeresy', religion: 'Shinto', removes } as any)
        ),
        keys: Object.fromEntries(
          Object.entries(keyToActions()).filter(([, actions]) =>
            actions.some((action) =>
              ['RemoveHeresy', 'ExtinguishReligion'].includes(action)
            )
          )
        ),
      },
      entered,
      buildingPages,
      windows: {
        byButton,
        byEnter,
        last: lastText ?? null,
      },
      order: {
        city: words(
          withBeliefLink(
            'City.religion.belief',
            {},
            beliefLink(transport, 'AlmsBowlsBelief')
          )
        ),
        first: words(
          withBeliefLink(
            'Test.belief.first',
            {},
            beliefLink(transport, 'AlmsBowlsBelief')
          )
        ),
      },
      linked: { tag: linked.tagName, focused, clicked },
      unlinked: {
        tag: unlinked.tagName,
        tabindex: unlinked.getAttribute('tabindex'),
        rows: unlinkedRows,
      },
      report: {
        // The world's religions, as the reports' table draws them: each row's religion, founder and cities, and
        //  whether it's the player's own.
        world: Array.from(
          report
            .element()
            .querySelectorAll<HTMLElement>('.religion-report-world tbody tr')
        ).map((row) => [
          ...Array.from(row.querySelectorAll(':scope > th, :scope > td'))
            .filter((_, index) => index !== 2)
            .map((cell) => cell.textContent?.trim() ?? ''),
          row.getAttribute('aria-current') === 'true',
        ]),
        placesLeft: report.element().querySelectorAll('[data-belief]').length,
        names: names.map((name) => [
          name.tagName,
          name.textContent,
          name.dataset.focusKey,
        ]),
      },
    })}\n`
  );
  process.exit(0);
})().catch((error) => {
  process.stdout.write(`\n${JSON.stringify({ error: String(error) })}\n`);
  process.exit(0);
});
