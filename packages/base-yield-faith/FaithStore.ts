import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
import { defineExtension } from '@civ-clone/core-game/Extension';

/** How much faith a player has. */
export class FaithStore extends DataObject {
  static readonly transient = ['_faithStoreRegistry'];

  private _faithStoreRegistry: FaithStoreRegistry;
  private _player: Player;
  private _value: number;

  constructor(player: Player, registry: FaithStoreRegistry, value: number = 0) {
    super();

    this._faithStoreRegistry = registry;
    this._player = player;
    this._value = value;

    this.addKey('player', 'value');
  }

  add(value: number): void {
    this._value += value;
  }

  player(): Player {
    return this._player;
  }

  registry(): FaithStoreRegistry {
    return this._faithStoreRegistry;
  }

  /** Takes `value` from the store, if it has that much. Returns whether it did. */
  spend(value: number): boolean {
    if (value > this._value) {
      return false;
    }

    this._value -= value;

    return true;
  }

  value(): number {
    return this._value;
  }
}

export class FaithStoreRegistry extends EntityRegistry<FaithStore> {
  constructor() {
    super(FaithStore);
  }

  /** The player's store, made the first time it is asked for, so a game loaded from before has one too. */
  forPlayer(player: Player): FaithStore {
    const existing = this.entries().find((store) => store.player() === player);

    if (existing) {
      return existing;
    }

    const store = new FaithStore(player, this);

    this.register(store);

    return store;
  }
}

/** Each player's faith, saved with the game. */
export const faithStores = defineExtension('base-yield-faith:stores', {
  create: () => new FaithStoreRegistry(),
  disposition: 'state',
  collaborator: '_faithStoreRegistry',
});

export default FaithStore;
