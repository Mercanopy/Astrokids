import type {
  CosmicStorageState,
  LevelDefinition,
  LevelId,
  LevelStatus,
  MissionId,
  MissionMeta,
} from "./types";

export const LEVELS: LevelDefinition[] = [
  {
    id: 1,
    title: "Level 1: Our Solar System",
    shortTitle: "Solar System",
    certificateTitle: "Junior Astronomer — Level 1",
    medalName: "Solar System Pioneer Medal",
    medalEmoji: "🪐",
    badgeColor: "border-amber-400/45 bg-amber-400/15 text-amber-200",
    accentHex: "#FBBF24",
    gradient: "from-amber-400 via-orange-400 to-cyan-400",
    description:
      "Start at the Sun and travel through Mercury, Venus, Earth, the Moon, Mars, Jupiter, Saturn, Uranus, and Neptune! Discover every world's whole composition from core to sky.",
    cardCount: 4,
    quizCount: 4,
    requiredToComplete: 10,
    sequential: true,
    introFact:
      "Our Solar System features 1 blazing star (the Sun), 8 planets in order, and Earth's trusty Moon — 4 rocky inner worlds and 4 giant gas & ice worlds!",
  },
  {
    id: 2,
    title: "Level 2: The 88 Constellations (20 Major Star Pictures)",
    shortTitle: "Constellations",
    certificateTitle: "Star Navigator — Level 2",
    medalName: "Sky Map Compass Medal",
    medalEmoji: "✨",
    badgeColor: "border-cyan-400/45 bg-cyan-400/15 text-cyan-200",
    accentHex: "#22D3EE",
    gradient: "from-cyan-400 via-blue-400 to-indigo-400",
    description:
      "Astronomers officially recognize 88 constellations covering the entire sky! Explore 20 major favorites and complete 3 missions + reflections to unlock Stars.",
    cardCount: 5,
    quizCount: 5,
    requiredToComplete: 3,
    introFact:
      "There are 88 official IAU constellations covering both the Northern and Southern skies — like a giant connect-the-dots atlas!",
  },
  {
    id: 3,
    title: "Level 3: Stars — From Red Dwarfs to Hypergiants",
    shortTitle: "Stars",
    certificateTitle: "Stellar Scientist — Level 3",
    medalName: "Supernova Spark Medal",
    medalEmoji: "⭐",
    badgeColor: "border-orange-400/45 bg-orange-400/15 text-orange-200",
    accentHex: "#FB923C",
    gradient: "from-rose-400 via-amber-400 to-sky-300",
    description:
      "Meet 30 famous stars ranked from tiny chilly Red Dwarfs up to jaw-dropping Hypergiants! Complete 3 star missions + reflections to unlock Galaxies.",
    cardCount: 5,
    quizCount: 5,
    requiredToComplete: 3,
    introFact:
      "A star's color tells you its temperature: cool stars glow red, medium stars glow yellow-white, and sizzling giants blaze blue!",
  },
  {
    id: 4,
    title: "Level 4: Galaxies — Giant Star Cities",
    shortTitle: "Galaxies",
    certificateTitle: "Galaxy Explorer — Level 4",
    medalName: "Spiral City Medal",
    medalEmoji: "🌌",
    badgeColor: "border-purple-400/45 bg-purple-400/15 text-purple-200",
    accentHex: "#A78BFA",
    gradient: "from-purple-400 via-fuchsia-400 to-cyan-400",
    description:
      "Now that you know stars, zoom out into swirling cosmic islands packed with billions of them! Complete 3 galaxy missions + reflections to reach Space Events.",
    cardCount: 6,
    quizCount: 6,
    requiredToComplete: 3,
    introFact:
      "Scientists estimate there are over 2 trillion galaxies in the observable universe!",
  },
  {
    id: 5,
    title: "Level 5: Extreme Space Events",
    shortTitle: "Space Events",
    certificateTitle: "Cosmic Storm Chaser — Level 5",
    medalName: "Eclipse & Nova Medal",
    medalEmoji: "💥",
    badgeColor: "border-rose-400/45 bg-rose-400/15 text-rose-200",
    accentHex: "#FB7185",
    gradient: "from-rose-400 via-orange-400 to-amber-300",
    description:
      "Witness eclipses, exploding supernovae, meteor showers, and mind-bending black holes! Complete 3 event missions + reflections to unlock Space Matters.",
    cardCount: 6,
    quizCount: 6,
    requiredToComplete: 3,
    introFact:
      "When massive stars explode as supernovae, they scatter the calcium in your bones and the iron in your blood into space!",
  },
  {
    id: 6,
    title: "Level 6: Deep Space Matters & Hidden Forces",
    shortTitle: "Space Matters",
    certificateTitle: "Grand Cosmic Master — Level 6",
    medalName: "Dark Matter Crown Medal",
    medalEmoji: "👑",
    badgeColor: "border-emerald-400/45 bg-emerald-400/15 text-emerald-200",
    accentHex: "#34D399",
    gradient: "from-emerald-400 via-cyan-400 to-purple-400",
    description:
      "Tackle the universe's biggest secrets with 7 deep story cards: nebulae, space dust, gravity, dark matter, dark energy, and antimatter!",
    cardCount: 7,
    quizCount: 7,
    requiredToComplete: 3,
    introFact:
      "Everything you can see — every planet, star, and galaxy — makes up less than 5% of the entire universe!",
  },
];

export const LEVEL_MAP: Record<LevelId, LevelDefinition> = Object.fromEntries(
  LEVELS.map((l) => [l.id, l])
) as Record<LevelId, LevelDefinition>;

