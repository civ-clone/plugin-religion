/// <reference path="./images.d.ts" />
import Action from '@civ-clone/ui-hud/components/Actions/Action';
import ActionWindow from '@civ-clone/ui-component-window/ActionWindow';
import { PlayerAction } from '@civ-clone/ui-protocol/types';
import Transport from '@civ-clone/ui-client/Transport';
import { escape } from '@civ-clone/ui-widgets/lib/html';
import missionary from './art/missionary.png';
import beliefChoices, { beliefName, enterConfirms } from './beliefChoices';
import offerId from './offerId';
import { s } from '@dom111/element';
import { t } from 'i18next';

// What the page sends to found one: the action's name, the id of the offer it was shown, which the worker matches to
//  the offer standing now, and the belief chosen, by its class's name, which the worker takes only if that offer holds
//  it.
declare global {
  interface TransportPlayerActionMap {
    FoundPantheon: { id: string; chosen: string };
    // The question asked the first time: answered the same way, or with `decline`, not now.
    PantheonOffered: { id: string; chosen?: string; decline?: boolean };
  }
}

// What the worker sends of a `FoundPantheon`: its beliefs, as classes are sent, and what founding one costs.
type FoundPantheonOffer = PlayerAction & {
  beliefs?: { _: string }[];
  cost?: number;
  // The id of the offer, which is sent back to take it, as the value (`{ offer }`) holds it too.
  offer?: string;
};

// A belief's name, as the add-on's translations have it: where it's always been imported from.
export { beliefName };

/**
 * A button beside End Turn while the player can found a pantheon: it shows the beliefs they may choose from, a radio
 *  button for each with what it does, and what founding costs, and sends the one chosen. The first time they can, it's a question they must
 *  answer (`PantheonOffered`), in the Next Turn queue: its window also has Not now, which leaves it as a standing
 *  offer.
 */
export class FoundPantheonAction extends Action {
  #action: FoundPantheonOffer;

  constructor(action: PlayerAction, transport: Transport) {
    super(action, transport);

    this.#action = action;
  }

  // Whether this is the question asked the first time, rather than the standing offer.
  #question(): boolean {
    return this.#action._ === 'PantheonOffered';
  }

  override activate(): void {
    // A radio button for each belief, with what it does, as there may be many.
    const beliefs = beliefChoices(
        {
          beliefs: this.#action.beliefs ?? [],
          picks: [null],
        },
        // The window's own words ask for it.
        null
      ),
      body = s(
        `<div class="religion-window"><p>${escape(
          t('Actions.FoundPantheon.body', { cost: this.#action.cost ?? 0 })
        )}</p>${beliefs.html}</div>`
      );

    // Founds the pantheon on the belief chosen.
    const confirm = (window: { close(): void }): void => {
      // Read before the window closes (web-renderer#1939).
      const [belief] = beliefs.chosen(body);

      window.close();

      if (belief === undefined) {
        return;
      }

      this.transport().send('action', {
        name: this.#question() ? 'PantheonOffered' : 'FoundPantheon',
        id: offerId(this.#action),
        chosen: belief,
      });

      this.complete();
    };

    const actionWindow = new ActionWindow(
      t('Actions.FoundPantheon.title'),
      body,
      {
        actions: {
          // With no belief offered, nothing to found.
          ...(beliefs.html === ''
            ? {}
            : {
                primary: {
                  label: t('Actions.FoundPantheon.confirm'),
                  action: confirm,
                },
              }),
          ...(this.#question()
            ? {
                later: {
                  label: t('Actions.PantheonOffered.later'),
                  variant: 'quiet' as const,
                  action: (window) => {
                    this.transport().send('action', {
                      name: 'PantheonOffered',
                      id: offerId(this.#action),
                      decline: true,
                    });

                    window.close();
                    this.complete();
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

    if (beliefs.html !== '') {
      enterConfirms(body, () => confirm(actionWindow));
    }
  }

  override build(): void {
    const title = t('Actions.FoundPantheon.title');

    this.append(
      s(
        `<button class="btn-bare found-pantheon small" title="${title}" aria-label="${title}"><img src="${missionary}" alt=""></button>`
      )
    );
  }
}

export default FoundPantheonAction;
