import type {
  ReligionReport as ReportData,
  ReportedReligion,
} from '@civ-clone/religion/lib/report';
import { Player } from '@civ-clone/ui-protocol/types';
import ReportTable from '@civ-clone/ui-component-report-table/ReportTable';
import Transport from '@civ-clone/ui-client/Transport';
import Window from '@civ-clone/ui-component-window/Window';
import { beliefLink } from './beliefLink';
import { beliefName } from './FoundPantheonAction';
import { escape } from '@civ-clone/ui-widgets/lib/html';
import { religionIconHTML } from './religionIcons';
import { religionName } from './FoundReligionAction';
import { s } from '@dom111/element';
import { t } from 'i18next';
import watchPlayer, {
  cityIds,
} from '@civ-clone/ui-reports/components/lib/watchPlayer';

// Whether the keyboard put the focus on `element`: a pointer's click focuses a button too. Where the question can't be
//  asked, it's taken as the keyboard's.
const byKeyboard = (element: Element): boolean => {
  try {
    return element.matches(':focus-visible');
  } catch {
    return true;
  }
};

// Text set as text, so a name with an angle bracket or an ampersand is safe.
const asText = { interpolation: { escapeValue: false } };

// A civilization's people, as the other reports name a civilization: "the Babylonians".
const civilizationName = (name: string): string =>
  t(`${name}.plural`, { defaultValue: name, ns: 'civilization' });

// A belief's name, where the window puts its link to the belief's Civilopedia entry (`ReligionReport#update`), and
//  where in the report it is (`where`), so each link is told apart from another to the same belief.
const beliefPlace = (name: string, where: string): string =>
  `<span class="religion-belief" data-belief="${escape(
    name
  )}" data-where="${escape(where)}">${escape(beliefName(name))}</span>`;

// A belief, and what it does.
const belief = (name: string, where: string): string =>
  `<dt>${beliefPlace(name, where)}</dt><dd>${escape(
    t(`Belief.text.${name}`, { defaultValue: '' })
  )}</dd>`;

// Why the player can't found one now, or that they can, and for how much.
const canFound = (
  kind: 'pantheon' | 'religion',
  refusal: ReportData['pantheonRefusal'],
  cost: number
): string =>
  `<p class="religion-report-can">${escape(
    t(`ReligionReport.${kind}.${refusal ?? 'can'}`, { cost, ...asText })
  )}</p>`;

/** One religion of the world's, as its row in the report's table: how many cities follow it, `cities`. */
export type WorldRow = { religion: ReportedReligion; cities: number };

// Who founded `religion`, or that the player hasn't met them, as the other reports say it.
const founderName = ({ founder }: ReportedReligion): string =>
  founder === null
    ? t('Generic.unknown-civilization')
    : civilizationName(founder);

/**
 * The table of the world's religions, as the other reports' are drawn (`ReportTable`): each religion, who founded it,
 *  what it holds, and how many cities follow it, the player's own marked. Sorted by any column but the beliefs.
 */
export const worldTable = (): ReportTable<WorldRow> =>
  new ReportTable<WorldRow>({
    columns: [
      {
        key: 'religion',
        heading: t('ReligionReport.world.religion'),
        header: true,
        cell: ({ religion }) =>
          s(
            `<span class="religion-report-religion">${religionIconHTML(
              religion.religion
            )}${escape(religionName(religion.religion))}</span>`
          ),
        sortValue: ({ religion }) => religionName(religion.religion),
      },
      {
        key: 'founder',
        heading: t('ReligionReport.world.founder'),
        cell: ({ religion }) => founderName(religion),
        sortValue: ({ religion }) => founderName(religion),
      },
      {
        key: 'beliefs',
        heading: t('ReligionReport.world.beliefs'),
        // Each belief's place, which the window turns into its link.
        cell: ({ religion }) =>
          s(
            `<span class="religion-report-beliefs-held">${religion.beliefs
              .map((name) => beliefPlace(name, `world-${religion.religion}`))
              .join(', ')}</span>`
          ),
      },
      {
        key: 'cities',
        heading: t('ReligionReport.world.cities'),
        kind: 'number',
        cell: ({ cities }) => cities,
        sortValue: ({ cities }) => cities,
      },
    ],
    label: t('ReligionReport.world.title'),
    className: 'religion-report-world',
    current: ({ religion }) => religion.own,
    rowKey: ({ religion }) => religion.religion,
  });