// ======================== LEVEL 1: SOLAR SYSTEM (SUN + 8 PLANETS + MOON = 10 CORE MISSIONS) ========================
export const PLANET_MISSIONS: MissionMeta[] = [
  {
    id: "soleil",
    level: 1,
    order: 1,
    category: "planet",
    isCore: true,
    isStarBody: true,
    name: "The Sun",
    englishName: "Sun",
    subtitle: "Our Mighty Home Star",
    nasaQuery: "solar flare sun SDO",
    wikiTitle: "Sun",
    jplCommand: "10",
    solarSystemId: "soleil",
    tagline: "The blazing center of our Solar System powering every planet and Moon!",
    accentHex: "#FBBF24",
    badgeColor: "border-yellow-400/40 bg-yellow-400/15 text-yellow-200",
    gradient: "from-yellow-200 via-amber-400 to-orange-600",
    composition: [
      { name: "Nuclear Fusion Core", percentage: 25, material: "Hydrogen fusing into helium", color: "#FFFFFF", radiusRatio: 0.28 },
      { name: "Hydrogen Plasma Body", percentage: 73, material: "~73% hydrogen & ~25% helium plasma", color: "#FBBF24", radiusRatio: 0.9 },
      { name: "Glowing Corona & Photosphere", percentage: 2, material: "Trace heavier elements & solar flares", color: "#F97316", radiusRatio: 1.0 },
    ],
  },
  {
    id: "mercure",
    level: 1,
    order: 2,
    category: "planet",
    isCore: true,
    name: "Mercury",
    englishName: "Mercury",
    subtitle: "The Speedy Iron Cannonball",
    nasaQuery: "mercury messenger planet craters",
    wikiTitle: "Mercury (planet)",
    jplCommand: "199",
    solarSystemId: "mercure",
    tagline: "Closest planet to the Sun — tiny, super fast, and almost all giant metal core!",
    accentHex: "#94A3B8",
    badgeColor: "border-slate-300/40 bg-slate-300/15 text-slate-200",
    gradient: "from-slate-200 via-slate-400 to-slate-600",
    composition: [
      { name: "Giant Iron-Nickel Core", percentage: 70, material: "Solid & molten iron metal", color: "#F59E0B", radiusRatio: 0.85 },
      { name: "Rocky Silicate Mantle", percentage: 22, material: "Dense silicate rock", color: "#78716C", radiusRatio: 0.96 },
      { name: "Thin Cratered Crust", percentage: 8, material: "Dusty dark basalt rock", color: "#94A3B8", radiusRatio: 1.0 },
    ],
  },
  {
    id: "venus",
    level: 1,
    order: 3,
    category: "planet",
    isCore: true,
    name: "Venus",
    englishName: "Venus",
    subtitle: "The Backwards Greenhouse Oven",
    nasaQuery: "venus atmosphere clouds planet",
    wikiTitle: "Venus",
    jplCommand: "299",
    solarSystemId: "venus",
    tagline: "Hottest planet of all — wrapped in thick golden sulfuric clouds!",
    accentHex: "#FBBF24",
    badgeColor: "border-amber-300/40 bg-amber-300/15 text-amber-200",
    gradient: "from-yellow-200 via-amber-400 to-orange-600",
    composition: [
      { name: "Iron-Nickel Core", percentage: 32, material: "Hot metal center", color: "#F97316", radiusRatio: 0.52 },
      { name: "Hot Rocky Mantle", percentage: 56, material: "Dense silicate rock", color: "#B45309", radiusRatio: 0.92 },
      { name: "Volcanic Crust & Acid Clouds", percentage: 12, material: "Basalt rock + thick CO₂ sky", color: "#FDE68A", radiusRatio: 1.0 },
    ],
  },
  {
    id: "terre",
    level: 1,
    order: 4,
    category: "planet",
    isCore: true,
    name: "Earth",
    englishName: "Earth",
    subtitle: "Our Sparkling Ocean Home",
    nasaQuery: "earth from space blue marble",
    wikiTitle: "Earth",
    jplCommand: "399",
    solarSystemId: "terre",
    tagline: "The only known world with liquid oceans, fluffy oxygen skies, and pizza!",
    accentHex: "#34D399",
    badgeColor: "border-emerald-400/40 bg-emerald-400/15 text-emerald-200",
    gradient: "from-sky-300 via-emerald-400 to-blue-700",
    composition: [
      { name: "Iron-Nickel Inner & Outer Core", percentage: 32, material: "Solid inner + liquid iron core", color: "#FBBF24", radiusRatio: 0.55 },
      { name: "Silicate Mantle", percentage: 65, material: "Slowly churning hot rock", color: "#EA580C", radiusRatio: 0.93 },
      { name: "Crust, Oceans & Breathable Air", percentage: 3, material: "Granite, water (71% surface), N₂/O₂ sky", color: "#38BDF8", radiusRatio: 1.0 },
    ],
  },
  {
    id: "lune",
    level: 1,
    order: 5,
    category: "planet",
    isCore: true,
    isMoon: true,
    name: "The Moon",
    englishName: "Moon",
    subtitle: "Earth's Nighttime Sidekick",
    nasaQuery: "moon apollo surface craters",
    wikiTitle: "Moon",
    jplCommand: "301",
    solarSystemId: "lune",
    tagline: "Dusty, cratered neighbor that pulls our ocean tides and inspired Apollo!",
    accentHex: "#CBD5E1",
    badgeColor: "border-slate-300/40 bg-slate-300/15 text-slate-200",
    gradient: "from-slate-100 via-slate-300 to-slate-500",
    composition: [
      { name: "Small Iron Core", percentage: 20, material: "Solid & partly molten iron", color: "#F59E0B", radiusRatio: 0.25 },
      { name: "Rocky Mantle", percentage: 72, material: "Magma-cooled olivine & pyroxene rock", color: "#64748B", radiusRatio: 0.92 },
      { name: "Cratered Regolith Crust", percentage: 8, material: "Dusty gray basalt & highland rock", color: "#CBD5E1", radiusRatio: 1.0 },
    ],
  },
  {
    id: "mars",
    level: 1,
    order: 6,
    category: "planet",
    isCore: true,
    name: "Mars",
    englishName: "Mars",
    subtitle: "The Rusty Red Adventure",
    nasaQuery: "mars rover perseverance",
    wikiTitle: "Mars",
    jplCommand: "499",
    solarSystemId: "mars",
    tagline: "Iron-rust deserts, towering volcanoes, icy polar caps, and NASA robots!",
    accentHex: "#F97316",
    badgeColor: "border-orange-400/40 bg-orange-400/15 text-orange-200",
    gradient: "from-amber-300 via-orange-500 to-red-700",
    composition: [
      { name: "Iron-Nickel-Sulfur Core", percentage: 21, material: "Liquid metal rich in sulfur", color: "#F59E0B", radiusRatio: 0.54 },
      { name: "Silicate Mantle", percentage: 70, material: "Iron-rich rocky layers", color: "#9A3412", radiusRatio: 0.93 },
      { name: "Rusty Crust & Thin CO₂ Sky", percentage: 9, material: "Iron oxide dust + water ice caps", color: "#FB923C", radiusRatio: 1.0 },
    ],
  },
  {
    id: "jupiter",
    level: 1,
    order: 7,
    category: "planet",
    isCore: true,
    name: "Jupiter",
    englishName: "Jupiter",
    subtitle: "The Striped Storm King",
    nasaQuery: "jupiter juno great red spot",
    wikiTitle: "Jupiter",
    jplCommand: "599",
    solarSystemId: "jupiter",
    tagline: "Biggest planet in our system — a giant swirling ball of hydrogen and helium!",
    accentHex: "#F59E0B",
    badgeColor: "border-amber-300/40 bg-amber-300/15 text-amber-200",
    gradient: "from-orange-200 via-amber-500 to-amber-800",
    composition: [
      { name: "Fuzzy Rock & Ice Core", percentage: 5, material: "Super-squished rock, metal & ice", color: "#64748B", radiusRatio: 0.25 },
      { name: "Liquid Metallic Hydrogen", percentage: 70, material: "Squished hydrogen acting like metal!", color: "#38BDF8", radiusRatio: 0.78 },
      { name: "Hydrogen & Helium Gas Clouds", percentage: 25, material: "89% hydrogen, 10% helium, ammonia storms", color: "#F59E0B", radiusRatio: 1.0 },
    ],
  },
  {
    id: "saturne",
    level: 1,
    order: 8,
    category: "planet",
    isCore: true,
    hasRings: true,
    name: "Saturn",
    englishName: "Saturn",
    subtitle: "The Jewel With Icy Rings",
    nasaQuery: "saturn cassini rings",
    wikiTitle: "Saturn",
    jplCommand: "699",
    solarSystemId: "saturne",
    tagline: "So light it could float in a giant bathtub — ringed by sparkling ice chunks!",
    accentHex: "#22D3EE",
    badgeColor: "border-cyan-400/40 bg-cyan-400/15 text-cyan-200",
    gradient: "from-amber-100 via-yellow-300 to-amber-600",
    composition: [
      { name: "Dense Rock & Ice Core", percentage: 15, material: "Metals, rock & super-compressed ice", color: "#78716C", radiusRatio: 0.34 },
      { name: "Liquid Metallic Hydrogen", percentage: 35, material: "Electrically charged hydrogen ocean", color: "#67E8F9", radiusRatio: 0.65 },
      { name: "Hydrogen-Helium Atmosphere & Rings", percentage: 50, material: "Gas bands + billions of water-ice ring chunks", color: "#FDE047", radiusRatio: 1.0 },
    ],
  },
  {
    id: "uranus",
    level: 1,
    order: 9,
    category: "planet",
    isCore: true,
    hasRings: true,
    name: "Uranus",
    englishName: "Uranus",
    subtitle: "The Sideways Cyan Ice Giant",
    nasaQuery: "uranus ice giant planet voyager",
    wikiTitle: "Uranus",
    jplCommand: "799",
    solarSystemId: "uranus",
    tagline: "Rolls sideways around the Sun wearing icy blue-green methane clouds!",
    accentHex: "#67E8F9",
    badgeColor: "border-cyan-300/40 bg-cyan-300/15 text-cyan-100",
    gradient: "from-cyan-100 via-cyan-300 to-teal-600",
    composition: [
      { name: "Small Rocky Core", percentage: 15, material: "Silicate rock & iron-nickel", color: "#64748B", radiusRatio: 0.28 },
      { name: "Hot Slushy Ice Mantle", percentage: 65, material: "Water, ammonia & methane ices", color: "#0284C7", radiusRatio: 0.8 },
      { name: "Hydrogen, Helium & Methane Sky", percentage: 20, material: "Methane absorbs red light → cyan glow!", color: "#67E8F9", radiusRatio: 1.0 },
    ],
  },
  {
    id: "neptune",
    level: 1,
    order: 10,
    category: "planet",
    isCore: true,
    name: "Neptune",
    englishName: "Neptune",
    subtitle: "The Supersonic Blue Ice Giant",
    nasaQuery: "neptune blue planet voyager winds",
    wikiTitle: "Neptune",
    jplCommand: "899",
    solarSystemId: "neptune",
    tagline: "Farthest planet from the Sun — home to the fastest winds in the Solar System!",
    accentHex: "#3B82F6",
    badgeColor: "border-blue-400/40 bg-blue-400/15 text-blue-200",
    gradient: "from-sky-300 via-blue-500 to-indigo-800",
    composition: [
      { name: "Rocky Iron-Silicate Core", percentage: 17, material: "Rock & metal bigger than Earth", color: "#475569", radiusRatio: 0.3 },
      { name: "Dense Water-Ammonia Ice Mantle", percentage: 63, material: "Superheated slushy ocean of ices", color: "#1D4ED8", radiusRatio: 0.8 },
      { name: "Methane-Rich Stormy Atmosphere", percentage: 20, material: "Hydrogen, helium & supersonic methane winds", color: "#38BDF8", radiusRatio: 1.0 },
    ],
  },
];

