/// <reference path="./images.d.ts" />
import Action from '@civ-clone/ui-hud/components/Actions/Action';
import ConfirmationWindow from '@civ-clone/ui-component-window/ConfirmationWindow';
import { PlayerAction } from '@civ-clone/ui-protocol/types';
import Transport from '@civ-clone/ui-client/Transport';
import missionary from './art/missionary.png';
import { s } from '@dom111/element';
import { t } from 'i18next';

// What the page sends to found one: the action's name, and the id of the offer it was shown, which the worker
//  matches to the offer standing now. An offer that has changed since isn't taken. The renderer's map of what each
//  action sends is open to plugins.
declare global {
  interface TransportPlayerActionMap {
    FoundReligion: { id: string };
  }
}

// What the worker sends of a `FoundReligion`: its religion, as a class is sent, and what founding it costs.
type FoundReligionOffer = PlayerAction & {
  cost?: number;
  religion?: { _: string };
};

/** The religion's name, as the add-on's translations have it. */
export const religionName = (religion: string): string =>
  t(`Religion.name.${religion}`, { defaultValue: religion });

/**
 * A button beside End Turn while the player can found a religion: it asks first, as founding spends their faith, and
 *  then sends it.
 */
export class FoundReligionAction extends Action {
  #action: FoundReligionOffer;

  constructor(action: PlayerAction, transport: Transport) {
    super(action, transport);

    this.#action = action;
  }

  #offer(): { cost: number; religion: string } {
    const action = this.#action;

    return {
      cost: action.cost ?? 0,
      religion: religionName(action.religion?._ ?? ''),
    };
  }

  override activate(): void {
    const offer = this.#offer();

    new ConfirmationWindow(
      t('Actions.FoundReligion.title'),
      t('Actions.FoundReligion.body', offer),
      () => {
        this.transport().send('action', {
          name: 'FoundReligion',
          id: this.#action.value?.id ?? '',
        });

        this.complete();
      },
      { okLabel: 'Actions.FoundReligion.confirm' }
    );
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
