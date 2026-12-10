import Faith from '@civ-clone/base-yield-faith/Faith';
import FoundReligion from '@civ-clone/core-religion/FoundReligion';
import Missionary from '@civ-clone/religion/Missionary';
import Religion from '@civ-clone/core-religion/Religion';
import { cityReligion } from '@civ-clone/religion/registerAdditionalData';
import { contribute } from '@civ-clone/ui-worker-client/contributions';

// Religion's worker part, loaded in a game that has it:
//  - a player who founds a religion from the page founds it, and the page is sent what changed;
//  - Faith and Religion are concepts in the Civilopedia, linked to each other and to the Missionary;
//  - another player's city shows its religion, as last seen, as the player's own cities do.
contribute('@civ-clone/ui-religion', {
  actionHandlers: [
    [
      FoundReligion,
      async (ctx, action, playerAction: FoundReligion): Promise<boolean> => {
        playerAction.perform();

        // The player's faith, and their cities' yields: the holy city's, now it follows a religion.
        ctx.patches.player();
        ctx.patches.cities();

        return false;
      },
    ],
  ],
  foreign: {
    City: {
      religion: (city) => cityReligion(city),
    },
  },
  civilopedia: () => [
    { Item: Faith, kind: 'concept', links: [Religion, Missionary] },
    { Item: Religion, kind: 'concept', links: [Faith, Missionary] },
  ],
});