// Sun and Moon are now core Level 1 Solar System missions (no separate bonus list needed)
export const BONUS_MISSIONS: MissionMeta[] = [];

// ======================== LEVEL 2: 20 MAJOR CONSTELLATIONS (out of 88 official!) ========================
const C_DATA: Array<{
  id: string;
  name: string;
  subtitle: string;
  season: string;
  brightestStar: string;
  tagline: string;
  joke: string;
  stars: Array<[number, number]>;
  lines: Array<[number, number]>;
}> = [
  {
    id: "const-orion",
    name: "Orion",
    subtitle: "The Cosmic Belt Hunter",
    season: "Winter",
    brightestStar: "Rigel",
    tagline: "Easy to spot thanks to three super-bright stars lined up like a belt!",
    joke: "Orion never loses his pants — his belt is literally made of three giant stars!",
    stars: [[30, 18], [68, 22], [38, 48], [50, 50], [62, 52], [28, 82], [72, 78]],
    lines: [[0, 1], [0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6], [5, 6]],
  },
  {
    id: "const-ursa-major",
    name: "Ursa Major",
    subtitle: "The Great Bear & Big Dipper",
    season: "Spring",
    brightestStar: "Alioth",
    tagline: "Home of the famous Big Dipper — it points straight to the North Star!",
    joke: "Why didn't the Big Dipper spill its soup? Because it's floating in zero gravity!",
    stars: [[15, 38], [30, 32], [44, 40], [56, 48], [60, 68], [82, 69], [86, 49]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]],
  },
  {
    id: "const-ursa-minor",
    name: "Ursa Minor",
    subtitle: "Little Dipper & North Star",
    season: "All Year (North)",
    brightestStar: "Polaris",
    tagline: "The tip of its handle is Polaris — Earth's trusty sky compass!",
    joke: "Polaris is the chillest star around — it barely moves all night!",
    stars: [[85, 25], [70, 34], [55, 38], [42, 48], [38, 66], [20, 66], [18, 48]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]],
  },
  {
    id: "const-cassiopeia",
    name: "Cassiopeia",
    subtitle: "The Giant Glowing W",
    season: "Autumn",
    brightestStar: "Schedar",
    tagline: "Looks like a huge sparkling W (or M!) sitting right in the Milky Way.",
    joke: "Space teachers love Cassiopeia because it gives the universe a giant 'W' for Wow!",
    stars: [[14, 34], [32, 68], [50, 42], [68, 72], [86, 30]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4]],
  },
  {
    id: "const-cygnus",
    name: "Cygnus",
    subtitle: "The Soaring Space Swan",
    season: "Summer",
    brightestStar: "Deneb",
    tagline: "A giant swan flapping its wings down the river of the Milky Way!",
    joke: "Cygnus never migrates south for winter — it already owns the whole galaxy!",
    stars: [[50, 14], [50, 45], [50, 84], [18, 46], [82, 46]],
    lines: [[0, 1], [1, 2], [3, 1], [1, 4]],
  },
  {
    id: "const-scorpius",
    name: "Scorpius",
    subtitle: "The Curved Scorpion Tail",
    season: "Summer",
    brightestStar: "Antares",
    tagline: "Stars curl into a glowing scorpion hook led by fiery red Antares!",
    joke: "Don't worry — Antares only stings with super-hot starlight!",
    stars: [[24, 24], [34, 32], [44, 30], [52, 42], [58, 58], [62, 74], [74, 80], [82, 68]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7]],
  },
  {
    id: "const-leo",
    name: "Leo",
    subtitle: "The Proud Spring Lion",
    season: "Spring",
    brightestStar: "Regulus",
    tagline: "Its head curves like a backward question mark above a triangle tail!",
    joke: "Leo roars so quietly you need a radio telescope to hear him!",
    stars: [[24, 40], [28, 22], [42, 18], [46, 36], [38, 56], [68, 50], [84, 62]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 4]],
  },
  {
    id: "const-taurus",
    name: "Taurus",
    subtitle: "The Bull With the Pleiades",
    season: "Winter",
    brightestStar: "Aldebaran",
    tagline: "Contains the sparkling Pleiades 'Seven Sisters' star cluster!",
    joke: "Taurus charges across the sky at zero miles per hour — classic stubborn bull!",
    stars: [[22, 22], [42, 48], [52, 58], [64, 46], [84, 26], [30, 74], [76, 72]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [1, 5], [3, 6]],
  },
  {
    id: "const-gemini",
    name: "Gemini",
    subtitle: "The Side-by-Side Twins",
    season: "Winter",
    brightestStar: "Pollux",
    tagline: "Two twin bright stars — Castor and Pollux — standing shoulder to shoulder!",
    joke: "When teachers mix up Castor and Pollux, they just say 'nice starshine, buddy!'",
    stars: [[34, 18], [66, 20], [38, 48], [62, 48], [28, 82], [72, 82]],
    lines: [[0, 1], [0, 2], [1, 3], [2, 3], [2, 4], [3, 5]],
  },
  {
    id: "const-pegasus",
    name: "Pegasus",
    subtitle: "The Great Flying Square",
    season: "Autumn",
    brightestStar: "Enif",
    tagline: "Look for a huge crisp square of stars flying across autumn skies!",
    joke: "Pegasus is the only winged horse who doesn't need airport security!",
    stars: [[32, 28], [68, 28], [68, 66], [32, 66], [16, 76], [84, 20]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [1, 5]],
  },
  {
    id: "const-andromeda",
    name: "Andromeda",
    subtitle: "Gateway to Another Galaxy",
    season: "Autumn",
    brightestStar: "Alpheratz",
    tagline: "Hides the giant Andromeda Galaxy — visible with your own eyes!",
    joke: "Andromeda shares one corner star with Pegasus — cosmic roommate goals!",
    stars: [[20, 68], [38, 52], [58, 38], [80, 24], [48, 68]],
    lines: [[0, 1], [1, 2], [2, 3], [1, 4]],
  },
  {
    id: "const-lyra",
    name: "Lyra",
    subtitle: "The Musical Star Harp",
    season: "Summer",
    brightestStar: "Vega",
    tagline: "Features blazing blue-white Vega — one of our brightest summer stars!",
    joke: "Captain Vega is named after this star — sadly her guitar is slightly quieter.",
    stars: [[52, 22], [44, 42], [60, 44], [58, 72], [40, 70]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 1]],
  },
  {
    id: "const-aquila",
    name: "Aquila",
    subtitle: "The Diving Sky Eagle",
    season: "Summer",
    brightestStar: "Altair",
    tagline: "Altair spins so fast it squishes itself slightly flat like a pancake!",
    joke: "Altair is the fidget spinner champion of the summer sky!",
    stars: [[50, 24], [38, 36], [62, 38], [50, 60], [20, 56], [80, 56], [50, 82]],
    lines: [[1, 0], [0, 2], [0, 3], [3, 4], [3, 5], [3, 6]],
  },
  {
    id: "const-canis-major",
    name: "Canis Major",
    subtitle: "The Big Dog & Sirius",
    season: "Winter",
    brightestStar: "Sirius",
    tagline: "Home to Sirius — the absolute brightest star in Earth's entire night sky!",
    joke: "Sirius isn't joking around — he's literally the 'Dog Star'!",
    stars: [[42, 26], [30, 42], [58, 42], [50, 64], [74, 80], [24, 72]],
    lines: [[0, 1], [0, 2], [2, 3], [3, 4], [3, 5], [1, 5]],
  },
  {
    id: "const-crux",
    name: "Crux",
    subtitle: "The Southern Cross",
    season: "South Sky",
    brightestStar: "Acrux",
    tagline: "Smallest of all 88 constellations — yet famous on flags around the world!",
    joke: "Crux proves you don't need to be huge to be a superstar!",
    stars: [[50, 18], [50, 82], [24, 48], [76, 46]],
    lines: [[0, 1], [2, 3]],
  },
  {
    id: "const-draco",
    name: "Draco",
    subtitle: "The Winding Sky Dragon",
    season: "All Year (North)",
    brightestStar: "Eltanin",
    tagline: "Curly line of stars sneaking between the Big and Little Dippers!",
    joke: "Draco wanted to breathe fire, but space has zero oxygen!",
    stars: [[22, 24], [36, 18], [46, 32], [32, 40], [56, 54], [72, 64], [64, 82], [84, 78]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 0], [2, 4], [4, 5], [5, 6], [6, 7]],
  },
  {
    id: "const-perseus",
    name: "Perseus",
    subtitle: "The Meteor Shower Hero",
    season: "Autumn",
    brightestStar: "Mirfak",
    tagline: "Where the dazzling Perseid meteor shower seems to rain from every August!",
    joke: "Perseus brings the coolest free fireworks show every summer!",
    stars: [[42, 16], [48, 38], [64, 50], [34, 56], [24, 78], [74, 74]],
    lines: [[0, 1], [1, 2], [2, 5], [1, 3], [3, 4]],
  },
  {
    id: "const-sagittarius",
    name: "Sagittarius",
    subtitle: "The Milky Way Teapot",
    season: "Summer",
    brightestStar: "Kaus Australis",
    tagline: "Looks like a cosmic teapot pouring steam straight into our galaxy's heart!",
    joke: "If you look right past the teapot's spout, you're staring toward a supermassive black hole!",
    stars: [[22, 56], [40, 44], [58, 44], [74, 58], [62, 74], [38, 74], [49, 26]],
    lines: [[0, 1], [1, 6], [6, 2], [1, 2], [2, 3], [3, 4], [4, 5], [5, 1]],
  },
  {
    id: "const-aquarius",
    name: "Aquarius",
    subtitle: "The Cosmic Water Bearer",
    season: "Autumn",
    brightestStar: "Sadalsuud",
    tagline: "An ancient star pattern streaming sparkling dots down the autumn sky.",
    joke: "Careful — Aquarius holds water, yet somehow still can't grow a lawn in space!",
    stars: [[24, 28], [40, 34], [54, 24], [64, 46], [58, 66], [76, 80], [40, 74]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [3, 6]],
  },
  {
    id: "const-centaurus",
    name: "Centaurus",
    subtitle: "Home to Our Nearest Star Neighbor",
    season: "South Sky",
    brightestStar: "Alpha Centauri",
    tagline: "Contains Alpha & Proxima Centauri — the closest star system to our Sun!",
    joke: "Only 4.2 light-years away — practically next door in cosmic miles!",
    stars: [[26, 26], [42, 42], [60, 38], [76, 24], [48, 62], [32, 80], [70, 78]],
    lines: [[0, 1], [1, 2], [2, 3], [1, 4], [4, 5], [4, 6]],
  },
];