/**
 * What each of the player's cities follows, by the religion's class's name, or null: as the city screen shows it, sent
 *  with each city as a religion spreads, so it's current between the report's own updates.
 */
export type OwnCityFollows = (string | null)[];

// How many cities follow `religion`: the others' as last sent, the player's own as they are now, where `follows` is
//  given.
const followingOf = (
  religion: ReportedReligion,
  follows: OwnCityFollows | null
): number =>
  follows === null
    ? religion.cities
    : Math.max(0, religion.cities - religion.ownCities) +
      follows.filter((name) => name === religion.religion).length;

/**
 * The window's body: the player's faith, pantheon and religion, then the world's religions. Their own cities are
 *  counted from `follows` where it's given, as it's kept current within the turn; the rest from the report.
 */
export const reportBody = (
  report: ReportData | null | undefined,
  follows: OwnCityFollows | null = null
): string => {
  if (report === null || report === undefined) {
    return `<p>${escape(t('ReligionReport.none'))}</p>`;
  }

  const own = report.religions.find((religion) => religion.own) ?? null,
    left = report.religionsLeft,
    ownFollowing =
      own === null || follows === null
        ? own?.ownCities ?? 0
        : follows.filter((religion) => religion === own.religion).length,
    without =
      follows === null
        ? report.citiesWithoutReligion
        : follows.filter((religion) => religion === null).length;

  return [
    `<p class="religion-report-faith">${escape(
      t('ReligionReport.faith', {
        faith: report.faith,
        perTurn: report.faithPerTurn,
        ...asText,
      })
    )}</p>`,
    `<h3>${escape(t('ReligionReport.pantheon.title'))}</h3>`,
    report.pantheon === null
      ? canFound('pantheon', report.pantheonRefusal, report.pantheonCost)
      : `<dl class="religion-report-beliefs">${belief(
          report.pantheon,
          'pantheon'
        )}</dl>`,
    `<h3>${escape(t('ReligionReport.religion.title'))}</h3>`,
    own === null
      ? canFound('religion', report.foundingRefusal, report.foundingCost)
      : [
          `<p>${religionIconHTML(own.religion)}${escape(
            t(
              own.holyCity === null
                ? 'ReligionReport.founded'
                : 'ReligionReport.founded-holy',
              {
                religion: religionName(own.religion),
                turn: own.turn,
                // As the renderer's cities are named: from their founder's list.
                name:
                  own.holyCity === null
                    ? ''
                    : {
                        name: own.holyCity.name,
                        originalPlayer: {
                          civilization: { _: own.holyCity.civilization },
                        },
                      },
                ...asText,
              }
            )
          )}</p>`,
          `<dl class="religion-report-beliefs">${own.beliefs
            .map((name) => belief(name, 'religion'))
            .join('')}</dl>`,
          `<p>${escape(
            t('ReligionReport.following', {
              count: followingOf(own, follows),
              own: ownFollowing,
              ...asText,
            })
          )}</p>`,
        ].join(''),
    `<p>${escape(
      t('ReligionReport.without', {
        count: without,
        ...asText,
      })
    )}</p>`,
    `<h3>${escape(t('ReligionReport.world.title'))}</h3>`,
    `<p>${escape(
      t('ReligionReport.world.count', {
        count: report.religions.length,
        allowed: Math.max(report.religionsAllowed, report.religions.length),
        left,
        ...asText,
      })
    )}</p>`,
    // Where the window puts the table of them (`worldTable`).
    report.religions.length === 0
      ? ''
      : '<div class="religion-report-world-table"></div>',
  ].join('');
};

/**
 * The world's religions, as the report's table shows them: their cities counted as `reportBody` counts them, the
 *  player's own from `follows` where it's given.
 */
