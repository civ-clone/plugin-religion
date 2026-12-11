import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
import { defineExtension } from '@civ-clone/core-game/Extension';

/** What a player founds: a pantheon or a religion. */
export type FoundingKind = 'pantheon' | 'religion';

/**
 * That a player has been asked whether to found a pantheon or a religion, and answered: from then on it's a standing
 *  offer (`ReligionState#asked`). Saved, so a load doesn't ask again; a save from before it was has none, and each
 *  player who can still found is asked once more.
 */
export class FoundingAsked extends DataObject {
  static readonly transient = ['_foundingAskedRegistry'];

  private _foundingAskedRegistry: FoundingAskedRegistry;
  private _kind: FoundingKind;
  private _player: Player;

  constructor(
    player: Player,
    kind: FoundingKind,
    registry: FoundingAskedRegistry
  ) {
    super();

    this._foundingAskedRegistry = registry;
    this._kind = kind;
    this._player = player;

    this.addKey('kind', 'player');
  }

  kind(): FoundingKind {
    return this._kind;
  }

  player(): Player {
    return this._player;
  }

  registry(): FoundingAskedRegistry {
    return this._foundingAskedRegistry;
  }
}

export class FoundingAskedRegistry extends EntityRegistry<FoundingAsked> {
  // Each player's records: a player's never changes.
  private _byPlayer = this.index((asked) => asked.player());

  constructor() {
    super(FoundingAsked);
  }

  /** Whether `player` has been asked whether to found `kind`. */
  has(player: Player, kind: FoundingKind): boolean {
    return this._byPlayer.get(player).some((asked) => asked.kind() === kind);
  }

  /** `player` has been asked whether to found `kind`, and answered: once only. */
  add(player: Player, kind: FoundingKind): void {
    if (!this.has(player, kind)) {
      this.register(new FoundingAsked(player, kind, this));
    }
  }
}

export const foundingAsked = defineExtension('religion:founding-asked', {
  create: () => new FoundingAskedRegistry(),
  disposition: 'state',
  collaborator: '_foundingAskedRegistry',
});

export default FoundingAsked;