export const CONSTELLATION_MISSIONS: MissionMeta[] = C_DATA.map((c, idx) => ({
  id: c.id,
  level: 2,
  order: idx + 1,
  category: "constellation",
  isCore: true,
  name: c.name,
  englishName: `${c.name} constellation`,
  subtitle: c.subtitle,
  nasaQuery: `${c.name} constellation stars`,
  wikiTitle: `${c.name} (constellation)`,
  tagline: c.tagline,
  funJoke: c.joke,
  accentHex: "#22D3EE",
  badgeColor: "border-cyan-400/40 bg-cyan-400/15 text-cyan-200",
  gradient: "from-cyan-300 via-blue-400 to-indigo-600",
  constellationSeason: c.season,
  brightestStar: c.brightestStar,
  starCoords: c.stars,
  starLines: c.lines,
}));

// ======================== LEVEL 3: GALAXIES ========================
export const GALAXY_MISSIONS: MissionMeta[] = [
  {
    id: "gal-milky-way",
    level: 4,
    order: 1,
    category: "galaxy",
    isCore: true,
    name: "Milky Way",
    englishName: "Milky Way galaxy",
    subtitle: "Our Home Barred Spiral Galaxy",
    nasaQuery: "milky way galaxy band night sky",
    wikiTitle: "Milky Way",
    tagline: "Home to 100–400 billion stars — including our very own Sun and Earth!",
    funJoke: "Despite its name, scientists still haven't found a single space cookie to dunk in it!",
    quickTag: "Barred Spiral • Home!",
    accentHex: "#A78BFA",
    badgeColor: "border-purple-400/40 bg-purple-400/15 text-purple-200",
    gradient: "from-purple-300 via-indigo-400 to-cyan-500",
  },
  {
    id: "gal-andromeda",
    level: 4,
    order: 2,
    category: "galaxy",
    isCore: true,
    name: "Andromeda",
    englishName: "Andromeda Galaxy",
    subtitle: "Our Giant Cosmic Neighbor",
    nasaQuery: "andromeda galaxy m31 nasa",
    wikiTitle: "Andromeda Galaxy",
    tagline: "Packing roughly 1 trillion stars — heading for a slow cosmic hug in 4.5 billion years!",
    funJoke: "Don't pack a helmet yet — stars are so far apart they'll almost all wave right past each other!",
    quickTag: "Giant Spiral • 2.5M ly",
    accentHex: "#C084FC",
    badgeColor: "border-fuchsia-400/40 bg-fuchsia-400/15 text-fuchsia-200",
    gradient: "from-fuchsia-300 via-purple-500 to-indigo-700",
  },
  {
    id: "gal-triangulum",
    level: 4,
    order: 3,
    category: "galaxy",
    isCore: true,
    name: "Triangulum",
    englishName: "Triangulum Galaxy",
    subtitle: "The Baby-Star Factory",
    nasaQuery: "triangulum galaxy m33 hubble",
    wikiTitle: "Triangulum Galaxy",
    tagline: "Third-largest member of our Local Group — busy making bright new stars!",
    funJoke: "Smallest of the big trio, yet still holds 40 billion stars!",
    quickTag: "Spiral • 2.7M ly",
    accentHex: "#38BDF8",
    badgeColor: "border-sky-400/40 bg-sky-400/15 text-sky-200",
    gradient: "from-sky-200 via-indigo-400 to-purple-700",
  },
  {
    id: "gal-whirlpool",
    level: 4,
    order: 4,
    category: "galaxy",
    isCore: true,
    name: "Whirlpool Galaxy",
    englishName: "Whirlpool Galaxy",
    subtitle: "The Ultimate Cosmic Pinwheel",
    nasaQuery: "whirlpool galaxy m51 hubble",
    wikiTitle: "Whirlpool Galaxy",
    tagline: "Gorgeous spiral arms sculpted by a tiny dancing neighbor galaxy!",
    funJoke: "Looks like someone stirred the cosmos with a giant glowing spoon!",
    quickTag: "Grand Design • M51",
    accentHex: "#F472B6",
    badgeColor: "border-pink-400/40 bg-pink-400/15 text-pink-200",
    gradient: "from-pink-300 via-purple-400 to-blue-700",
  },
  {
    id: "gal-sombrero",
    level: 4,
    order: 5,
    category: "galaxy",
    isCore: true,
    name: "Sombrero Galaxy",
    englishName: "Sombrero Galaxy",
    subtitle: "The Stylish Space Hat",
    nasaQuery: "sombrero galaxy m104 nasa",
    wikiTitle: "Sombrero Galaxy",
    tagline: "Bright glowing center ringed by a dramatic dark lane of space dust!",
    funJoke: "Best-dressed galaxy in the universe — permanently ready for Fiesta Night!",
    quickTag: "Edge-On • M104",
    accentHex: "#FBBF24",
    badgeColor: "border-amber-400/40 bg-amber-400/15 text-amber-200",
    gradient: "from-amber-200 via-orange-400 to-slate-700",
  },
  {
    id: "gal-lmc",
    level: 4,
    order: 6,
    category: "galaxy",
    isCore: true,
    name: "Large Magellanic Cloud",
    englishName: "Large Magellanic Cloud",
    subtitle: "Our Satellite Companion Galaxy",
    nasaQuery: "large magellanic cloud hubble nebula",
    wikiTitle: "Large Magellanic Cloud",
    tagline: "A dwarf galaxy orbiting right around our own Milky Way!",
    funJoke: "Basically our galaxy's loyal cosmic puppy!",
    quickTag: "Dwarf Irregular • 163k ly",
    accentHex: "#22D3EE",
    badgeColor: "border-cyan-400/40 bg-cyan-400/15 text-cyan-200",
    gradient: "from-cyan-200 via-blue-400 to-purple-700",
  },
];