export const worldRows = (
  report: ReportData | null | undefined,
  follows: OwnCityFollows | null = null
): WorldRow[] =>
  (report?.religions ?? []).map((religion) => ({
    religion,
    cities: followingOf(religion, follows),
  }));

const reportOf = (player: Player): ReportData | null =>
  (player as { religionReport?: ReportData | null }).religionReport ?? null;

// What each of the player's cities follows, as sent with it.
const followsOf = (player: Player): OwnCityFollows =>
  player.cities.map(
    (city) =>
      (city as { religion?: { follows: string | null } | null }).religion
        ?.follows ?? null
  );

/**
 * The Religion report, from the reports in the Game menu: the player's faith and what it gathers a turn, their
 *  pantheon and religion and the beliefs each holds, or why they can't found one yet, and the religions the world has
 *  and can have. Kept current while it's open, as the other reports are: what their own cities follow as each is sent,
 *  the rest each time the player is sent in full (each turn, and on founding or buying with faith).
 */
export class ReligionReport extends Window {
  #player: Player;
  // The belief link whose Civilopedia entry is open, by its key: closing the entry comes back to it, though the report
  //  has been drawn afresh since.
  #returnTo: string | null = null;
  // The world's religions, kept from one drawing to the next, so the column the player sorted by stays sorted.
  #table: ReportTable<WorldRow> = worldTable();
  #transport: Transport;
  #unwatch: () => void;

  constructor(player: Player, transport: Transport) {
    super(t('ReligionReport.title'), s('<div></div>'), {
      classes: 'religion-report',
    });

    this.#player = player;
    this.#transport = transport;

    this.update();

    this.element().addEventListener('click', (event) => {
      const link =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>(
              '.religion-belief[data-focus-key]'
            )
          : null;

      if (link !== null) {
        this.#returnTo = link.dataset.focusKey!;
      }
    });
    // A window closed over it gives the focus to the report itself: from a belief's entry, it goes on to the belief.
    //  Anywhere else the focus goes, it has come back by another way.
    this.element().addEventListener('focusin', (event) => {
      const key = this.#returnTo;

      if (event.target !== this.element() || key === null) {
        if (!(event.target as Element)?.matches?.('.religion-belief')) {
          this.#returnTo = null;
        }

        return;
      }

      this.#returnTo = null;
      this.#linkKeyed(key)?.focus();
    });

    // Its cities as well as the player: a religion spreading to one is sent with the city.
    this.#unwatch = watchPlayer(player, cityIds, (player) => {
      this.#player = player;

      this.update();
    });
  }

  override close() {
    this.#unwatch();

    return super.close();
  }

  // The belief link with `key`, as it's drawn now.
  #linkKeyed(key: string): HTMLElement | undefined {
    return Array.from(
      this.element().querySelectorAll<HTMLElement>('.religion-belief')
    ).find((link) => link.dataset.focusKey === key);
  }

  override update() {
    // A belief link the keyboard is on keeps the focus as the report's drawn afresh, as the city screen's controls do.
    const focused = document.activeElement,
      keepKey =
        focused instanceof HTMLElement &&
        this.element().contains(focused) &&
        focused.matches('.religion-belief') &&
        byKeyboard(focused)
          ? focused.dataset.focusKey ?? null
          : null;

    const report = reportOf(this.#player),
      follows = followsOf(this.#player);

    super.update(
      s(`<div class="religion-window">${reportBody(report, follows)}</div>`)
    );

    this.#table.update(worldRows(report, follows));
    this.element()
      .querySelector('.religion-report-world-table')
      ?.replaceWith(this.#table.element());

    // Each belief's name links to its Civilopedia entry, and says what it does when it's pointed at or reached by Tab.
    this.element()
      .querySelectorAll<HTMLElement>('.religion-belief[data-belief]')
      .forEach((place) =>
        place.replaceWith(
          beliefLink(
            this.#transport,
            place.dataset.belief!,
            `religion-report-belief:${place.dataset.where}:${place.dataset.belief}`
          )
        )
      );

    if (keepKey !== null) {
      (this.#linkKeyed(keepKey) ?? this.element()).focus();
    }
  }
}

export default ReligionReport;
