"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerBeliefRules = void 0;
const numbers_1 = require("./numbers");
const Beliefs_1 = require("@civ-clone/base-religion-beliefs/Beliefs");
const Beliefs_2 = require("@civ-clone/base-pantheon-beliefs/Beliefs");
const BuildCostModifier_1 = __importDefault(require("@civ-clone/core-city-build/Rules/BuildCostModifier"));
const Cathedral_1 = __importDefault(require("@civ-clone/base-city-improvement-cathedral/Cathedral"));
const CityTileYield_1 = __importDefault(require("@civ-clone/core-city/Rules/CityTileYield"));
const Yield_1 = __importDefault(require("@civ-clone/core-city/Rules/Yield"));
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Description_1 = __importDefault(require("@civ-clone/core-rule/Description"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const Faith_1 = __importDefault(require("@civ-clone/base-yield-faith/Faith"));
const Food_1 = __importDefault(require("@civ-clone/base-terrain-yield-food/Food"));
const Gold_1 = __importDefault(require("@civ-clone/base-city-yield-gold/Gold"));
const Missionary_1 = __importDefault(require("./Missionary"));
const Production_1 = __importDefault(require("@civ-clone/base-terrain-yield-production/Production"));
const Research_1 = __importDefault(require("@civ-clone/core-science/Yields/Research"));
const Shrine_1 = __importDefault(require("./Shrine"));
const Temple_1 = __importDefault(require("@civ-clone/base-city-improvement-temple/Temple"));
const Wonder_1 = __importDefault(require("@civ-clone/core-wonder/Wonder"));
const YieldModifier_1 = __importDefault(require("@civ-clone/core-city/Rules/YieldModifier"));
const numbers_2 = require("./numbers");
const Beliefs_3 = require("@civ-clone/base-religion-beliefs/Beliefs");
const Yields_1 = require("./Yields");
const Beliefs_4 = require("@civ-clone/base-pantheon-beliefs/Beliefs");
const Cost_1 = __importDefault(require("@civ-clone/core-city/Rules/Cost"));
const GatheringHall_1 = __importDefault(require("./GatheringHall"));
const Defeated_1 = __importDefault(require("@civ-clone/core-unit/Rules/Defeated"));
const Strength_1 = __importDefault(require("@civ-clone/core-unit/Rules/Strength"));
const Unhappiness_1 = __importDefault(require("@civ-clone/base-city-yield-unhappiness/Unhappiness"));
const CityMajority_1 = require("@civ-clone/core-religion/CityMajority");
const MajorityChanged_1 = __importDefault(require("@civ-clone/core-religion/Rules/MajorityChanged"));
const Priority_1 = __importDefault(require("@civ-clone/core-rule/Priority"));
const reduceYields_1 = require("@civ-clone/core-yield/lib/reduceYields");
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
// What is sea in one set or another: Civilization III has three kinds where Civ1 and Civ2 have Ocean alone.
const SEA = ['Coast', 'Sea', 'Ocean'];
// The name of a class, or of an instance's class, as a save names it.
const nameOf = (value) => (0, DataObject_1.typeNameOf)(value.constructor);
/**
 * What the beliefs that change what a city makes do: more food, shields, gold, research or faith, from the squares it
 *  works, the buildings it has or the citizens following its religion. Each works through the yield rules every rule
 *  set runs (`CityTileYield`, `CityYield`, `YieldModifier`) and the yields both sets share (Food, Production, Gold,
 *  Research, Faith), so it does the same under any rules.
 *
 * A square is matched by the names of its terrain and the terrain features on it, as the sets name them: Civ1's Arctic
 *  is Civ2's Glacier, and Civ1's River is a terrain where Civ2's is a feature, so a belief names both. A belief that
 *  needs a terrain feature some sets haven't is offered only where the game has one of those it names
 *  (`ReligionState#needs`).
 */
const registerBeliefRules = (game, state) => {
    // Who a belief helps: the player whose pantheon holds it; each city following the religion that holds it; or the
    //  founder's own cities following their religion.
    const pantheonOf = (belief) => (city) => state.belief(city.player()) === belief, 
    // Asked for each square of each city as its yields are worked out, so the city's religion, which takes longer to
    //  work out, is only asked once some religion holds the belief.
    following = (belief) => (city) => state.heldBeliefs().isHeld(belief) &&
        state.holds(state.majority(city), belief), foundersOwn = (belief) => (city) => {
        const religion = state.religionOf(city.player());
        return (religion !== null &&
            state.holds(religion, belief) &&
            state.majority(city) === religion);
    }, 
    // The religion `city` is the holy city of, if that religion holds `belief` and its founder holds the city, as
    //  Pilgrim Roads has it: a founder belief helps its founder, so a captor gets none of it, and the founder has it
    //  again once they retake the city.
    holyCityOf = (city, belief) => {
        var _a;
        return (_a = state
            .founded()
            .entries()
            .find((founded) => state.holyCityOf(founded) === city &&
            founded.founder() === city.player() &&
            state.holds(founded, belief))) !== null && _a !== void 0 ? _a : null;
    }, 
    // The cities following `religion`, as last recorded, those of `except` left out.
    followingCities = (religion, except = null) => game
        .extension(CityMajority_1.cityMajorities)
        .entries()
        .filter((majority) => majority.religion() === religion &&
        !majority.city().destroyed() &&
        majority.city().player() !== except).length, has = (city, Building) => game.cityImprovements
        .getByCity(city)
        .some((improvement) => improvement instanceof Building), 
    // The names of `tile`'s terrain and the terrain features on it.
    namesOn = (tile) => [
        nameOf(tile.terrain()),
        ...game.terrainFeatures
            .getByTerrain(tile.terrain())
            .map((feature) => nameOf(feature)),
    ], matches = (tile, names) => namesOn(tile).some((name) => names.includes(name)), 
    // How many of the squares `player`'s cities work `names` match, for how much a computer player wants the belief.
    worked = (player, names) => state
        .cities(player)
        .flatMap((city) => city.tilesWorked().entries())
        .filter((tile) => matches(tile, names)).length;
    const pantheonSquares = new Map(), followerSquares = new Map(), 
    // The names on each terrain, as they're asked for on each square each time a city's yields are worked out.
    terrainNames = new WeakMap(), namesOnTile = (tile) => {
        const terrain = tile.terrain();
        let names = terrainNames.get(terrain);
        if (names === undefined) {
            names = new Set(namesOn(tile));
            terrainNames.set(terrain, names);
        }
        return names;
    };
    // A belief that gives `value` more `Type` on each square of `terrains` or with `features` a city it helps works, as
    //  the city sees the square: on the map, in the city screen and as the city places its workers. All are given by one
    //  rule (`squareRule`), which looks up what a city has once rather than once for each belief.
    const terrainBelief = (belief, helps, Type, names, value = numbers_1.TERRAIN_BELIEF_BONUS) => {
        var _a, _b, _c;
        const all = [...((_a = names.terrains) !== null && _a !== void 0 ? _a : []), ...((_b = names.features) !== null && _b !== void 0 ? _b : [])];
        if (names.features !== undefined && names.terrains === undefined) {
            state.needs(belief, names.features);
        }
        if (!names.ownSquare) {
            state.weigh(belief, (player) => numbers_1.TERRAIN_BELIEF_WEIGHT * value * worked(player, all));
        }
        (helps === 'pantheon' ? pantheonSquares : followerSquares).set(belief, {
            Type,
            value,
            names: new Set(all),
            ownSquare: (_c = names.ownSquare) !== null && _c !== void 0 ? _c : false,
            source: `religion:${nameOf(belief.prototype)}`,
        });
        return [];
    };
    // What a city has of these beliefs, worked out again only when a pantheon is founded, a belief is held, a city
    //  follows another religion or a turn passes (`generation`).
    let generation = 0;
    const citySquares = new WeakMap(), squaresFor = (city) => {
        const stamp = `${generation}:${state.pantheons().length}:${state.heldBeliefs().length}:${game.turn.value()}:${city.player().id()}`, known = citySquares.get(city);
        if (known !== undefined && known.stamp === stamp) {
            return known.beliefs;
        }
        const pantheonBelief = state.belief(city.player()), followed = [...followerSquares.keys()].some((belief) => state.heldBeliefs().isHeld(belief))
            ? state.majority(city)
            : null, beliefs = [
            ...(pantheonBelief !== null && pantheonSquares.has(pantheonBelief)
                ? [pantheonSquares.get(pantheonBelief)]
                : []),
            ...(followed === null
                ? []
                : [...followerSquares.entries()]
                    .filter(([belief]) => state.holds(followed, belief))
                    .map(([, square]) => square)),
        ];
        citySquares.set(city, { stamp, beliefs });
        return beliefs;
    };
    // The one rule that gives what the square beliefs give. At the default priority, so after a set's own changes to a
    //  square (Civ2's pollution, a government's penalty): a belief's bonus is given whole, as a building's is. Registered only once one is held, as a rule set with no
    //  `CityTileYield` rules of its own (Civ1's) has the city use each square's own yields without copying them.
    const squareRule = new CityTileYield_1.default('religion:city/tile-yield/square-beliefs', new Criterion_1.default((city, tile) => squaresFor(city).length > 0), new Effect_1.default((city, tile, yields) => squaresFor(city)
        .filter((square) => square.ownSquare
        ? tile === city.tile()
        : [...namesOnTile(tile)].some((name) => square.names.has(name)))
        .forEach((square) => {
        // Added to the square's own yield of the kind, where it has one, so that each kind is one yield.
        const existing = yields.find((tileYield) => tileYield.constructor === square.Type);
        if (existing !== undefined) {
            existing.add(square.value, square.source);
            return;
        }
        yields.push(new square.Type(square.value, square.source));
    }))), 
    // Whether one of the square beliefs is held: a pantheon's, or a religion's.
    squareBeliefHeld = () => state
        .pantheons()
        .entries()
        .some((pantheon) => pantheonSquares.has(pantheon.belief())) ||
        [...followerSquares.keys()].some((belief) => state.heldBeliefs().isHeld(belief));
    let squareRuleRegistered = false;
    /** Registers the square beliefs' rule, once one of them is held. */
    const ensureSquareRule = () => {
        if (squareRuleRegistered || !squareBeliefHeld()) {
            return;
        }
        squareRuleRegistered = true;
        game.rules.register(squareRule);
    };
    // A belief that gives a city it helps `amount` more `Type`, where that is more than none: worked out once.
    const cityBelief = (belief, helps, Type, amount) => {
        const source = `religion:${nameOf(belief.prototype)}`;
        return new Yield_1.default(`religion:city/yield/${nameOf(belief.prototype)}`, new Criterion_1.default((city) => helps(city)), new Effect_1.default((city) => {
            const value = amount(city);
            return value > 0 ? [new Type(value, source)] : [];
        }));
    };
    // A belief that gives a city it helps with `Building` `value` more `Type`.
    const buildingBelief = (belief, Building, Type, value = numbers_1.BUILDING_BELIEF_BONUS) => {
        const source = `religion:${nameOf(belief.prototype)}:${(0, DataObject_1.typeNameOf)(Building)}`;
        return new Yield_1.default(`religion:city/yield/${nameOf(belief.prototype)}/${(0, DataObject_1.typeNameOf)(Building)}`, new Criterion_1.default((city) => following(belief)(city) && has(city, Building)), new Effect_1.default((city) => new Type(value, source)));
    };
    // The holy city's own, for the religion that holds `belief`, while its founder holds the city, as Pilgrim Roads has it.
    const holyCityBelief = (belief, Type, amount) => cityBelief(belief, (city) => state.heldBeliefs().isHeld(belief), Type, (city) => {
        const religion = holyCityOf(city, belief);
        return religion === null ? 0 : amount(religion);
    });
    // Each city following its religion, 1 for each `per` of its citizens following it.
    const perFollowers = (per) => (city) => Math.floor(state.followersOf(city, state.majority(city)) / per);
    // Worked out again once a city follows another religion; and the square beliefs' rule registered once one is held,
    //  as a pantheon is founded or a religion founded or enhanced, or as a game is loaded that has one.
    state.whenBeliefsChange(() => {
        generation++;
        ensureSquareRule();
    });
    game.rules.register(new MajorityChanged_1.default('religion:city/majority-changed/square-beliefs', new Effect_1.default(() => {
        generation++;
    })), 
    // A loaded game's beliefs: asked as the first city's yields are worked out, before its squares are. Nothing more
    //  is given here.
    new Yield_1.default('religion:city/yield/square-beliefs', new Priority_1.default(0), new Effect_1.default(() => {
        ensureSquareRule();
        return [];
    })), 
    // Pantheon beliefs.
    ...terrainBelief(Beliefs_2.GroveKeepersBelief, 'pantheon', Faith_1.default, {
        terrains: ['Forest'],
    }), ...terrainBelief(Beliefs_2.MountainOraclesBelief, 'pantheon', Faith_1.default, {
        terrains: ['Hills', 'Mountains'],
    }), ...terrainBelief(Beliefs_2.DuneSongsBelief, 'pantheon', Faith_1.default, {
        terrains: ['Desert'],
    }), ...terrainBelief(Beliefs_2.TideCallersBelief, 'pantheon', Production_1.default, {
        terrains: SEA,
    }), ...terrainBelief(Beliefs_2.HuntersMoonBelief, 'pantheon', Food_1.default, {
        features: ['Game', 'Furs', 'Ivory', 'Pheasant'],
    }), ...terrainBelief(Beliefs_2.HerdWatchersBelief, 'pantheon', Faith_1.default, {
        features: ['Horse', 'Buffalo', 'Cattle'],
    }), ...terrainBelief(Beliefs_2.MarshLanternsBelief, 'pantheon', Faith_1.default, {
        terrains: ['Swamp', 'Jungle'],
    }), ...terrainBelief(Beliefs_2.SnowWatchersBelief, 'pantheon', Faith_1.default, {
        terrains: ['Tundra', 'Arctic', 'Glacier'],
    }), ...terrainBelief(Beliefs_2.NetBlessersBelief, 'pantheon', Food_1.default, {
        features: ['Fish', 'Whales'],
    }), ...terrainBelief(Beliefs_2.DeepDelversBelief, 'pantheon', Production_1.default, {
        features: ['Coal', 'Iron'],
    }), ...terrainBelief(Beliefs_2.OpenFurrowsBelief, 'pantheon', Faith_1.default, {
        terrains: ['Plains'],
    }), ...terrainBelief(Beliefs_2.SpringKeepersBelief, 'pantheon', Faith_1.default, { features: ['Oasis'] }, numbers_1.SPRING_KEEPERS_FAITH), 
    // A river is a terrain in Civ1 and a feature in Civ2.
    ...terrainBelief(Beliefs_2.FordShrinesBelief, 'pantheon', Faith_1.default, {
        terrains: ['River'],
        features: ['River'],
    }), 
    // Seed Mothers: the city's own square.
    ...terrainBelief(Beliefs_2.SeedMothersBelief, 'pantheon', Food_1.default, { ownSquare: true }), cityBelief(Beliefs_2.SmithsFireBelief, pantheonOf(Beliefs_2.SmithsFireBelief), Production_1.default, (city) => (state.size(city) >= numbers_1.SMITHS_FIRE_SIZE ? numbers_1.SMITHS_FIRE_SHIELDS : 0)), cityBelief(Beliefs_2.ElderCouncilsBelief, pantheonOf(Beliefs_2.ElderCouncilsBelief), Research_1.default, (city) => state.size(city) >= numbers_1.ELDER_COUNCILS_SIZE ? numbers_1.ELDER_COUNCILS_RESEARCH : 0), cityBelief(Beliefs_2.CoinSpiritsBelief, pantheonOf(Beliefs_2.CoinSpiritsBelief), Gold_1.default, (city) => state.size(city) >= numbers_1.COIN_SPIRITS_SIZE ? numbers_1.COIN_SPIRITS_GOLD : 0), cityBelief(Beliefs_2.FirstHearthBelief, pantheonOf(Beliefs_2.FirstHearthBelief), Faith_1.default, (city) => state.cities(city.player())[0] === city ? numbers_1.FIRST_HEARTH_FAITH : 0), cityBelief(Beliefs_2.CradleSongsBelief, pantheonOf(Beliefs_2.CradleSongsBelief), Food_1.default, (city) => state.size(city) <= numbers_1.CRADLE_SONGS_SIZE ? numbers_1.CRADLE_SONGS_FOOD : 0), 
    // Stone Raisers: more shields, from what the city's yield rules made, while it builds a Wonder.
    new YieldModifier_1.default('religion:city/yield-modifier/StoneRaisersBelief', new Criterion_1.default((city) => {
        if (!pantheonOf(Beliefs_2.StoneRaisersBelief)(city)) {
            return false;
        }
        // A city with no build record, as a test's may be, builds nothing.
        let building = null;
        try {
            building = game.cityBuilds.getByCity(city).building();
        }
        catch (_a) {
            return false;
        }
        return (building !== null &&
            building.item().prototype instanceof
                Wonder_1.default);
    }), new Effect_1.default((city, yields, base) => new Production_1.default(Math.floor(((0, reduceYields_1.reduceYield)(base, Production_1.default) * numbers_1.STONE_RAISERS_PERCENT) / 100), 'religion:StoneRaisersBelief'))), 
    // Founder beliefs.
    holyCityBelief(Beliefs_1.AlmsBowlsBelief, Gold_1.default, (religion) => Math.floor(followingCities(religion) / numbers_1.ALMS_BOWLS_CITIES)), cityBelief(Beliefs_1.TempleLandsBelief, foundersOwn(Beliefs_1.TempleLandsBelief), Gold_1.default, () => numbers_1.TEMPLE_LANDS_GOLD), holyCityBelief(Beliefs_1.FarFlocksBelief, Research_1.default, (religion) => Math.floor(followingCities(religion, religion.founder()) / numbers_1.FAR_FLOCKS_CITIES)), holyCityBelief(Beliefs_1.MotherShrineBelief, Faith_1.default, () => numbers_1.MOTHER_SHRINE_FAITH), cityBelief(Beliefs_1.HomeFiresBelief, foundersOwn(Beliefs_1.HomeFiresBelief), Faith_1.default, () => numbers_1.HOME_FIRES_FAITH), holyCityBelief(Beliefs_1.CopyistsHallsBelief, Research_1.default, (religion) => Math.floor(followingCities(religion) / numbers_1.COPYISTS_HALLS_CITIES)), holyCityBelief(Beliefs_1.HolyGranariesBelief, Food_1.default, () => numbers_1.HOLY_GRANARIES_FOOD), 
    // A second rule of the belief's, for its shields.
    new Yield_1.default('religion:city/yield/HolyGranariesBelief/shields', new Criterion_1.default((city) => holyCityOf(city, Beliefs_1.HolyGranariesBelief) !== null), new Effect_1.default(() => new Production_1.default(numbers_1.HOLY_GRANARIES_SHIELDS, 'religion:HolyGranariesBelief'))), 
    // Shrine Builders and Humble Orders: the founder's Shrines, and the religion's Missionaries, whoever's city makes
    //  them, cost fewer shields.
    ...[
        [
            Beliefs_1.ShrineBuildersBelief,
            Shrine_1.default,
            numbers_1.SHRINE_BUILDERS_PERCENT,
            (city) => state.religionOf(city.player()),
        ],
        [
            Beliefs_1.HumbleOrdersBelief,
            Missionary_1.default,
            numbers_1.HUMBLE_ORDERS_PERCENT,
            (city) => state.majority(city),
        ],
    ].map(([belief, Item, percent, religionFor]) => new BuildCostModifier_1.default(`religion:city/build-cost-modifier/${nameOf(belief.prototype)}`, new Criterion_1.default((item, city) => item.item() === Item &&
        city !== null &&
        state.holds(religionFor(city), belief)), new Effect_1.default((item, city, cost) => Math.round((cost * (100 - percent)) / 100)))), 
    // Follower beliefs.
    buildingBelief(Beliefs_1.ShrineKeepersBelief, Shrine_1.default, Faith_1.default), buildingBelief(Beliefs_1.CommonTableBelief, Shrine_1.default, Food_1.default), buildingBelief(Beliefs_1.CommonTableBelief, Temple_1.default, Food_1.default), cityBelief(Beliefs_1.WorkingFaithBelief, following(Beliefs_1.WorkingFaithBelief), Production_1.default, perFollowers(numbers_1.WORKING_FAITH_CITIZENS)), cityBelief(Beliefs_1.MarvelHymnsBelief, following(Beliefs_1.MarvelHymnsBelief), Faith_1.default, (city) => numbers_1.MARVEL_HYMNS_FAITH *
        game.wonders.getByCity(city).filter((wonder) => !wonder.destroyed())
            .length), buildingBelief(Beliefs_1.TempleScribesBelief, Temple_1.default, Research_1.default), ...terrainBelief(Beliefs_1.FishersChapelsBelief, 'following', Food_1.default, {
        terrains: SEA,
    }), ...terrainBelief(Beliefs_1.WoodwrightsRiteBelief, 'following', Production_1.default, {
        terrains: ['Forest'],
    }), ...terrainBelief(Beliefs_1.TerracePsalmsBelief, 'following', Food_1.default, {
        terrains: ['Hills'],
    }), ...terrainBelief(Beliefs_1.WaysideWellsBelief, 'following', Food_1.default, {
        terrains: ['Desert'],
    }), 
    // Research for each Mountains square worked, as a square's own research isn't counted the same way by every set.
    cityBelief(Beliefs_1.MountainHermitsBelief, following(Beliefs_1.MountainHermitsBelief), Research_1.default, (city) => numbers_1.TERRAIN_BELIEF_BONUS *
        city
            .tilesWorked()
            .entries()
            .filter((tile) => matches(tile, ['Mountains'])).length), cityBelief(Beliefs_1.HarvestPrayersBelief, following(Beliefs_1.HarvestPrayersBelief), Food_1.default, (city) => state.size(city) >= numbers_1.HARVEST_PRAYERS_SIZE ? numbers_1.HARVEST_PRAYERS_FOOD : 0), cityBelief(Beliefs_1.CloisterScholarsBelief, following(Beliefs_1.CloisterScholarsBelief), Research_1.default, perFollowers(numbers_1.CLOISTER_SCHOLARS_CITIZENS)), cityBelief(Beliefs_1.AlmshousesBelief, following(Beliefs_1.AlmshousesBelief), Gold_1.default, perFollowers(numbers_1.ALMSHOUSES_CITIZENS)), buildingBelief(Beliefs_1.CathedralChoirsBelief, Cathedral_1.default, Faith_1.default, numbers_1.CATHEDRAL_CHOIRS_FAITH), buildingBelief(Beliefs_1.TempleWorkshopsBelief, Temple_1.default, Production_1.default), buildingBelief(Beliefs_1.ShrineMarketsBelief, Shrine_1.default, Gold_1.default), cityBelief(Beliefs_1.NightVigilsBelief, following(Beliefs_1.NightVigilsBelief), Faith_1.default, (city) => state.size(city) >= numbers_1.LARGE_CITY_SIZE ? numbers_1.NIGHT_VIGILS_FAITH : 0), cityBelief(Beliefs_1.FeastDaysBelief, following(Beliefs_1.FeastDaysBelief), Gold_1.default, (city) => state.size(city) >= numbers_1.LARGE_CITY_SIZE ? numbers_1.FEAST_DAYS_GOLD : 0), buildingBelief(Beliefs_1.LayBrothersBelief, Shrine_1.default, Production_1.default), ...terrainBelief(Beliefs_1.FieldBlessingsBelief, 'following', Food_1.default, {
        terrains: ['Plains'],
    }), cityBelief(Beliefs_3.HumbleHearthsBelief, following(Beliefs_3.HumbleHearthsBelief), Food_1.default, (city) => state.size(city) <= numbers_2.HUMBLE_HEARTHS_SIZE ? numbers_2.HUMBLE_HEARTHS_FOOD : 0));
    // A belief that makes `amount` of a city's unhappy citizens content, where it helps, no more than are unhappy: as a
    //  set's Temple does, and after it, so it calms what the set's own buildings leave. The cap is the city's net
    //  unhappiness, as Civ1's Temple has it; Civ2's buildings calm none of its military unhappiness, which a belief there
    //  may count (civ-clone/plugin-religion#3), though Civ2's stages calm no more than its buildings may.
    const contentBelief = (belief, helps, Content, amount) => new Cost_1.default(`religion:city/cost/${nameOf(belief.prototype)}`, 
    // Just after the sets' own buildings (`Low`), whichever registers first, and before martial law and the
    //  Wonders.
    new Priority_1.default(numbers_2.CONTENT_PRIORITY), new Criterion_1.default((city, yields) => (0, reduceYields_1.reduceYield)(yields, Unhappiness_1.default) > 0 && helps(city)), new Effect_1.default((city, yields) => {
        const value = Math.min(amount(city), (0, reduceYields_1.reduceYield)(yields, Unhappiness_1.default));
        return value > 0
            ? [new Content(value, `religion:${nameOf(belief.prototype)}`)]
            : [];
    }));
    // How much stronger, as a share of what it is now, `value` is made.
    const strengthen = (value, percent, by) => value.add((value.value() * percent) / 100, `religion:${by}`);
    // The city on `unit`'s square, if any.
    const cityUnder = (unit) => game.cities.getByTile(unit.tile());
    // A computer player wants River Blessing where their cities work a river.
    state.weigh(Beliefs_4.RiverBlessingBelief, (player) => worked(player, ['River']) > 0 ? numbers_2.BELIEF_WEIGHT : 0);
    game.rules.register(
    // A Gathering Hall calms a citizen in its city, wherever it stands, as a building does.
    new Cost_1.default('religion:city/cost/gathering-hall', new Priority_1.default(numbers_2.CONTENT_PRIORITY), new Criterion_1.default((city, yields) => (0, reduceYields_1.reduceYield)(yields, Unhappiness_1.default) > 0 && has(city, GatheringHall_1.default)), new Effect_1.default((city) => new Yields_1.GatheringHallContent(1, 'religion:gathering-hall')), new Description_1.default({ type: 'content', subject: GatheringHall_1.default, value: 1 })), contentBelief(Beliefs_4.KindredFiresBelief, pantheonOf(Beliefs_4.KindredFiresBelief), Yields_1.KindredFiresContent, (city) => (state.size(city) >= numbers_2.KINDRED_FIRES_SIZE ? 1 : 0)), contentBelief(Beliefs_4.RiverBlessingBelief, pantheonOf(Beliefs_4.RiverBlessingBelief), Yields_1.RiverBlessingContent, (city) => city
        .tilesWorked()
        .entries()
        .some((tile) => namesOnTile(tile).has('River'))
        ? 1
        : 0), contentBelief(Beliefs_3.CommonRitesBelief, (city) => {
        if (!state.heldBeliefs().isHeld(Beliefs_3.CommonRitesBelief)) {
            return false;
        }
        const religion = state.religionOf(city.player());
        return religion !== null && state.holds(religion, Beliefs_3.CommonRitesBelief);
    }, Yields_1.CommonRitesContent, (city) => Math.min(numbers_2.COMMON_RITES_MOST, Math.floor(followingCities(state.religionOf(city.player())) /
        numbers_2.COMMON_RITES_CITIES))), contentBelief(Beliefs_3.QuietRoomsBelief, (city) => following(Beliefs_3.QuietRoomsBelief)(city) &&
        state.size(city) >= numbers_2.QUIET_ROOMS_SIZE &&
        has(city, Shrine_1.default), Yields_1.QuietRoomsContent, () => 1), contentBelief(Beliefs_3.GreatHallsBelief, (city) => following(Beliefs_3.GreatHallsBelief)(city) &&
        state.size(city) >= numbers_2.GREAT_HALLS_SIZE &&
        has(city, Temple_1.default), Yields_1.GreatHallsContent, () => 1), 
    // Watch Stones: its pantheon's units defending their own cities.
    new Strength_1.default('religion:unit/strength/WatchStonesBelief', new Criterion_1.default((attacker, defender) => {
        const city = cityUnder(defender);
        return (city !== null &&
            city.player() === defender.player() &&
            state.belief(defender.player()) === Beliefs_4.WatchStonesBelief);
    }), new Effect_1.default((attacker, defender, attack, defence) => strengthen(defence, numbers_2.WATCH_STONES_PERCENT, 'WatchStonesBelief'))), 
    // Guardian Vows: units defending their own city, where it follows the religion that holds it.
    new Strength_1.default('religion:unit/strength/GuardianVowsBelief', new Criterion_1.default((attacker, defender) => {
        const city = cityUnder(defender);
        return (city !== null &&
            city.player() === defender.player() &&
            following(Beliefs_3.GuardianVowsBelief)(city));
    }), new Effect_1.default((attacker, defender, attack, defence) => strengthen(defence, numbers_2.GUARDIAN_VOWS_PERCENT, 'GuardianVowsBelief'))), 
    // Zealous Ranks: the founder's units attacking a city that follows another religion.
    new Strength_1.default('religion:unit/strength/ZealousRanksBelief', new Criterion_1.default((attacker, defender) => {
        const religion = state.religionOf(attacker.player()), city = cityUnder(defender);
        if (religion === null ||
            city === null ||
            !state.holds(religion, Beliefs_3.ZealousRanksBelief)) {
            return false;
        }
        const follows = state.majority(city);
        return follows !== null && follows !== religion;
    }), new Effect_1.default((attacker, defender, attack, defence) => strengthen(attack, numbers_2.ZEALOUS_RANKS_PERCENT, 'ZealousRanksBelief'))), 
    // War Drums: faith for each battle its pantheon's units win (`Defeated` is the loser's, then the winner's).
    new Defeated_1.default('religion:unit/defeated/WarDrumsBelief', new Criterion_1.default((loser, winner) => state.belief(winner.player()) === Beliefs_4.WarDrumsBelief), new Effect_1.default((loser, winner) => state.store(winner.player()).add(numbers_2.WAR_DRUMS_FAITH))));
};
exports.registerBeliefRules = registerBeliefRules;
exports.default = exports.registerBeliefRules;
//# sourceMappingURL=registerBeliefRules.js.map