// ======================== LEVEL 4: 30 WELL-KNOWN STARS (RED DWARF → HYPERGIANT!) ========================
const S_DATA: Array<{
  id: string;
  name: string;
  tier: NonNullable<MissionMeta["starTier"]>;
  color: string;
  sizeVsSun: string;
  distanceLy: string;
  constellation: string;
  tagline: string;
}> = [
  // Red Dwarfs (tiny, cool, super long-lived!)
  { id: "star-proxima", name: "Proxima Centauri", tier: "red-dwarf", color: "#F87171", sizeVsSun: "0.15× Sun", distanceLy: "4.2 ly", constellation: "Centaurus", tagline: "Closest star to Earth besides our Sun — small, red, and feisty!" },
  { id: "star-trappist-1", name: "TRAPPIST-1", tier: "red-dwarf", color: "#EF4444", sizeVsSun: "0.12× Sun", distanceLy: "40.6 ly", constellation: "Aquarius", tagline: "Tiny Jupiter-sized red star hosting SEVEN rocky Earth-sized planets!" },
  { id: "star-barnard", name: "Barnard's Star", tier: "red-dwarf", color: "#DC2626", sizeVsSun: "0.19× Sun", distanceLy: "5.96 ly", constellation: "Ophiuchus", tagline: "Zooms across Earth's sky faster than any other known star!" },
  { id: "star-wolf-359", name: "Wolf 359", tier: "red-dwarf", color: "#EF4444", sizeVsSun: "0.14× Sun", distanceLy: "7.9 ly", constellation: "Leo", tagline: "Super dim red dwarf famous in sci-fi stories!" },
  { id: "star-ross-128", name: "Ross 128", tier: "red-dwarf", color: "#F87171", sizeVsSun: "0.20× Sun", distanceLy: "11.0 ly", constellation: "Virgo", tagline: "Calm, gentle red dwarf with a cozy rocky planet!" },
  // Orange Dwarfs
  { id: "star-alpha-cen-b", name: "Alpha Centauri B", tier: "orange-dwarf", color: "#FB923C", sizeVsSun: "0.86× Sun", distanceLy: "4.4 ly", constellation: "Centaurus", tagline: "Cozy orange twin orbiting close to Alpha Centauri A!" },
  { id: "star-epsilon-eridani", name: "Epsilon Eridani", tier: "orange-dwarf", color: "#F97316", sizeVsSun: "0.74× Sun", distanceLy: "10.5 ly", constellation: "Eridanus", tagline: "Young baby-version of our Sun surrounded by dusty asteroid rings!" },
  { id: "star-61-cygni", name: "61 Cygni", tier: "orange-dwarf", color: "#FB923C", sizeVsSun: "0.67× Sun", distanceLy: "11.4 ly", constellation: "Cygnus", tagline: "First star whose distance scientists ever measured!" },
  // Yellow Dwarfs (like our Sun!)
  { id: "star-sol", name: "The Sun (Sol)", tier: "yellow-dwarf", color: "#FDE047", sizeVsSun: "1.0× Sun", distanceLy: "0.000016 ly", constellation: "Our System", tagline: "Our own medium-sized yellow-white star keeping Earth cozy!" },
  { id: "star-alpha-cen-a", name: "Alpha Centauri A", tier: "yellow-dwarf", color: "#FEF08A", sizeVsSun: "1.22× Sun", distanceLy: "4.4 ly", constellation: "Centaurus", tagline: "Almost an identical twin to our Sun — just slightly brighter!" },
  { id: "star-tau-ceti", name: "Tau Ceti", tier: "yellow-dwarf", color: "#FDE047", sizeVsSun: "0.79× Sun", distanceLy: "11.9 ly", constellation: "Cetus", tagline: "Steady yellow star beloved by planet hunters!" },
  // White / Blue-White Main Sequence
  { id: "star-procyon", name: "Procyon", tier: "white-star", color: "#FEF9C3", sizeVsSun: "2.0× Sun", distanceLy: "11.5 ly", constellation: "Canis Minor", tagline: "Bright crisp star forming the famous Winter Triangle!" },
  { id: "star-altair", name: "Altair", tier: "white-star", color: "#E0F2FE", sizeVsSun: "1.8× Sun", distanceLy: "16.7 ly", constellation: "Aquila", tagline: "Spins once every 9 hours — squishing itself into a cosmic pancake!" },
  { id: "star-sirius", name: "Sirius", tier: "white-star", color: "#BAE6FD", sizeVsSun: "1.7× Sun", distanceLy: "8.6 ly", constellation: "Canis Major", tagline: "Brightest star in Earth's entire night sky!" },
  { id: "star-fomalhaut", name: "Fomalhaut", tier: "white-star", color: "#E0F2FE", sizeVsSun: "1.8× Sun", distanceLy: "25 ly", constellation: "Piscis Austrinus", tagline: "Surrounded by a dramatic icy dust ring like an eye!" },
  { id: "star-vega", name: "Vega", tier: "blue-star", color: "#7DD3FC", sizeVsSun: "2.4× Sun", distanceLy: "25 ly", constellation: "Lyra", tagline: "Blazing sapphire star that will become Earth's North Star in 12,000 years!" },
  { id: "star-spica", name: "Spica", tier: "blue-star", color: "#60A5FA", sizeVsSun: "7.5× Sun", distanceLy: "250 ly", constellation: "Virgo", tagline: "Actually two hot blue stars spinning egg-shaped around each other!" },
  { id: "star-regulus", name: "Regulus", tier: "blue-star", color: "#38BDF8", sizeVsSun: "3.1× Sun", distanceLy: "79 ly", constellation: "Leo", tagline: "Heart of Leo the Lion — whipping around at crazy speed!" },
  // Giants
  { id: "star-capella", name: "Capella", tier: "giant", color: "#FDE047", sizeVsSun: "12× Sun", distanceLy: "43 ly", constellation: "Auriga", tagline: "Golden quadruple star system shining high in winter!" },
  { id: "star-pollux", name: "Pollux", tier: "giant", color: "#FDBA74", sizeVsSun: "9× Sun", distanceLy: "34 ly", constellation: "Gemini", tagline: "Warm orange giant twin with its own giant alien planet!" },
  { id: "star-arcturus", name: "Arcturus", tier: "giant", color: "#FB923C", sizeVsSun: "25× Sun", distanceLy: "37 ly", constellation: "Boötes", tagline: "Brightest star in the northern half of the sky!" },
  { id: "star-aldebaran", name: "Aldebaran", tier: "giant", color: "#F97316", sizeVsSun: "44× Sun", distanceLy: "65 ly", constellation: "Taurus", tagline: "Glowing red eye of Taurus the Bull!" },
  // Supergiants
  { id: "star-polaris", name: "Polaris", tier: "supergiant", color: "#FEF08A", sizeVsSun: "37× Sun", distanceLy: "433 ly", constellation: "Ursa Minor", tagline: "The famous North Star is actually a pulsing yellow supergiant!" },
  { id: "star-canopus", name: "Canopus", tier: "supergiant", color: "#F8FAFC", sizeVsSun: "71× Sun", distanceLy: "310 ly", constellation: "Carina", tagline: "Second-brightest star in the sky — used by spacecraft to steer!" },
  { id: "star-rigel", name: "Rigel", tier: "supergiant", color: "#60A5FA", sizeVsSun: "79× Sun", distanceLy: "860 ly", constellation: "Orion", tagline: "Blazing blue supergiant shining 120,000× brighter than our Sun!" },
  { id: "star-deneb", name: "Deneb", tier: "supergiant", color: "#E0F2FE", sizeVsSun: "203× Sun", distanceLy: "2,600 ly", constellation: "Cygnus", tagline: "So monstrously bright we see it across thousands of light-years!" },
  { id: "star-antares", name: "Antares", tier: "supergiant", color: "#EF4444", sizeVsSun: "680× Sun", distanceLy: "550 ly", constellation: "Scorpius", tagline: "Crimson heart of the Scorpion — wider than Mars's orbit!" },
  { id: "star-betelgeuse", name: "Betelgeuse", tier: "supergiant", color: "#F97316", sizeVsSun: "764× Sun", distanceLy: "548 ly", constellation: "Orion", tagline: "Swelling red shoulder of Orion that will go supernova someday!" },
  // Hypergiants (the biggest monsters known!)
  { id: "star-vy-canis-majoris", name: "VY Canis Majoris", tier: "hypergiant", color: "#DC2626", sizeVsSun: "1,420× Sun", distanceLy: "3,900 ly", constellation: "Canis Major", tagline: "One of the largest known red hypergiants — billions of Suns fit inside!" },
  { id: "star-uy-scuti", name: "UY Scuti", tier: "hypergiant", color: "#FB7185", sizeVsSun: "1,700× Sun", distanceLy: "5,100 ly", constellation: "Scutum", tagline: "Titan hypergiant so huge a jetliner would take over 1,000 years to fly around it!" },
];

