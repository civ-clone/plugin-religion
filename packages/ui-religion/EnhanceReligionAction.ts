/// <reference path="./images.d.ts" />
import beliefChoices, {
  BeliefChoiceAction,
  enterConfirms,
} from './beliefChoices';
import Action from '@civ-clone/ui-hud/components/Actions/Action';
import ActionWindow from '@civ-clone/ui-component-window/ActionWindow';
import { PlayerAction } from '@civ-clone/ui-protocol/types';
import Transport from '@civ-clone/ui-client/Transport';
import { escape } from '@civ-clone/ui-widgets/lib/html';
import missionary from './art/missionary.png';
import offerId from './offerId';
import { religionName } from './FoundReligionAction';
import { s } from '@dom111/element';
import { t } from 'i18next';

// What the page sends to answer it: the action's name, the id of the offer it was shown, which the worker matches to the
//  offer standing now, and the beliefs chosen, one for each of its picks, each by its class's name; or `decline`, not
//  now, which keeps the Great Prophet.
declare global {
  interface TransportPlayerActionMap {
    ReligionEnhancementOffered: {
      id: string;
      chosen?: string[];
      decline?: boolean;
    };
  }
}

// What the worker sends of a `ReligionEnhancementOffered`: the beliefs of each kind and the picks, the religion it
//  would enhance (`religionType`), as classes are sent, and the offer's id.
type EnhancementQuestion = PlayerAction &
  BeliefChoiceAction & {
    offer?: string;
    religionType?: { _: string } | null;
  };

/**
 * The question a player must answer once their Great Prophet has set out to enhance their religion, in the Next Turn
 *  queue: the beliefs of each kind it takes to choose from, a second follower belief and an enhancer belief, with what
 *  each does. Enhance uses the Great Prophet up; Not now keeps it.
 */
export class EnhanceReligionAction extends Action {
  #action: EnhancementQuestion;

  constructor(action: PlayerAction, transport: Transport) {
    super(action, transport);

    this.#action = action;
  }

  #send(answer: { chosen: string[] } | { decline: true }): void {
    this.transport().send('action', {
      name: 'ReligionEnhancementOffered',
      id: offerId(this.#action),
      ...answer,
    });

    this.complete();
  }

  override activate(): void {
    const religion = this.#action.religionType?._,
      beliefs = beliefChoices(this.#action),
      body = s(
        `<div class="religion-window"><p>${escape(
          t('Actions.EnhanceReligion.body', {
            religion:
              religion === undefined
                ? t('Actions.EnhanceReligion.yours')
                : religionName(religion),
          })
        )}</p>${beliefs.html}</div>`
      );

    beliefs.bind(body);

    // Enhances the religion with the beliefs chosen.
    const confirm = (window: { close(): void }): void => {
      // Read before the window closes (web-renderer#1939).
      const chosen = beliefs.chosen(body);

      window.close();
      this.#send({ chosen });
    };

    const actionWindow = new ActionWindow(
      t('Actions.EnhanceReligion.title'),
      body,
      {
        actions: {
          primary: {
            label: t('Actions.EnhanceReligion.confirm'),
            action: confirm,
          },
          later: {
            label: t('Actions.EnhanceReligion.later'),
            variant: 'quiet' as const,
            action: (window) => {
              window.close();
              this.#send({ decline: true });
            },
          },
          cancel: {
            label: t('Generic.cancel'),
            cancel: true,
            action: (window) => window.close(),
          },
        },
      }
    );

    enterConfirms(body, () => confirm(actionWindow));
  }

  override build(): void {
    const title = t('Actions.EnhanceReligion.title');

    this.append(
      s(
        `<button class="btn-bare enhance-religion small" title="${title}" aria-label="${title}"><img src="${missionary}" alt=""></button>`
      )
    );
  }
}

export default EnhanceReligionAction;
