import type { InvitationConfig } from "@/data/invitation";

export const WORLD_WIDTH = 3000;
export const WORLD_HEIGHT = 2400;
export const PLAYER_START = { x: 450, y: 2135 };

export interface Point {
  x: number;
  y: number;
}

export interface RectZone {
  x: number;
  y: number;
  w: number;
  h: number;
  label?: string;
}

export interface LandmarkProp {
  id: string;
  src: string;
  x: number;
  y: number;
  width: number;
  height: number;
  collisionRadius: number;
  /** Optional interactive prompt when standing nearby */
  interactTitle?: string;
  interactBody?: string;
  /** Render flat/below player (e.g. bridges) or split-layer walk-through (hollow logs) */
  layer?: "ysort" | "ground" | "tunnel";
}

export interface FoliageProp {
  id: string;
  src: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  collisionRadius: number;
  swayPhase: number;
}

export interface ClearableVine {
  id: string;
  x: number;
  y: number;
  r: number;
  label: string;
}

export interface SteppingIsland {
  x: number;
  y: number;
  rx: number;
  ry: number;
  kind: "lilypad" | "stone";
}

export interface KeepsakeSpot {
  id: string;
  x: number;
  y: number;
  title: string;
  description: string;
}

export interface CollectibleTreat {
  id: string;
  label: string;
  x: number;
  y: number;
  kind: "star" | "mango" | "balloon";
}

export interface WildFlower {
  x: number;
  y: number;
  color: string;
  size: number;
}

export interface MudPuddle {
  x: number;
  y: number;
  rx: number;
  ry: number;
}

export interface TallGrassPatch {
  x: number;
  y: number;
  r: number;
}

export interface ExtraAnimal {
  id: string;
  name: string;
  src: string;
  x: number;
  y: number;
  width: number;
  height: number;
  collisionRadius: number;
}

// Lower-Left Croc River
export const CROC_RIVER_POINTS: Point[] = [
  { x: -80, y: 1750 },
  { x: 350, y: 1920 },
  { x: 820, y: 2110 },
  { x: 1240, y: 2235 },
  { x: 1460, y: 2470 },
];

// Main Central-to-East Waterfall River
export const MAIN_RIVER_POINTS: Point[] = [
  { x: 420, y: 610 },
  { x: 745, y: 760 },
  { x: 1150, y: 950 },
  { x: 1420, y: 1085 },
  { x: 1850, y: 1455 },
  { x: 2255, y: 1565 },
  { x: 2740, y: 1730 },
  { x: 3080, y: 1850 },
];

export const RIVER_HALF_WIDTH = 52;

// Walkable Bridges across rivers & ravine
export const CROC_BRIDGE: RectZone = {
  x: 735,
  y: 1995,
  w: 170,
  h: 220,
  label: "Croc River Bridge",
};

export const UPPER_ROPE_BRIDGE: RectZone = {
  x: 670,
  y: 650,
  w: 155,
  h: 210,
  label: "Upper Waterfall Bridge",
};

export const CENTER_LOG_PASSAGE: RectZone = {
  x: 1320,
  y: 975,
  w: 200,
  h: 215,
  label: "Center Hollow Log Tunnel",
};

// Ravine cliff gorge & southern cliff wall enclosing Station #13 Golden Temple Summit
export const RAVINE_GORGE: RectZone = {
  x: 2335,
  y: 70,
  w: 75,
  h: 740,
};

export const SUMMIT_SOUTH_CLIFF: RectZone = {
  x: 2335,
  y: 755,
  w: 665,
  h: 55,
};

export const RAVINE_BRIDGE: RectZone = {
  x: 2295,
  y: 455,
  w: 165,
  h: 135,
  label: "Rope Ravine Swing Bridge",
};

// Waterfall Stepping Stones across the east river rapids (#8 -> #9)
export const STEPPING_ISLANDS: SteppingIsland[] = [
  { x: 2175, y: 1542, rx: 48, ry: 34, kind: "stone" },
  { x: 2255, y: 1565, rx: 50, ry: 35, kind: "stone" },
  { x: 2335, y: 1582, rx: 48, ry: 34, kind: "stone" },
  { x: 2415, y: 1595, rx: 46, ry: 34, kind: "stone" },
];

// Mud bog with walkable wooden planks near Station #2
export const MUD_PLANK_CROSSING: MudPuddle = {
  x: 1265,
  y: 1815,
  rx: 90,
  ry: 54,
};

