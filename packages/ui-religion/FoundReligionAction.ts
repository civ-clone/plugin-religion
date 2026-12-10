/// <reference path="./images.d.ts" />
import Action from '@civ-clone/ui-hud/components/Actions/Action';
import ActionWindow from '@civ-clone/ui-component-window/ActionWindow';
import ConfirmationWindow from '@civ-clone/ui-component-window/ConfirmationWindow';
import { beliefName } from './FoundPantheonAction';
import { escape } from '@civ-clone/ui-widgets/lib/html';
import { PlayerAction } from '@civ-clone/ui-protocol/types';
import Transport from '@civ-clone/ui-client/Transport';
import missionary from './art/missionary.png';
import offerId from './offerId';
import { s } from '@dom111/element';
import { t } from 'i18next';

// What the page sends to found one: the action's name, the id of the offer it was shown, which the worker matches to
//  the offer standing now, and the belief chosen, where beliefs are offered. An offer that has changed since isn't
//  taken. The renderer's map of what each action sends is open to plugins.
declare global {
  interface TransportPlayerActionMap {
    FoundReligion: { id: string; chosen?: string };
    // The question asked the first time: answered the same way, or with `decline`, not now.
    ReligionOffered: { id: string; chosen?: string; decline?: boolean };
  }
}

// What the worker sends of a `FoundReligion`: its religion, as a class is sent, and what founding it costs.
type FoundReligionOffer = PlayerAction & {
  beliefs?: { _: string }[];
  cost?: number;
  // The id of the offer, which is sent back to take it: the value is a reference the page can't follow to an offer
  //  made since it was last sent the whole player.
  offer?: string;
  religion?: { _: string };
};

/** The religion's name, as the add-on's translations have it. */
export const religionName = (religion: string): string =>
  t(`Religion.name.${religion}`, { defaultValue: religion });

/**
 * A button beside End Turn while the player can found a religion: it asks first, as founding spends their faith, and
 *  then sends it. Where religion beliefs are offered, it asks which the religion is founded with.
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

  #offer(): { cost: number; religion: string } {
    const action = this.#action;

    return {
      cost: action.cost ?? 0,
      religion: religionName(action.religion?._ ?? ''),
    };
  }

  override activate(): void {
    const offer = this.#offer(),
      beliefs = (this.#action.beliefs ?? []).map(({ _ }) => _);

    if (beliefs.length > 0) {
      this.#choose(offer, beliefs);

      return;
    }

    // The question, with no beliefs to choose: found it, not now, or close it to answer later this turn.
    if (this.#question()) {
      new ActionWindow(
        t('Actions.FoundReligion.title'),
        t('Actions.FoundReligion.body', offer),
        {
          actions: {
            primary: {
              label: t('Actions.FoundReligion.confirm'),
              action: (window) => {
                this.transport().send('action', {
                  name: this.#name(),
                  id: offerId(this.#action),
                });

                window.close();
                this.complete();
              },
            },
            later: {
              label: t('Actions.ReligionOffered.later'),
              variant: 'quiet' as const,
              action: (window) => {
                window.close();
                this.#later();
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

      return;
    }

    new ConfirmationWindow(
      t('Actions.FoundReligion.title'),
      t('Actions.FoundReligion.body', offer),
      () => {
        this.transport().send('action', {
          name: this.#name(),
          id: offerId(this.#action),
        });

        this.complete();
      },
      { okLabel: 'Actions.FoundReligion.confirm' }
    );
  }

  // The beliefs it may be founded with, what each does, and a button for each, which founds it with that one.
  #choose(offer: { cost: number; religion: string }, beliefs: string[]): void {
    const body = s(
      `<div class="religion-window"><p>${escape(
        t('Actions.FoundReligion.choose', offer)
      )}</p><dl class="religion-beliefs">${beliefs
        .map(
          (belief) =>
            `<dt>${escape(beliefName(belief))}</dt><dd>${escape(
              t(`Belief.text.${belief}`, { defaultValue: '' })
            )}</dd>`
        )
        .join('')}</dl></div>`
    );

    new ActionWindow(t('Actions.FoundReligion.title'), body, {
      actions: {
        ...Object.fromEntries(
          beliefs.map((belief, index) => [
            index === 0 ? 'primary' : belief,
            {
              label: beliefName(belief),
              variant: 'secondary' as const,
              action: (window) => {
                this.transport().send('action', {
                  name: this.#name(),
                  id: offerId(this.#action),
                  chosen: belief,
                });

                window.close();
                this.complete();
              },
            },
          ])
        ),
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
    });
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