export const STAR_MISSIONS: MissionMeta[] = S_DATA.map((s, idx) => ({
  id: s.id,
  level: 3,
  order: idx + 1,
  category: "star",
  isCore: true,
  name: s.name,
  englishName: `${s.name} star`,
  subtitle: `${s.tier.replace("-", " ").toUpperCase()} • ${s.sizeVsSun}`,
  nasaQuery: `${s.name} star space nasa`,
  wikiTitle: s.name === "The Sun (Sol)" ? "Sun" : s.name,
  tagline: s.tagline,
  accentHex: s.color,
  badgeColor: "border-orange-400/40 bg-orange-400/15 text-orange-100",
  gradient: "from-rose-400 via-amber-400 to-sky-300",
  starTier: s.tier,
  starColor: s.color,
  sizeVsSun: s.sizeVsSun,
  distanceLy: s.distanceLy,
  constellationName: s.constellation,
  quickTag: `${s.sizeVsSun} • ${s.distanceLy}`,
}));

// ======================== LEVEL 5: SPACE EVENTS ========================
export const EVENT_MISSIONS: MissionMeta[] = [
  {
    id: "evt-eclipse",
    level: 5,
    order: 1,
    category: "event",
    isCore: true,
    name: "Eclipses",
    englishName: "Solar and lunar eclipse",
    subtitle: "Cosmic Shadow Hide-and-Seek",
    nasaQuery: "total solar eclipse corona nasa",
    wikiTitle: "Solar eclipse",
    tagline: "When the Sun, Earth, and Moon line up for the coolest shadow show in space!",
    funJoke: "Even the Sun needs a quick nap behind the Moon once in a while!",
    quickTag: "Solar & Lunar",
    accentHex: "#FBBF24",
    badgeColor: "border-amber-400/40 bg-amber-400/15 text-amber-200",
    gradient: "from-slate-900 via-amber-500 to-orange-500",
  },
  {
    id: "evt-supernova",
    level: 5,
    order: 2,
    category: "event",
    isCore: true,
    name: "Supernova",
    englishName: "Supernova explosion",
    subtitle: "The Universe's Biggest Fireworks",
    nasaQuery: "supernova remnant crab nebula nasa",
    wikiTitle: "Supernova",
    tagline: "A giant star ends its life in an explosion brighter than a whole galaxy!",
    funJoke: "Talk about going out with a cosmic BANG!",
    quickTag: "Star Explosion",
    accentHex: "#FB7185",
    badgeColor: "border-rose-400/40 bg-rose-400/15 text-rose-200",
    gradient: "from-rose-400 via-orange-500 to-yellow-300",
  },
  {
    id: "evt-meteor-shower",
    level: 5,
    order: 3,
    category: "event",
    isCore: true,
    name: "Meteor Showers",
    englishName: "Meteor shower",
    subtitle: "Nature's Shooting Star Parade",
    nasaQuery: "perseid meteor shower night sky",
    wikiTitle: "Meteor shower",
    tagline: "Tiny specks of comet dust zoom into Earth's sky and sparkle like wishes!",
    funJoke: "Those 'shooting stars' are usually smaller than a grain of rice!",
    quickTag: "Perseids & More",
    accentHex: "#22D3EE",
    badgeColor: "border-cyan-400/40 bg-cyan-400/15 text-cyan-200",
    gradient: "from-cyan-300 via-blue-500 to-indigo-700",
  },
  {
    id: "evt-black-hole",
    level: 5,
    order: 4,
    category: "event",
    isCore: true,
    name: "Black Holes",
    englishName: "Black hole",
    subtitle: "Gravity's Ultimate Vacuum",
    nasaQuery: "black hole event horizon nasa",
    wikiTitle: "Black hole",
    tagline: "Where gravity squeezes so tightly that not even a flashlight beam can escape!",
    funJoke: "Yes, scientists really call stretching into a noodle near one 'spaghettification'!",
    quickTag: "Extreme Gravity",
    accentHex: "#C084FC",
    badgeColor: "border-purple-400/40 bg-purple-400/15 text-purple-200",
    gradient: "from-slate-950 via-purple-600 to-orange-400",
  },
  {
    id: "evt-neutron-star",
    level: 5,
    order: 5,
    category: "event",
    isCore: true,
    name: "Neutron Stars & Pulsars",
    englishName: "Neutron star pulsar",
    subtitle: "Spinning Cosmic Lighthouses",
    nasaQuery: "pulsar neutron star nasa animation",
    wikiTitle: "Neutron star",
    tagline: "One teaspoon of neutron star weighs as much as a huge mountain!",
    funJoke: "Good luck carrying THAT snack box in your backpack!",
    quickTag: "Ultra-Dense",
    accentHex: "#38BDF8",
    badgeColor: "border-sky-400/40 bg-sky-400/15 text-sky-200",
    gradient: "from-sky-300 via-cyan-500 to-indigo-800",
  },
  {
    id: "evt-comets",
    level: 5,
    order: 6,
    category: "event",
    isCore: true,
    name: "Comets & Tails",
    englishName: "Comet",
    subtitle: "Giant Dirty Space Snowballs",
    nasaQuery: "comet tail space nasa",
    wikiTitle: "Comet",
    tagline: "Frozen rock-and-ice travelers that grow glowing tails whenever they near the Sun!",
    funJoke: "A comet's tail always points AWAY from the Sun — like cosmic hair in a hairdryer!",
    quickTag: "Icy Visitors",
    accentHex: "#67E8F9",
    badgeColor: "border-teal-400/40 bg-teal-400/15 text-teal-200",
    gradient: "from-teal-200 via-cyan-400 to-blue-700",
  },
];

