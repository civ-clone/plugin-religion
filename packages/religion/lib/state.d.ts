import FoundedReligion, {
  FoundedReligionRegistry,
} from '@civ-clone/core-religion/FoundedReligion';
import { ReligionType } from '@civ-clone/core-religion/Religion';
import City from '@civ-clone/core-city/City';
import { CityPressureRegistry } from '@civ-clone/core-religion/CityPressure';
import { FaithStore } from '@civ-clone/base-yield-faith/FaithStore';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
/** What the add-on reads of a game's religion, faith and cities: one per game. */
export declare class ReligionState {
  private _game;
  private _turn;
  constructor(game: Game, turn: () => number);
  founded(): FoundedReligionRegistry;
  pressures(): CityPressureRegistry;
  store(player: Player): FaithStore;
  size(city: City): number;
  /** The religion `city` follows, if any. */
  majority(city: City): FoundedReligion | null;
  /** What founding the next religion costs. */
  foundingCost(): number;
  /** The religion `player` would found now, or null when they can't: one each, while there are religions left. */
  offerFor(player: Player): ReligionType | null;
  /** Founds `religion` for `player`, in their first city, if they still can: spends the faith, and converts the city. */
  found(player: Player, religion: ReligionType): FoundedReligion | null;
}
export default ReligionState;