// Clearable overgrown vine obstacles along the adventure path
export const CLEARABLE_VINES: ClearableVine[] = [
  {
    id: "vine-m2",
    x: 925,
    y: 1835,
    r: 40,
    label: "Clear Jungle Vines",
  },
  {
    id: "vine-m5",
    x: 1090,
    y: 660,
    r: 40,
    label: "Swing & Clear Vines",
  },
];

export const LANDMARKS: LandmarkProp[] = [
  {
    id: "base-tent",
    src: "/assets/landmarks/tent.webp",
    x: 255,
    y: 1995,
    width: 205,
    height: 155,
    collisionRadius: 68,
    interactTitle: "Base Camp Tent",
    interactBody: "All packed for Blair's 12-Month Safari Expedition!",
  },
  {
    id: "treehouse",
    src: "/assets/landmarks/treehouse.webp",
    x: 340,
    y: 1215,
    width: 245,
    height: 265,
    collisionRadius: 72,
    interactTitle: "Canopy Treehouse Lookout",
    interactBody: "Climb up the wooden ladder to wave across the jungle canopy!",
  },
  {
    id: "west-ruins",
    src: "/assets/landmarks/ruins.webp",
    x: 565,
    y: 1295,
    width: 220,
    height: 175,
    collisionRadius: 68,
    interactTitle: "Mossy Temple Ruins",
    interactBody: "Ancient safari stones guarding the trail to Month 3!",
  },
  {
    id: "upper-waterfall",
    src: "/assets/landmarks/waterfall.webp",
    x: 410,
    y: 545,
    width: 260,
    height: 240,
    collisionRadius: 85,
    interactTitle: "Upper Jungle Waterfall",
    interactBody: "Cool misty spray splashes down into the turquoise pool!",
  },
  {
    id: "rope-net",
    src: "/assets/landmarks/rope-net.webp",
    x: 965,
    y: 1510,
    width: 145,
    height: 165,
    collisionRadius: 48,
    interactTitle: "Safari Rope Climbing Net",
    interactBody: "Grab the knotted ropes and scramble high like an explorer!",
  },
  {
    id: "hollow-log-center",
    src: "/assets/landmarks/hollow-log.webp",
    x: 1420,
    y: 1085,
    width: 235,
    height: 160,
    collisionRadius: 0,
    layer: "tunnel",
  },
  {
    id: "hollow-log-south",
    src: "/assets/landmarks/hollow-log.webp",
    x: 1925,
    y: 1855,
    width: 240,
    height: 165,
    collisionRadius: 0,
    layer: "tunnel",
  },
  {
    id: "lower-waterfall",
    src: "/assets/landmarks/waterfall.webp",
    x: 1855,
    y: 1390,
    width: 245,
    height: 225,
    collisionRadius: 82,
    interactTitle: "Rapids Cascade",
    interactBody: "Listen to the rushing falls feeding the Waterfall Stepping Stones!",
  },
  {
    id: "east-ruins",
    src: "/assets/landmarks/ruins.webp",
    x: 2630,
    y: 1345,
    width: 225,
    height: 180,
    collisionRadius: 68,
    interactTitle: "Eastern Stone Ruins",
    interactBody: "Weathered pillars marking the trail up toward Boulder Scramble!",
  },
  {
    id: "boulder-scramble",
    src: "/assets/landmarks/boulder-pile.webp",
    x: 2110,
    y: 920,
    width: 230,
    height: 195,
    collisionRadius: 78,
    interactTitle: "Boulder Scramble",
    interactBody: "Rocky mossy footholds overlooking the Bamboo Forest!",
  },
  {
    id: "bamboo-1",
    src: "/assets/landmarks/bamboo-grove.webp",
    x: 1480,
    y: 560,
    width: 165,
    height: 235,
    collisionRadius: 44,
  },
  {
    id: "bamboo-2",
    src: "/assets/landmarks/bamboo-grove.webp",
    x: 1640,
    y: 440,
    width: 175,
    height: 245,
    collisionRadius: 46,
  },
  {
    id: "bamboo-3",
    src: "/assets/landmarks/bamboo-grove.webp",
    x: 1890,
    y: 460,
    width: 170,
    height: 240,
    collisionRadius: 44,
  },
  {
    id: "golden-temple",
    src: "/assets/landmarks/golden-temple.webp",
    x: 2680,
    y: 350,
    width: 270,
    height: 235,
    collisionRadius: 84,
    interactTitle: "Golden Birthday Temple",
    interactBody: "The grand summit temple celebrating Blair Ajax turning ONE!",
  },
];

