import Transport from '@civ-clone/ui-client/Transport';
import entryLink from '@civ-clone/ui-reports/components/lib/entryLink';
import { escape } from '@civ-clone/ui-widgets/lib/html';
import tooltip from '@civ-clone/ui-component-tooltip/Tooltip';
import { beliefName } from './beliefChoices';
import { t } from 'i18next';

/** The kinds the beliefs' Civilopedia entries are listed under, as the worker part lists them. */
export const beliefKinds = [
  'pantheonBelief',
  'founderBelief',
  'followerBelief',
  'enhancerBelief',
  'religionBelief',
];

/** What a belief does, as the windows that offer it say it, with its yields marked: empty for one with no words. */
export const beliefText = (belief: string): string =>
  t(`Belief.text.${belief}`, { defaultValue: '' });

/**
 * A belief's name, as a link to its Civilopedia entry, with what it does in a tooltip, shown on hover or when it's
 *  reached by the keyboard. `key` names it for the tooltip, so one open over it stays open when it's drawn again.
 */
export const beliefLink = (
  transport: Transport,
  belief: string,
  key: string | null = null
): HTMLElement => {
  const link = entryLink(
      transport,
      belief,
      beliefKinds,
      escape(beliefName(belief)),
      'religion-belief'
    ),
    text = beliefText(belief);

  if (text === '') {
    return link;
  }

  // Opening the entry puts the Civilopedia where the tooltip was, and the pointer that opened it still rests on the name:
  //  the tooltip goes, and one about to open doesn't, as if the pointer had left.
  link.addEventListener('click', () =>
    link.dispatchEvent(new Event('mouseleave'))
  );

  // Which it is, so the focus can be found again on it once it's drawn afresh.
  if (key !== null) {
    link.dataset.focusKey = key;
  }

  return tooltip(
    link,
    () => {
      const benefit = document.createElement('span'),
        hint = document.createElement('span');

      benefit.className = 'religion-belief-benefit';
      benefit.textContent = text;
      // What the name does, which the link's own title said before the tooltip took its place.
      hint.className = 'religion-belief-hint';
      hint.textContent = t('Civilopedia.open-entry', {
        name: beliefName(belief),
      });

      return {
        title: beliefName(belief),
        rows: link.matches('button')
          ? [
              [benefit, ''],
              [hint, ''],
            ]
          : [[benefit, '']],
      };
    },
    { key }
  );
};

/**
 * `text` with `belief`'s link where `{{belief}}` goes in it: a translation with the belief's name in it, such as
 *  "Belief: {{belief}}", whose words go round the link, in whatever order the language puts them.
 */
export const withBeliefLink = (
  translation: string,
  options: object,
  link: HTMLElement
): Node[] => {
  const PLACE = '\u{E000}',
    [before, after = ''] = t(translation, {
      ...options,
      belief: PLACE,
      interpolation: { escapeValue: false },
    }).split(PLACE);

  return [
    ...(before === '' ? [] : [document.createTextNode(before)]),
    link,
    ...(after === '' ? [] : [document.createTextNode(after)]),
  ];
};
