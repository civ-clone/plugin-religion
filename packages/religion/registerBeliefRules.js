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
const CityMajority_1 = require("@civ-clone/core-religion/CityMajority");
const reduceYields_1 = require("@civ-clone/core-yield/lib/reduceYields");
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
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
    // The religion `city` is the holy city of, if that religion holds `belief`, as Pilgrim Roads has it: whoever holds
    //  the city.
    holyCityOf = (city, belief) => {
        var _a;
        return (_a = state
            .founded()
            .entries()
            .find((founded) => founded.holyCity() === city && state.holds(founded, belief))) !== null && _a !== void 0 ? _a : null;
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
    // A belief that gives `value` more `Type` on each square of `terrains` or with `features` a city it helps works, as
    //  the city sees the square: on the map, in the city screen and as the city places its workers.
    const terrainBelief = (belief, helps, Type, names, value = numbers_1.TERRAIN_BELIEF_BONUS) => {
        var _a, _b;
        const all = [...((_a = names.terrains) !== null && _a !== void 0 ? _a : []), ...((_b = names.features) !== null && _b !== void 0 ? _b : [])], source = `religion:${nameOf(belief.prototype)}`;
        if (names.features !== undefined && names.terrains === undefined) {
            state.needs(belief, names.features);
        }
        state.weigh(belief, (player) => numbers_1.TERRAIN_BELIEF_WEIGHT * value * worked(player, all));
        return new CityTileYield_1.default(`religion:city/tile-yield/${nameOf(belief.prototype)}`, new Criterion_1.default((city, tile) => helps(belief)(city) && matches(tile, all)), new Effect_1.default((city, tile, yields) => {
            yields.push(new Type(value, source));
        }));
    };
    // A belief that gives a city it helps `amount` more `Type`, where that is more than none.
    const cityBelief = (belief, helps, Type, amount) => {
        const source = `religion:${nameOf(belief.prototype)}`;
        return new Yield_1.default(`religion:city/yield/${nameOf(belief.prototype)}`, new Criterion_1.default((city) => helps(city) && amount(city) > 0), new Effect_1.default((city) => new Type(amount(city), source)));
    };
    // A belief that gives a city it helps with `Building` `value` more `Type`.
    const buildingBelief = (belief, Building, Type, value = numbers_1.BUILDING_BELIEF_BONUS) => {
        const source = `religion:${nameOf(belief.prototype)}:${(0, DataObject_1.typeNameOf)(Building)}`;
        return new Yield_1.default(`religion:city/yield/${nameOf(belief.prototype)}/${(0, DataObject_1.typeNameOf)(Building)}`, new Criterion_1.default((city) => following(belief)(city) && has(city, Building)), new Effect_1.default((city) => new Type(value, source)));
    };
    // The holy city's own, for the religion that holds `belief`.
    const holyCityBelief = (belief, Type, amount) => cityBelief(belief, (city) => holyCityOf(city, belief) !== null, Type, (city) => {
        const religion = holyCityOf(city, belief);
        return religion === null ? 0 : amount(religion);
    });
    // Each city following its religion, 1 for each `per` of its citizens following it.
    const perFollowers = (per) => (city) => Math.floor(state.followersOf(city, state.majority(city)) / per);
    game.rules.register(
    // Pantheon beliefs.
    terrainBelief(Beliefs_2.GroveKeepersBelief, pantheonOf, Faith_1.default, {
        terrains: ['Forest'],
    }), terrainBelief(Beliefs_2.MountainOraclesBelief, pantheonOf, Faith_1.default, {
        terrains: ['Hills', 'Mountains'],
    }), terrainBelief(Beliefs_2.DuneSongsBelief, pantheonOf, Faith_1.default, {
        terrains: ['Desert'],
    }), terrainBelief(Beliefs_2.TideCallersBelief, pantheonOf, Production_1.default, {
        terrains: ['Ocean'],
    }), terrainBelief(Beliefs_2.HuntersMoonBelief, pantheonOf, Food_1.default, {
        features: ['Game', 'Furs', 'Ivory', 'Pheasant'],
    }), terrainBelief(Beliefs_2.HerdWatchersBelief, pantheonOf, Faith_1.default, {
        features: ['Horse', 'Buffalo'],
    }), terrainBelief(Beliefs_2.MarshLanternsBelief, pantheonOf, Faith_1.default, {
        terrains: ['Swamp', 'Jungle'],
    }), terrainBelief(Beliefs_2.SnowWatchersBelief, pantheonOf, Faith_1.default, {
        terrains: ['Tundra', 'Arctic', 'Glacier'],
    }), terrainBelief(Beliefs_2.NetBlessersBelief, pantheonOf, Food_1.default, {
        features: ['Fish', 'Whales'],
    }), terrainBelief(Beliefs_2.DeepDelversBelief, pantheonOf, Production_1.default, {
        features: ['Coal', 'Iron'],
    }), terrainBelief(Beliefs_2.OpenFurrowsBelief, pantheonOf, Faith_1.default, {
        terrains: ['Plains'],
    }), terrainBelief(Beliefs_2.SpringKeepersBelief, pantheonOf, Faith_1.default, { features: ['Oasis'] }, numbers_1.SPRING_KEEPERS_FAITH), 
    // A river is a terrain in Civ1 and a feature in Civ2.
    terrainBelief(Beliefs_2.FordShrinesBelief, pantheonOf, Faith_1.default, {
        terrains: ['River'],
        features: ['River'],
    }), 
    // Seed Mothers: the city's own square.
    new CityTileYield_1.default('religion:city/tile-yield/SeedMothersBelief', new Criterion_1.default((city, tile) => tile === city.tile() && pantheonOf(Beliefs_2.SeedMothersBelief)(city)), new Effect_1.default((city, tile, yields) => {
        yields.push(new Food_1.default(numbers_1.TERRAIN_BELIEF_BONUS, 'religion:SeedMothersBelief'));
    })), cityBelief(Beliefs_2.SmithsFireBelief, pantheonOf(Beliefs_2.SmithsFireBelief), Production_1.default, (city) => (state.size(city) >= numbers_1.SMITHS_FIRE_SIZE ? numbers_1.SMITHS_FIRE_SHIELDS : 0)), cityBelief(Beliefs_2.ElderCouncilsBelief, pantheonOf(Beliefs_2.ElderCouncilsBelief), Research_1.default, (city) => state.size(city) >= numbers_1.ELDER_COUNCILS_SIZE ? numbers_1.ELDER_COUNCILS_RESEARCH : 0), cityBelief(Beliefs_2.CoinSpiritsBelief, pantheonOf(Beliefs_2.CoinSpiritsBelief), Gold_1.default, (city) => state.size(city) >= numbers_1.COIN_SPIRITS_SIZE ? numbers_1.COIN_SPIRITS_GOLD : 0), cityBelief(Beliefs_2.FirstHearthBelief, pantheonOf(Beliefs_2.FirstHearthBelief), Faith_1.default, (city) => state.cities(city.player())[0] === city ? numbers_1.FIRST_HEARTH_FAITH : 0), cityBelief(Beliefs_2.CradleSongsBelief, pantheonOf(Beliefs_2.CradleSongsBelief), Food_1.default, (city) => state.size(city) <= numbers_1.CRADLE_SONGS_SIZE ? numbers_1.CRADLE_SONGS_FOOD : 0), 
    // Stone Raisers: more shields, from what the city's yield rules made, while it builds a Wonder.
    new YieldModifier_1.default('religion:city/yield-modifier/StoneRaisersBelief', new Criterion_1.default((city) => {
        var _a;
        if (!pantheonOf(Beliefs_2.StoneRaisersBelief)(city)) {
            return false;
        }
        // A city with no build record, as a test's may be, builds nothing.
        const [cityBuild] = game.cityBuilds
            .entries()
            .filter((entry) => entry.city() === city), building = (_a = cityBuild === null || cityBuild === void 0 ? void 0 : cityBuild.building()) !== null && _a !== void 0 ? _a : null;
        return (building !== null &&
            building.item().prototype instanceof
                Wonder_1.default);
    }), new Effect_1.default((city, yields, base) => new Production_1.default(Math.floor(((0, reduceYields_1.reduceYield)(base, Production_1.default) * numbers_1.STONE_RAISERS_PERCENT) / 100), 'religion:StoneRaisersBelief'))), 
    // Founder beliefs.
    holyCityBelief(Beliefs_1.AlmsBowlsBelief, Gold_1.default, (religion) => Math.floor(followingCities(religion) / numbers_1.ALMS_BOWLS_CITIES)), cityBelief(Beliefs_1.TempleLandsBelief, foundersOwn(Beliefs_1.TempleLandsBelief), Gold_1.default, () => numbers_1.TEMPLE_LANDS_GOLD), holyCityBelief(Beliefs_1.FarFlocksBelief, Research_1.default, (religion) => Math.floor(followingCities(religion, religion.founder()) / numbers_1.FAR_FLOCKS_CITIES)), holyCityBelief(Beliefs_1.MotherShrineBelief, Faith_1.default, () => numbers_1.MOTHER_SHRINE_FAITH), cityBelief(Beliefs_1.HomeFiresBelief, foundersOwn(Beliefs_1.HomeFiresBelief), Faith_1.default, () => numbers_1.HOME_FIRES_FAITH), holyCityBelief(Beliefs_1.CopyistsHallsBelief, Research_1.default, (religion) => Math.floor(followingCities(religion) / numbers_1.COPYISTS_HALLS_CITIES)), holyCityBelief(Beliefs_1.HolyGranariesBelief, Food_1.default, () => numbers_1.HOLY_GRANARIES_FOOD), 
    // A second rule of the belief's, for its shields.
    new Yield_1.default('religion:city/yield/HolyGranariesBelief/shields', new Criterion_1.default((city) => holyCityOf(city, Beliefs_1.HolyGranariesBelief) !== null), new Effect_1.default(() => new Production_1.default(numbers_1.HOLY_GRANARIES_SHIELDS, 'religion:HolyGranariesBelief'))), 
    // Shrine Builders and Humble Orders: the founder's Shrines and Missionaries cost fewer shields.
    ...[
        [Beliefs_1.ShrineBuildersBelief, Shrine_1.default, numbers_1.SHRINE_BUILDERS_PERCENT],
        [Beliefs_1.HumbleOrdersBelief, Missionary_1.default, numbers_1.HUMBLE_ORDERS_PERCENT],
    ].map(([belief, Item, percent]) => new BuildCostModifier_1.default(`religion:city/build-cost-modifier/${nameOf(belief.prototype)}`, new Criterion_1.default((item, city) => item.item() === Item &&
        city !== null &&
        state.holdsFor(city.player(), belief)), new Effect_1.default((item, city, cost) => Math.round((cost * (100 - percent)) / 100)))), 
    // Follower beliefs.
    buildingBelief(Beliefs_1.ShrineKeepersBelief, Shrine_1.default, Faith_1.default), buildingBelief(Beliefs_1.CommonTableBelief, Shrine_1.default, Food_1.default), buildingBelief(Beliefs_1.CommonTableBelief, Temple_1.default, Food_1.default), cityBelief(Beliefs_1.WorkingFaithBelief, following(Beliefs_1.WorkingFaithBelief), Production_1.default, perFollowers(numbers_1.WORKING_FAITH_CITIZENS)), cityBelief(Beliefs_1.MarvelHymnsBelief, following(Beliefs_1.MarvelHymnsBelief), Faith_1.default, (city) => numbers_1.MARVEL_HYMNS_FAITH * game.wonders.getByCity(city).length), buildingBelief(Beliefs_1.TempleScribesBelief, Temple_1.default, Research_1.default), terrainBelief(Beliefs_1.FishersChapelsBelief, following, Food_1.default, {
        terrains: ['Ocean'],
    }), terrainBelief(Beliefs_1.WoodwrightsRiteBelief, following, Production_1.default, {
        terrains: ['Forest'],
    }), terrainBelief(Beliefs_1.TerracePsalmsBelief, following, Food_1.default, {
        terrains: ['Hills'],
    }), terrainBelief(Beliefs_1.WaysideWellsBelief, following, Food_1.default, {
        terrains: ['Desert'],
    }), 
    // Research for each Mountains square worked, as a square's own research isn't counted the same way by every set.
    cityBelief(Beliefs_1.MountainHermitsBelief, following(Beliefs_1.MountainHermitsBelief), Research_1.default, (city) => numbers_1.TERRAIN_BELIEF_BONUS *
        city
            .tilesWorked()
            .entries()
            .filter((tile) => matches(tile, ['Mountains'])).length), cityBelief(Beliefs_1.HarvestPrayersBelief, following(Beliefs_1.HarvestPrayersBelief), Food_1.default, (city) => state.size(city) >= numbers_1.HARVEST_PRAYERS_SIZE ? numbers_1.HARVEST_PRAYERS_FOOD : 0), cityBelief(Beliefs_1.CloisterScholarsBelief, following(Beliefs_1.CloisterScholarsBelief), Research_1.default, perFollowers(numbers_1.CLOISTER_SCHOLARS_CITIZENS)), cityBelief(Beliefs_1.AlmshousesBelief, following(Beliefs_1.AlmshousesBelief), Gold_1.default, perFollowers(numbers_1.ALMSHOUSES_CITIZENS)), buildingBelief(Beliefs_1.CathedralChoirsBelief, Cathedral_1.default, Faith_1.default, numbers_1.CATHEDRAL_CHOIRS_FAITH), buildingBelief(Beliefs_1.TempleWorkshopsBelief, Temple_1.default, Production_1.default), buildingBelief(Beliefs_1.ShrineMarketsBelief, Shrine_1.default, Gold_1.default), cityBelief(Beliefs_1.NightVigilsBelief, following(Beliefs_1.NightVigilsBelief), Faith_1.default, (city) => state.size(city) >= numbers_1.LARGE_CITY_SIZE ? numbers_1.NIGHT_VIGILS_FAITH : 0), cityBelief(Beliefs_1.FeastDaysBelief, following(Beliefs_1.FeastDaysBelief), Gold_1.default, (city) => state.size(city) >= numbers_1.LARGE_CITY_SIZE ? numbers_1.FEAST_DAYS_GOLD : 0), buildingBelief(Beliefs_1.LayBrothersBelief, Shrine_1.default, Production_1.default), terrainBelief(Beliefs_1.FieldBlessingsBelief, following, Food_1.default, {
        terrains: ['Plains'],
    }));
};
exports.registerBeliefRules = registerBeliefRules;
exports.default = exports.registerBeliefRules;
//# sourceMappingURL=registerBeliefRules.js.map