export const SUMMIT_COMPANIONS: ExtraAnimal[] = [
  {
    id: "rhino-summit",
    name: "Baby Rhino",
    src: "/assets/rhino.webp",
    x: 2755,
    y: 525,
    width: 100,
    height: 104,
    collisionRadius: 30,
  },
];

// Sandy expedition trails connecting Stations 1 -> 2 -> 3 -> 4 -> 5 -> 6 -> 7 -> 8 -> 9 -> 10 -> 11 -> 12 -> 13
export const TRAIL_PATHS: Point[][] = [
  // #1 Base Camp -> Croc River Bridge -> #7 Crossroads -> #2 Mud Bog -> #3 Ruins -> #4 Waterfall -> #5 Vine Swing -> #6 Hollow Log
  [
    { x: 450, y: 2135 },
    { x: 450, y: 2050 },
    { x: 640, y: 2085 },
    { x: 820, y: 2110 },
    { x: 1080, y: 2030 },
    { x: 1470, y: 1850 },
    { x: 1265, y: 1815 },
    { x: 1110, y: 1680 },
    { x: 880, y: 1580 },
    { x: 680, y: 1480 },
    { x: 610, y: 1220 },
    { x: 560, y: 940 },
    { x: 745, y: 760 },
    { x: 890, y: 550 },
    { x: 1030, y: 470 },
    { x: 1160, y: 660 },
    { x: 1170, y: 860 },
    { x: 1420, y: 1085 },
  ],
  // Center Hollow Log (#6) connecting south down to #2 / #7 and east toward #10
  [
    { x: 1170, y: 860 },
    { x: 1210, y: 1320 },
    { x: 1110, y: 1680 },
  ],
  // #7 Crossroads -> #8 Southern Hollow Log -> Waterfall Stepping Stones -> #9 East Ruins -> #10 Boulder Scramble -> #11 Bamboo -> #12 Ravine -> #13 Golden Temple
  [
    { x: 1470, y: 1850 },
    { x: 1750, y: 1840 },
    { x: 1925, y: 1855 },
    { x: 2020, y: 1960 },
    { x: 2140, y: 1720 },
    { x: 2175, y: 1542 },
    { x: 2415, y: 1595 },
    { x: 2560, y: 1580 },
    { x: 2460, y: 1320 },
    { x: 2260, y: 1160 },
    { x: 1960, y: 1080 },
    { x: 1810, y: 860 },
    { x: 1750, y: 620 },
    { x: 1980, y: 540 },
    { x: 2150, y: 540 },
    { x: 2370, y: 520 },
    { x: 2640, y: 500 },
  ],
];

export const MUD_PUDDLES: MudPuddle[] = [
  MUD_PLANK_CROSSING,
  { x: 1620, y: 1760, rx: 46, ry: 28 },
  { x: 1690, y: 970, rx: 48, ry: 28 },
];

export const TALL_GRASS_PATCHES: TallGrassPatch[] = [
  { x: 560, y: 1930, r: 54 },
  { x: 1380, y: 1650, r: 56 },
  { x: 860, y: 1120, r: 52 },
  { x: 2290, y: 1840, r: 58 },
  { x: 2410, y: 1120, r: 54 },
  { x: 1620, y: 740, r: 54 },
];

export const KEEPSAKE_SPOTS: KeepsakeSpot[] = [
  {
    id: "keepsake-rattle",
    x: 495,
    y: 2145,
    title: "Tiny Explorer Compass",
    description: "Found right outside Base Camp Tent—ready for Month 1!",
  },
  {
    id: "keepsake-bootie",
    x: 470,
    y: 1365,
    title: "First Knit Bootie",
    description: "Tucked near the ancient Temple Ruins & Treehouse!",
  },
  {
    id: "keepsake-spoon",
    x: 1845,
    y: 1985,
    title: "Avocado Baby Spoon",
    description: "Remembering messy first bites outside the Southern Hollow Log!",
  },
  {
    id: "keepsake-pin",
    x: 2045,
    y: 625,
    title: "Wild One Golden Badge",
    description: "Shining bright right beside Adventurer Blair before the Ravine!",
  },
];

