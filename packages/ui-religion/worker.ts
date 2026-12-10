import Faith from '@civ-clone/base-yield-faith/Faith';
import BuyWithFaith from '@civ-clone/core-religion/BuyWithFaith';
import { typeNameOf } from '@civ-clone/core-data-object/DataObject';
import FoundPantheon from '@civ-clone/core-religion/FoundPantheon';
import FoundReligion from '@civ-clone/core-religion/FoundReligion';
import GreatProphet from '@civ-clone/religion/GreatProphet';
import HolySite from '@civ-clone/religion/HolySite';
import Missionary from '@civ-clone/religion/Missionary';
import Pantheon from '@civ-clone/core-religion/Pantheon';
import Religion from '@civ-clone/core-religion/Religion';
import Shrine from '@civ-clone/religion/Shrine';
import { cityReligion } from '@civ-clone/religion/registerAdditionalData';
import Notification from '@civ-clone/ui-protocol/Notification';
import Player from '@civ-clone/core-player/Player';
import { contribute } from '@civ-clone/ui-worker-client/contributions';
import { instance as engine } from '@civ-clone/core-engine/Engine';

// A founding the page asked for and this refused, told to that player, rather than nothing happening: a belief the
//  offer doesn't hold, or faith they no longer have. The page is sent the player again, with what they're offered now.
//  One for an offer that has gone since the page was sent it is refused by the renderer before it gets here, as any
//  player action is that no longer stands.
const NOT_FOUNDED = 'religion:not-founded';

const refuse = (
  ctx: { patches: { player(): void }; player(): Player },
  kind: 'pantheon' | 'religion'
): false => {
  ctx.patches.player();
  engine.emit(NOT_FOUNDED, ctx.player(), kind);

  return false;
};

// Religion's worker part, loaded in a game that has it:
//  - a player who founds a religion or a pantheon, or buys with faith, from the page does, and the page is sent what
//    changed. A founding refused is told to them;
//  - Faith, Pantheon and Religion are concepts in the Civilopedia, linked to each other, and Faith and Religion to the
//    Missionary;
//  - another player's city shows its religion, as last seen, as the player's own cities do.
contribute('@civ-clone/ui-religion', {
  actionHandlers: [
    [
      BuyWithFaith,
      async (ctx, action, playerAction: BuyWithFaith): Promise<boolean> => {
        // Only the offer the page was shown: the same item, at the same cost.
        if (
          action.item !== typeNameOf(playerAction.item()) ||
          action.cost !== playerAction.cost() ||
          !playerAction.buy()
        ) {
          console.warn(
            `not bought with faith in ${String(action.id)}: ${String(
              action.item
            )} for ${String(action.cost)}`
          );

          return false;
        }

        // The player's faith, and the city, whose offer has changed: the unit itself is sent as any unit made is.
        ctx.patches.player();
        ctx.patches.city(playerAction.city());

        return false;
      },
    ],
    [
      FoundReligion,
      async (ctx, action, playerAction: FoundReligion): Promise<boolean> => {
        // The belief chosen, by its class's name, where beliefs are offered: only one the offer holds.
        const chosen =
          typeof action.chosen === 'string'
            ? playerAction.value().named(action.chosen)
            : null;

        if (
          (typeof action.chosen === 'string' && chosen === null) ||
          !playerAction.choose(chosen)
        ) {
          console.warn(`religion not founded with: ${String(action.chosen)}`);

          return refuse(ctx, 'religion');
        }

        // The player's faith, and their cities' yields: the holy city's, now it follows a religion.
        ctx.patches.player();
        ctx.patches.cities();

        return false;
      },
    ],
    [
      FoundPantheon,
      async (ctx, action, playerAction: FoundPantheon): Promise<boolean> => {
        // The belief chosen, by its class's name: only one the offer holds, so a page can't choose one it wasn't
        //  offered.
        const belief = playerAction.value().named(String(action.chosen ?? ''));

        if (belief === null || !playerAction.choose(belief)) {
          console.warn(`pantheon not founded on: ${String(action.chosen)}`);

          return refuse(ctx, 'pantheon');
        }

        // The player's faith and pantheon, and their cities' yields, which a belief may change.
        ctx.patches.player();
        ctx.patches.cities();

        return false;
      },
    ],
  ],
  notifications: [
    [
      NOT_FOUNDED,
      (ctx, player: Player, kind: 'pantheon' | 'religion') =>
        player === ctx.player()
          ? new Notification(`Religion.not-founded.${kind}`, {})
          : null,
    ],
  ],
  foreign: {
    City: {
      religion: (city) => cityReligion(city),
    },
  },
  // What a city could buy with its player's faith is that player's own: a Diplomat investigating it isn't told.
  ownerOnly: { City: ['faithPurchase'] },
  civilopedia: () => [
    { Item: Faith, kind: 'concept', links: [Pantheon, Religion, Missionary] },
    { Item: Pantheon, kind: 'concept', links: [Faith, Religion, Shrine] },
    {
      Item: Religion,
      kind: 'concept',
      links: [Faith, Pantheon, Missionary, GreatProphet],
    },
    // The Holy Site has its page as a tile improvement, from the rules: its links are added to it.
    { Item: HolySite, kind: 'tileImprovement', links: [GreatProphet, Faith] },
  ],
});
