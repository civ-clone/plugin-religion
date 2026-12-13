/// <reference path="./images.d.ts" />
import Action from '@civ-clone/ui-hud/components/Actions/Action';
import ActionWindow from '@civ-clone/ui-component-window/ActionWindow';
import beliefChoices, {
  BeliefChoiceAction,
  enterConfirms,
} from './beliefChoices';
import { escape } from '@civ-clone/ui-widgets/lib/html';
import { PlayerAction } from '@civ-clone/ui-protocol/types';
import Transport from '@civ-clone/ui-client/Transport';
import missionary from './art/missionary.png';
import offerId from './offerId';
import { religionIconHTML } from './religionIcons';
import { s } from '@dom111/element';
import { t } from 'i18next';

// What the page sends to found one: the action's name, the id of the offer it was shown, which the worker matches to
//  the offer standing now, the religion chosen, and the beliefs chosen, one of each kind offered, each by its class's
//  name. An offer that has changed since isn't taken. The renderer's map of what each action sends is open to plugins.
declare global {
  interface TransportPlayerActionMap {
    FoundReligion: { id: string; religion?: string; chosen?: string[] };
    // The question asked the first time: answered the same way, or with `decline`, not now.
    ReligionOffered: {
      id: string;
      religion?: string;
      chosen?: string[];
      decline?: boolean;
    };
  }
}

// What the worker sends of a `FoundReligion`: the religions it may found and its beliefs, as classes are sent, and what
//  founding costs.
type FoundReligionOffer = PlayerAction &
  BeliefChoiceAction & {
    cost?: number;
    // The id of the offer, which is sent back to take it, as the value (`{ offer }`) holds it too.
    offer?: string;
    // The one religion a worker from before players chose offers.
    religion?: { _: string };
    religions?: { _: string }[];
  };

/** The religion's name, as the add-on's translations have it. */
export const religionName = (religion: string): string =>
  t(`Religion.name.${religion}`, { defaultValue: religion });

// Each window's religion choices are a radio group of their own.
let windows = 0;

/**
 * A button beside End Turn while the player can found a religion. Its window shows the religions they may choose
 *  from, each by its icon and name, the first chosen to begin with, and what founding costs, as it spends their faith.
 *  Where religion beliefs are offered, it shows those of each kind to choose one from, a founder belief and a follower
 *  belief, with what each does; one button founds the religion chosen with them. The first time they can, it's a question they must answer
 *  (`ReligionOffered`), in the Next Turn queue: its window also has Not now, which leaves it as a standing offer.
 */
export class FoundReligionAction extends Action {
  #action: FoundReligionOffer;

  constructor(action: PlayerAction, transport: Transport) {
    super(action, transport);

    this.#action = action;
  }

  // Whether this is the question asked the first time, rather than the standing offer.
  #question(): boolean {
    return this.#action._ === 'ReligionOffered';
  }

  #name(): 'FoundReligion' | 'ReligionOffered' {
    return this.#question() ? 'ReligionOffered' : 'FoundReligion';
  }

  // Not now, for the question: it's answered, and stands as an offer to take later.
  #later(): void {
    this.transport().send('action', {
      name: 'ReligionOffered',
      id: offerId(this.#action),
      decline: true,
    });

    this.complete();
  }

  // The religions it may found, by their classes' names: the one a worker from before players chose offers, if that's
  //  all there is.
  #religions(): string[] {
    const { religion, religions } = this.#action;

    return (religions ?? (religion === undefined ? [] : [religion])).map(
      ({ _ }) => _
    );
  }

  // Founds the religion chosen, with the beliefs chosen.
  #found(religion: string, beliefs: string[]): void {
    this.transport().send('action', {
      name: this.#name(),
      id: offerId(this.#action),
      religion,
      chosen: beliefs,
    });

    this.complete();
  }

  override activate(): void {
    const cost = this.#action.cost ?? 0,
      religions = this.#religions(),
      beliefs = beliefChoices(this.#action),
      group = `found-religion-${++windows}`,
      body = s(
        `<div class="religion-window"><p>${escape(
          t('Actions.FoundReligion.body', {
            cost,
            // Only the last religion left, where there's no choosing.
            context: religions.length === 1 ? 'last' : undefined,
          })
        )}</p><fieldset class="religion-choices"><legend>${escape(
          t('Actions.FoundReligion.religion', {
            context: religions.length === 1 ? 'last' : undefined,
          })
        )}</legend>${religions
          .map(
            (religion, index) =>
              `<label class="religion-choice"><input type="radio" name="${group}" value="${escape(
                religion
              )}"${index === 0 ? ' checked' : ''}>${religionIconHTML(
                religion
              )}<span>${escape(religionName(religion))}</span></label>`
          )
          .join('')}</fieldset>${beliefs.html}</div>`
      ),
      // The religion chosen when a button is pressed. Read it before the window closes: the modern chrome's fade-out
      //  copies the window, radios and all, and the copy's checked radio joins this one's group and unchecks it, so a
      //  later read finds none and falls back to the first religion. The beliefs likewise.
      chosen = (): string =>
        body.querySelector<HTMLInputElement>(`input[name="${group}"]:checked`)
          ?.value ??
        religions[0] ??
        '',
      confirm = (window: { close(): void }): void => {
        const religion = chosen(),
          chosenBeliefs = beliefs.chosen(body);

        window.close();
        this.#found(religion, chosenBeliefs);
      },
      found = {
        primary: {
          label: t('Actions.FoundReligion.confirm'),
          action: confirm,
        },
      };

    beliefs.bind(body);

    const actionWindow = new ActionWindow(
      t('Actions.FoundReligion.title'),
      body,
      {
        actions: {
          ...found,
          ...(this.#question()
            ? {
                later: {
                  label: t('Actions.ReligionOffered.later'),
                  variant: 'quiet' as const,
                  action: (window) => {
                    window.close();
                    this.#later();
                  },
                },
              }
            : {}),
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
    const title = t('Actions.FoundReligion.title');

    this.append(
      s(
        `<button class="btn-bare found-religion small" title="${title}" aria-label="${title}"><img src="${missionary}" alt=""></button>`
      )
    );
  }
}

export default FoundReligionAction;