export const COLLECTIBLE_TREATS: CollectibleTreat[] = [
  { id: "treat-1", label: "Golden Star", x: 640, y: 2085, kind: "star" },
  { id: "treat-2", label: "Jungle Mango", x: 1210, y: 1420, kind: "mango" },
  { id: "treat-3", label: "Safari Balloon", x: 460, y: 1520, kind: "balloon" },
  { id: "treat-4", label: "Golden Star", x: 880, y: 550, kind: "star" },
  { id: "treat-5", label: "Jungle Mango", x: 1420, y: 1085, kind: "mango" },
  { id: "treat-6", label: "Safari Balloon", x: 1680, y: 1880, kind: "balloon" },
  { id: "treat-7", label: "Golden Star", x: 2255, y: 1565, kind: "star" },
  { id: "treat-8", label: "Jungle Mango", x: 2360, y: 1240, kind: "mango" },
  { id: "treat-9", label: "Safari Balloon", x: 1840, y: 740, kind: "balloon" },
  { id: "treat-10", label: "Golden Star", x: 2560, y: 600, kind: "star" },
];

export function getTrailheadMessage(config: InvitationConfig): string {
  return `Follow the footprint expedition trail across all 12 monthly stations to unlock the Rope Ravine Bridge to ${config.childName}'s Golden Temple!`;
}

const LEAF_SRCS = [
  "/assets/leaf1.webp",
  "/assets/leaf2.webp",
  "/assets/leaf4.webp",
  "/assets/leaf5.webp",
  "/assets/leaf6.webp",
  "/assets/leaf7.webp",
  "/assets/leaf8.webp",
  "/assets/leaf9.webp",
  "/assets/leaf10.webp",
  "/assets/leaf11.webp",
  "/assets/leaf13.webp",
  "/assets/leaf14.webp",
  "/assets/leaf16.webp",
];

function buildFoliageProps(): FoliageProp[] {
  const props: FoliageProp[] = [];
  let idx = 0;

  // Perimeter rainforest frame
  for (let x = 80; x <= WORLD_WIDTH - 80; x += 185) {
    for (const y of [75, WORLD_HEIGHT - 75]) {
      props.push({
        id: `border-h-${idx}`,
        src: LEAF_SRCS[idx % LEAF_SRCS.length],
        x: x + ((idx % 3) - 1) * 18,
        y: y + ((idx % 2) === 0 ? -10 : 10),
        scale: 0.19 + (idx % 3) * 0.02,
        rotation: ((idx * 37) % 50) - 25,
        collisionRadius: 45,
        swayPhase: idx * 0.7,
      });
      idx++;
    }
  }
  for (let y = 230; y <= WORLD_HEIGHT - 230; y += 195) {
    for (const x of [75, WORLD_WIDTH - 75]) {
      props.push({
        id: `border-v-${idx}`,
        src: LEAF_SRCS[idx % LEAF_SRCS.length],
        x: x + ((idx % 2) === 0 ? -10 : 10),
        y,
        scale: 0.19 + (idx % 3) * 0.02,
        rotation: ((idx * 41) % 60) - 30,
        collisionRadius: 45,
        swayPhase: idx * 0.6,
      });
      idx++;
    }
  }

  // Interior canopy clusters clear of trails, landmarks, and stations
  const interiorSpots: Array<[number, number, number]> = [
    [220, 1620, 0.19],
    [1165, 2305, 0.15],
    [1640, 2190, 0.18],
    [2750, 2120, 0.19],
    [2740, 1980, 0.17],
    [1580, 1520, 0.16],
    [820, 1340, 0.16],
    [320, 860, 0.18],
    [1250, 320, 0.19],
    [760, 320, 0.18],
    [2780, 880, 0.18],
    [2790, 650, 0.17],
    [1410, 790, 0.16],
  ];

  interiorSpots.forEach(([x, y, scale], i) => {
    props.push({
      id: `grove-${i}`,
      src: LEAF_SRCS[(idx + i) % LEAF_SRCS.length],
      x,
      y,
      scale,
      rotation: ((i * 29) % 40) - 20,
      collisionRadius: 36,
      swayPhase: i * 0.9,
    });
  });

  return props;
}

export const FOLIAGE_PROPS: FoliageProp[] = buildFoliageProps();

export const WILDFLOWERS: WildFlower[] = [
  { x: 520, y: 1995, color: "#f3b35c", size: 8 },
  { x: 1380, y: 1920, color: "#e9808a", size: 7 },
  { x: 960, y: 1620, color: "#f6cf67", size: 8 },
  { x: 710, y: 1100, color: "#f3b35c", size: 8 },
  { x: 1120, y: 540, color: "#e9808a", size: 8 },
  { x: 1840, y: 1740, color: "#f6cf67", size: 8 },
  { x: 2490, y: 1670, color: "#f3b35c", size: 8 },
  { x: 2080, y: 1160, color: "#e9808a", size: 7 },
  { x: 2520, y: 420, color: "#f6cf67", size: 8 },
  { x: 2770, y: 440, color: "#e9808a", size: 8 },
];