// ======================== LEVEL 6: SPACE MATTERS & HIDDEN FORCES ========================
export const MATTER_MISSIONS: MissionMeta[] = [
  {
    id: "mat-nebula",
    level: 6,
    order: 1,
    category: "matter",
    isCore: true,
    name: "Nebulae",
    englishName: "Nebula",
    subtitle: "Colorful Star Nurseries",
    nasaQuery: "orion nebula jwst hubble",
    wikiTitle: "Nebula",
    tagline: "Towering clouds of glowing gas and dust where brand-new baby stars are born!",
    funJoke: "Think of a nebula as a cosmic crib — just way sparklier!",
    quickTag: "Gas & Dust",
    accentHex: "#F472B6",
    badgeColor: "border-pink-400/40 bg-pink-400/15 text-pink-200",
    gradient: "from-pink-400 via-purple-500 to-cyan-400",
  },
  {
    id: "mat-space-dust",
    level: 6,
    order: 2,
    category: "matter",
    isCore: true,
    name: "Cosmic Space Dust",
    englishName: "Cosmic dust",
    subtitle: "The Building Blocks of Planets",
    nasaQuery: "cosmic dust stardust nasa",
    wikiTitle: "Cosmic dust",
    tagline: "Tiny specks blown from old stars that clump together to build whole new worlds!",
    funJoke: "Turns out cleaning your room DOES make you a tiny planet builder!",
    quickTag: "Planet Seeds",
    accentHex: "#FBBF24",
    badgeColor: "border-amber-400/40 bg-amber-400/15 text-amber-200",
    gradient: "from-amber-200 via-orange-400 to-slate-700",
  },
  {
    id: "mat-forces",
    level: 6,
    order: 3,
    category: "matter",
    isCore: true,
    name: "Gravity & Cosmic Forces",
    englishName: "Gravity fundamental forces",
    subtitle: "The Invisible Strings of Space",
    nasaQuery: "gravity orbits solar system nasa",
    wikiTitle: "Fundamental interaction",
    tagline: "Four mighty forces — including gravity and magnetism — glue the whole universe together!",
    funJoke: "Gravity is the friend who always pulls you back down to Earth!",
    quickTag: "4 Fundamental Forces",
    accentHex: "#34D399",
    badgeColor: "border-emerald-400/40 bg-emerald-400/15 text-emerald-200",
    gradient: "from-emerald-300 via-teal-500 to-blue-700",
  },
  {
    id: "mat-dark-matter",
    level: 6,
    order: 4,
    category: "matter",
    isCore: true,
    name: "Dark Matter",
    englishName: "Dark matter",
    subtitle: "The Invisible Cosmic Glue",
    nasaQuery: "dark matter galaxy lensing nasa",
    wikiTitle: "Dark matter",
    tagline: "We can't see it, yet its gravity holds swirling galaxies together like an invisible scaffold!",
    funJoke: "Dark matter wins hide-and-seek CHAMPION every year — ~27% of the universe!",
    quickTag: "~27% of Universe",
    accentHex: "#818CF8",
    badgeColor: "border-indigo-400/40 bg-indigo-400/15 text-indigo-200",
    gradient: "from-indigo-400 via-slate-800 to-purple-700",
  },
  {
    id: "mat-dark-energy",
    level: 6,
    order: 5,
    category: "matter",
    isCore: true,
    name: "Dark Energy",
    englishName: "Dark energy",
    subtitle: "The Universe's Speed Booster",
    nasaQuery: "dark energy expanding universe nasa",
    wikiTitle: "Dark energy",
    tagline: "Mysterious force making galaxies zoom apart faster and faster — ~68% of everything!",
    funJoke: "Even the universe likes to keep stretching like a sleepy cat!",
    quickTag: "~68% of Universe",
    accentHex: "#2DD4BF",
    badgeColor: "border-teal-400/40 bg-teal-400/15 text-teal-200",
    gradient: "from-teal-300 via-emerald-500 to-indigo-800",
  },
  {
    id: "mat-antimatter",
    level: 6,
    order: 6,
    category: "matter",
    isCore: true,
    name: "Antimatter & Plasma",
    englishName: "Antimatter",
    subtitle: "Opposite Twins of Normal Matter",
    nasaQuery: "antimatter plasma space nasa",
    wikiTitle: "Antimatter",
    tagline: "Mirror-opposite particles that turn into pure flashes of light if they touch regular matter!",
    funJoke: "If antimatter ever high-fives normal matter — POOF, instant laser light show!",
    quickTag: "Mirror Particles",
    accentHex: "#E879F9",
    badgeColor: "border-fuchsia-400/40 bg-fuchsia-400/15 text-fuchsia-200",
    gradient: "from-fuchsia-300 via-purple-500 to-cyan-400",
  },
];

