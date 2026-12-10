import type {
  ReligionReport as ReportData,
  ReportedReligion,
} from '@civ-clone/religion/lib/report';
import { Player } from '@civ-clone/ui-protocol/types';
import Window from '@civ-clone/ui-component-window/Window';
import { beliefName } from './FoundPantheonAction';
import { escape } from '@civ-clone/ui-widgets/lib/html';
import { religionName } from './FoundReligionAction';
import { s } from '@dom111/element';
import { t } from 'i18next';
import watchPlayer from '@civ-clone/ui-reports/components/lib/watchPlayer';

// Text set as text, so a name with an angle bracket or an ampersand is safe.
const asText = { interpolation: { escapeValue: false } };

// A civilization's name, as the game's setup names it.
const civilizationName = (name: string): string =>
  t(`${name}.name`, { defaultValue: name, ns: 'civilization' });

// A belief, and what it does.
const belief = (name: string): string =>
  `<dt>${escape(beliefName(name))}</dt><dd>${escape(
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

// One religion of the world's: who founded it, when, what it holds, and how far it has spread.
const religionRow = (religion: ReportedReligion): string =>
  `<tr${religion.own ? ' class="own"' : ''}><th scope="row">${escape(
    religionName(religion.religion)
  )}</th><td>${escape(
    religion.founder === null
      ? t('ReligionReport.unknown-founder')
      : civilizationName(religion.founder)
  )}</td><td>${escape(
    religion.beliefs.map((name) => beliefName(name)).join(', ')
  )}</td><td>${religion.cities}</td></tr>`;

/** The window's body: the player's faith, pantheon and religion, then the world's religions. */
export const reportBody = (report: ReportData | null | undefined): string => {
  if (report === null || report === undefined) {
    return `<p>${escape(t('ReligionReport.none'))}</p>`;
  }

  const own = report.religions.find((religion) => religion.own) ?? null,
    left = Math.max(0, report.religionsAllowed - report.religions.length);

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
          `<p>${escape(
            t(
              own.holyCity === null
                ? 'ReligionReport.founded'
                : 'ReligionReport.founded-holy',
              {
                religion: religionName(own.religion),
                turn: own.turn,
                city: own.holyCity ?? '',
                ...asText,
              }
            )
          )}</p>`,
          `<dl class="religion-report-beliefs">${own.beliefs
            .map(belief)
            .join('')}</dl>`,
          `<p>${escape(
            t('ReligionReport.following', {
              count: own.cities,
              own: own.ownCities,
              ...asText,
            })
          )}</p>`,
        ].join(''),
    `<p>${escape(
      t('ReligionReport.without', {
        count: report.citiesWithoutReligion,
        ...asText,
      })
    )}</p>`,
    `<h3>${escape(t('ReligionReport.world.title'))}</h3>`,
    `<p>${escape(
      t('ReligionReport.world.count', {
        count: report.religions.length,
        allowed: report.religionsAllowed,
        left,
        ...asText,
      })
    )}</p>`,
    report.religions.length === 0
      ? ''
      : `<table class="religion-report-world"><thead><tr><th scope="col">${escape(
          t('ReligionReport.world.religion')
        )}</th><th scope="col">${escape(
          t('ReligionReport.world.founder')
        )}</th><th scope="col">${escape(
          t('ReligionReport.world.beliefs')
        )}</th><th scope="col">${escape(
          t('ReligionReport.world.cities')
        )}</th></tr></thead><tbody>${report.religions
          .map(religionRow)
          .join('')}</tbody></table>`,
  ].join('');
};

const reportOf = (player: Player): ReportData | null =>
  (player as { religionReport?: ReportData | null }).religionReport ?? null;

/**
 * The Religion report, from the reports in the Game menu: the player's faith and what it gathers a turn, their
 *  pantheon and religion and the beliefs each holds, or why they can't found one yet, and the religions the world has
 *  and can have. Kept current while it's open, as the other reports are.
 */
export class ReligionReport extends Window {
  #player: Player;
  #unwatch: () => void;

  constructor(player: Player) {
    super(t('ReligionReport.title'), s('<div></div>'), {
      classes: 'religion-report',
    });

    this.#player = player;

    this.update();

    this.#unwatch = watchPlayer(
      player,
      () => [],
      (player) => {
        this.#player = player;

        this.update();
      }
    );
  }

  override close() {
    this.#unwatch();

    return super.close();
  }

  override update() {
    super.update(s(`<div>${reportBody(reportOf(this.#player))}</div>`));
  }
}

export default ReligionReport;
