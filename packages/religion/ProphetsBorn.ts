import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
import { defineExtension } from '@civ-clone/core-game/Extension';

/**
 * How many Great Prophets have been born to a player: all of them, which the names given count, and those born of their
 *  faith, which make the next dearer. A save from before this has none.
 */
export class ProphetsBorn extends DataObject {
  static readonly transient = ['_prophetsBornRegistry'];

  private _ofFaith: number;
  private _player: Player;
  private _prophetsBornRegistry: ProphetsBornRegistry;
  private _total: number;

  constructor(
    player: Player,
    registry: ProphetsBornRegistry,
    total: number = 0,
    ofFaith: number = 0
  ) {
    super();

    this._ofFaith = ofFaith;
    this._player = player;
    this._prophetsBornRegistry = registry;
    this._total = total;

    this.addKey('ofFaith', 'player', 'total');
  }

  add(ofFaith: boolean): void {
    this._total++;

    if (ofFaith) {
      this._ofFaith++;
    }
  }

  ofFaith(): number {
    return this._ofFaith;
  }

  player(): Player {
    return this._player;
  }

  registry(): ProphetsBornRegistry {
    return this._prophetsBornRegistry;
  }

  total(): number {
    return this._total;
  }
}

export class ProphetsBornRegistry extends EntityRegistry<ProphetsBorn> {
  constructor() {
    super(ProphetsBorn);
  }

  /** Counts one more born to `player`, of their faith or not. */
  add(player: Player, ofFaith: boolean): void {
    let born = this.byPlayer(player);

    if (born === null) {
      born = new ProphetsBorn(player, this);
      this.register(born);
    }

    born.add(ofFaith);
  }

  /** How many have been born of `player`'s faith. */
  ofFaith(player: Player): number {
    return this.byPlayer(player)?.ofFaith() ?? 0;
  }

  /** How many have been born to everyone. */
  total(): number {
    return this.entries().reduce((total, born) => total + born.total(), 0);
  }

  private byPlayer(player: Player): ProphetsBorn | null {
    return this.entries().find((born) => born.player() === player) ?? null;
  }
}

export const prophetsBorn = defineExtension('religion:prophets-born', {
  create: () => new ProphetsBornRegistry(),
  disposition: 'state',
  collaborator: '_prophetsBornRegistry',
});

export default ProphetsBorn;