export const ALL_MISSIONS: MissionMeta[] = [
  ...PLANET_MISSIONS,
  ...BONUS_MISSIONS,
  ...CONSTELLATION_MISSIONS,
  ...GALAXY_MISSIONS,
  ...STAR_MISSIONS,
  ...EVENT_MISSIONS,
  ...MATTER_MISSIONS,
];

// Alias for existing imports
export const MISSIONS: MissionMeta[] = ALL_MISSIONS;

export const MISSION_MAP: Record<string, MissionMeta> = Object.fromEntries(
  ALL_MISSIONS.map((m) => [m.id, m])
);

export function isValidMissionId(id: string): boolean {
  return id in MISSION_MAP;
}

export function getLevelMissions(level: LevelId, includeBonus = false): MissionMeta[] {
  return ALL_MISSIONS.filter(
    (m) => m.level === level && (includeBonus || !m.isBonus)
  ).sort((a, b) => a.order - b.order);
}

export function getLevelStatus(
  levelId: LevelId,
  state: CosmicStorageState
): LevelStatus {
  const level = LEVEL_MAP[levelId];
  const coreMissions = getLevelMissions(levelId, false);
  const completedMissions = coreMissions.filter((m) =>
    Boolean(state.progress[m.id]?.completed)
  );
  const completedCount = completedMissions.length;
  const requiredCount = level.requiredToComplete;
  const completed = completedCount >= requiredCount;

  const accuracies = completedMissions.map((m) => {
    const p = state.progress[m.id];
    if (!p || !p.totalQuestions) return 0;
    return p.bestAccuracy ?? Math.round((p.bestScore / p.totalQuestions) * 100);
  });
  const avgAccuracy =
    accuracies.length > 0
      ? Math.round(accuracies.reduce((a, b) => a + b, 0) / accuracies.length)
      : 0;

  let unlocked = levelId === 1;
  if (levelId > 1) {
    const prevStatus = getLevelStatus((levelId - 1) as LevelId, state);
    unlocked = prevStatus.completed;
  }

  return {
    level,
    unlocked,
    completedCount,
    requiredCount,
    progressPct: Math.min(100, Math.round((completedCount / requiredCount) * 100)),
    completed,
    avgAccuracy,
    hasMedal: completed,
    hasTrophy95: completed && avgAccuracy >= 95,
  };
}

export function isMissionUnlocked(
  missionId: MissionId,
  state: CosmicStorageState
): boolean {
  const mission = MISSION_MAP[missionId];
  if (!mission) return false;
  if (mission.isBonus) return true;
  if (mission.id === "soleil") return true;

  const lvlStatus = getLevelStatus(mission.level, state);
  if (!lvlStatus.unlocked) return false;

  // Level 1 Solar System is sequential: Sun -> Mercury -> Venus -> Earth -> Moon -> Mars -> ... -> Neptune
  if (lvlStatus.level.sequential) {
    const prev = getLevelMissions(mission.level, false).find(
      (m) => m.order === mission.order - 1
    );
    if (!prev) return true;
    return Boolean(state.progress[prev.id]?.completed);
  }

  // Levels 2–6: all topics inside an unlocked level are freely explorable!
  return true;
}

export function getPreviousMission(id: MissionId): MissionMeta | null {
  const mission = MISSION_MAP[id];
  if (!mission || mission.isBonus) return null;
  if (mission.order <= 1) return null;
  return (
    getLevelMissions(mission.level, false).find(
      (m) => m.order === mission.order - 1
    ) ?? null
  );
}

export function getNextMission(id: MissionId): MissionMeta | null {
  const mission = MISSION_MAP[id];
  if (!mission || mission.isBonus) return null;
  const levelMissions = getLevelMissions(mission.level, false);
  return levelMissions.find((m) => m.order === mission.order + 1) ?? null;
}

export function getCardCountForLevel(level: LevelId): number {
  return LEVEL_MAP[level]?.cardCount ?? 4;
}

export function getQuizCountForLevel(level: LevelId): number {
  return LEVEL_MAP[level]?.quizCount ?? 4;
}
