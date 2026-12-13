import type {
  ReligionReport as ReportData,
  ReportedReligion,
} from '@civ-clone/religion/lib/report';
import { Player } from '@civ-clone/ui-protocol/types';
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

// Text set as text, so a name with an angle bracket or an ampersand is safe.
const asText = { interpolation: { escapeValue: false } };

// A civilization's name, as the game's setup names it.
const civilizationName = (name: string): string =>
  t(`${name}.name`, { defaultValue: name, ns: 'civilization' });

// A belief's name, where the window puts its link to the belief's Civilopedia entry (`ReligionReport#update`).
const beliefPlace = (name: string): string =>
  `<span class="religion-belief" data-belief="${escape(name)}">${escape(
    beliefName(name)
  )}</span>`;

// A belief, and what it does.
const belief = (name: string): string =>
  `<dt>${beliefPlace(name)}</dt><dd>${escape(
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

// One religion of the world's: who founded it, what it holds, and how many cities follow it, `cities`.
const religionRow = (religion: ReportedReligion, cities: number): string =>
  `<tr${religion.own ? ' class="own"' : ''}><th scope="row">${religionIconHTML(
    religion.religion
  )}${escape(religionName(religion.religion))}</th><td>${escape(
    religion.founder === null
      ? t('ReligionReport.unknown-founder')
      : civilizationName(religion.founder)
  )}</td><td>${religion.beliefs.map(beliefPlace).join(', ')}</td><td>${escape(
    t('ReligionReport.world.following', { count: cities, ...asText })
  )}</td></tr>`;

/**
 * What each of the player's cities follows, by the religion's class's name, or null: as the city screen shows it, sent
 *  with each city as a religion spreads, so it's current between the report's own updates.
 */
export type OwnCityFollows = (string | null)[];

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
    // How many cities follow `religion`: the others' as last sent, the player's own as they are now.
    followingOf = (religion: ReportedReligion): number =>
      follows === null
        ? religion.cities
        : Math.max(0, religion.cities - religion.ownCities) +
          follows.filter((name) => name === religion.religion).length,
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
      : `<dl class="religion-report-beliefs">${belief(report.pantheon)}</dl>`,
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
            .map(belief)
            .join('')}</dl>`,
          `<p>${escape(
            t('ReligionReport.following', {
              count: followingOf(own),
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
    report.religions.length === 0
      ? ''
      : `<table class="religion-report-world ui-report-table"><thead><tr><th scope="col">${escape(
          t('ReligionReport.world.religion')
        )}</th><th scope="col">${escape(
          t('ReligionReport.world.founder')
        )}</th><th scope="col">${escape(
          t('ReligionReport.world.beliefs')
        )}</th><th scope="col">${escape(
          t('ReligionReport.world.cities')
        )}</th></tr></thead><tbody>${report.religions
          .map((religion) => religionRow(religion, followingOf(religion)))
          .join('')}</tbody></table>`,
  ].join('');
};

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
  #transport: Transport;
  #unwatch: () => void;

  constructor(player: Player, transport: Transport) {
    super(t('ReligionReport.title'), s('<div></div>'), {
      classes: 'religion-report',
    });

    this.#player = player;
    this.#transport = transport;

    this.update();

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

  override update() {
    super.update(
      s(
        `<div class="religion-window">${reportBody(
          reportOf(this.#player),
          followsOf(this.#player)
        )}</div>`
      )
    );

    // Each belief's name links to its Civilopedia entry, and says what it does when it's pointed at or reached by Tab.
    this.element()
      .querySelectorAll<HTMLElement>('.religion-belief[data-belief]')
      .forEach((place, index) =>
        place.replaceWith(
          beliefLink(
            this.#transport,
            place.dataset.belief!,
            `religion-report-belief:${index}:${place.dataset.belief}`
          )
        )
      );
  }
}

export default ReligionReport;
