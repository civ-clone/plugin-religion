import { BeliefType } from './Belief';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
import { defineExtension } from '@civ-clone/core-game/Extension';

/** A player's pantheon: the belief they founded it on, and on which turn. A player has one at most. */
export class Pantheon extends DataObject {
  static readonly transient = ['_pantheonRegistry'];

  private _belief: BeliefType;
  private _pantheonRegistry: PantheonRegistry;
  private _player: Player;
  private _turn: number;

  constructor(
    player: Player,
    belief: BeliefType,
    turn: number,
    registry: PantheonRegistry
  ) {
    super();

    this._player = player;
    this._belief = belief;
    this._turn = turn;
    this._pantheonRegistry = registry;

    this.addKey('belief', 'player', 'turn');
  }

  belief(): BeliefType {
    return this._belief;
  }

  player(): Player {
    return this._player;
  }

  registry(): PantheonRegistry {
    return this._pantheonRegistry;
  }

  turn(): number {
    return this._turn;
  }
}

export class PantheonRegistry extends EntityRegistry<Pantheon> {
  constructor() {
    super(Pantheon);
  }

  /** The belief `player`'s pantheon holds, if they have one. */
  beliefOf(player: Player): BeliefType | null {
    return this.byPlayer(player)?.belief() ?? null;
  }

  byBelief(belief: BeliefType): Pantheon[] {
    return this.entries().filter((pantheon) => pantheon.belief() === belief);
  }

  byPlayer(player: Player): Pantheon | null {
    return (
      this.entries().find((pantheon) => pantheon.player() === player) ?? null
    );
  }
}

/** Each player's pantheon, saved with the game. */
export const pantheons = defineExtension('core-religion:pantheons', {
  create: () => new PantheonRegistry(),
  disposition: 'state',
  collaborator: '_pantheonRegistry',
});

export default Pantheon;
