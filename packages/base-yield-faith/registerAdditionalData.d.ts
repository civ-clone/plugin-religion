import { AdditionalDataRegistry } from '@civ-clone/core-data-object/AdditionalDataRegistry';
import AdditionalData from '@civ-clone/core-data-object/AdditionalData';
import Game from '@civ-clone/core-game/Game';
/**
 * Each player's faith, as their data says it, for a client to show: how much faith they have, as `faith`. As the
 *  engine's own packages give their players' treasuries and governments.
 */
export declare const getAdditionalData: (game?: Game) => AdditionalData[];
export declare const register: (
  game?: Game,
  additionalDataRegistry?: AdditionalDataRegistry
) => void;
export default register;
