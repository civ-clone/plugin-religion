# plugin-religion

Religion for [civ-clone](https://civ.one), as a plugin in a repository of its own (civ-clone/web-renderer#1825). It
follows the pattern of civ-clone/plugin-skeleton.

As an add-on ticked in New Game's Rules section, for any set, it adds:

- **Faith,** a yield its religious buildings and the cities following a religion produce, gathered into each player's
  store;
- **founding:** a player with enough faith founds the one of the world's religions not yet founded that they choose,
  with a founder belief and a follower belief, and it converts their first city, its holy city;
- **enhancing:** a Great Prophet in or beside its holy city, before it has spread the religion, enhances it once, with
  a second follower belief and an enhancer belief, and is used up;
- **spreading:** each turn, every city following a religion presses it on the cities near it, and a holy city presses
  harder, while part of that pressure fades. A city follows the religion its citizens mostly follow;
- **the Missionary,** a unit any city following a religion can build, or buy with faith, whoever founded it. It carries that religion, shown on the map for every player's, and spreads it to a
  city it stands in or beside, any player's, where some citizens don't follow it yet, twice;
- **the Inquisitor,** a unit only faith buys, in any city following an enhanced religion, which it carries. While it stands
  in or beside one of its player's cities, no Missionary or Great Prophet of another religion can spread theirs there.
  Used on one of those cities, it removes every other religion from it and is used up. A holy city its player has taken
  stays one, and goes on pressing its own religion on itself;
- **extinguishing:** a Great Prophet in or beside another religion's holy city that its player has taken, before it has
  spread its own, ends it being one for good: those who followed that religion there follow the prophet's, and the
  religion carries on elsewhere;
- **a first benefit:** a city following any religion produces faith, as it doesn't otherwise;
- **beliefs** that give a pantheon's player, a religion's founder or the cities following it more faith, food,
  shields, gold or research, or spread it further. A belief that needs a special a set hasn't, as Civ1 has no buffalo,
  isn't offered there;
- **strategies** with which computer players found, build Missionaries and use them, buy Inquisitors to remove other religions and guard their holy city, and
  extinguish holy cities they've taken;
- **a UI package,** with which a human player founds and enhances, choosing beliefs from a list, and which shows Faith
  in the city screen and top bar, sprites for the Missionary, the Great Prophet, the Inquisitor and the Holy Site in each pixel-art pack
  (square, hexagonal and isometric) and Civilization's, Civilization II's and Civilization III's imported sets, and Faith, Religion and each
  belief in the Civilopedia, a belief named in the city screen or the Religion report linking to its entry, with what it
  does in a tooltip;
- **saved state:** faith, religions, pressure, what of it lasts, Missionaries' spreads and the religion each carries, which holy cities have been extinguished, and which buildings were bought with faith, each in a `defineExtension` registry, saved and
  loaded with the game.

Its numbers are Civilization V's (Brave New World, standard speed) where it has them, and are all in
[`packages/religion/numbers.ts`](packages/religion/numbers.ts), which says where each comes from and where it
simplifies. More beliefs and religious buildings are still to come.

## Packages

| Package                                                              | What it is                                                                                                                                                                                                                                   |
| -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`@civ-clone/core-religion`](packages/core-religion)                 | Religions, founded religions, belief kinds, enhancing, pressure on cities and who follows what: no rules of its own.                                                                                                                         |
| [`@civ-clone/base-pantheon-beliefs`](packages/base-pantheon-beliefs) | Pantheon beliefs of the plugin's own, from Hearth Spirits to War Drums: more faith, food, shields, gold or research from a terrain, a special or a city's size, content citizens, stronger defenders, faith from battles, and more pressure. |
| [`@civ-clone/base-religion-beliefs`](packages/base-religion-beliefs) | Religion beliefs of the plugin's own, each a founder, follower or enhancer belief: from Pilgrim Roads to Common Rites, Devotion to Gathering Halls, and Fervour to Zealous Ranks.                                                            |
| [`@civ-clone/base-religion-world`](packages/base-religion-world)     | The world's religions, from Buddhism to Zoroastrianism.                                                                                                                                                                                      |
| [`@civ-clone/base-yield-faith`](packages/base-yield-faith)           | Faith, and each player's store of it.                                                                                                                                                                                                        |
| [`@civ-clone/religion`](packages/religion)                           | The add-on: the rules above, the Missionary, the Great Prophet, the Inquisitor, the Shrine and the strategies.                                                                                                                               |
| [`@civ-clone/religion-civ1`](packages/religion-civ1)                 | Under Civilization's rules, what computer players pay in faith follows the difficulty level.                                                                                                                                                 |
| [`@civ-clone/religion-civ2`](packages/religion-civ2)                 | Under Civilization II's rules, the same, by that game's own levels.                                                                                                                                                                          |
| [`@civ-clone/religion-civ3`](packages/religion-civ3)                 | Under Civilization III's rules, the same, by that game's own levels.                                                                                                                                                                         |
| [`@civ-clone/ui-religion`](packages/ui-religion)                     | What the renderer shows of it: founding and enhancing, Faith in the city screen and top bar, the Missionary's sprite, Civilopedia pages.                                                                                                     |

The engine packages it builds on are peer dependencies, so a game has one copy of each.

## Building and testing

pnpm waits a day before installing a new release, except our own packages (`@civ-clone`), which are often only
minutes old. The workspace file that says so is gitignored, so write it first, as CI does:

```bash
cat > pnpm-workspace.yaml <<'YAML'
minimumReleaseAge: 1440
minimumReleaseAgeStrict: true
minimumReleaseAgeExclude:
  - '@civ-clone/*'
YAML
pnpm install
npm run build
npm test
```

`npm test` runs the packages' own tests. The proof is played in a checkout of civ-clone/web-renderer, installed with
`pnpm install`:

```bash
node integration/run.js ../web-renderer
```

It installs the packages there as any installed plugin is found, and plays four-player games of 160 turns:

- unticked, a game has nothing of it;
- ticked, on each set, computer players found different religions, which spread from city to city and by
  Missionaries;
- a save made with it loads with its religions, faith, pressure and Missionaries as they were, and plays on;
- such a save is refused without it, and a save made without it is unaffected.

Nothing in the checkout is committed.
