"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  EXPLORER_SPRITE_SHEETS,
  SAFARI_COMPANION_DOGS,
  SAFARI_LANDMARK_ASSETS,
  SAFARI_ROCK_ASSETS,
  SAFARI_TERRAIN_TEXTURES,
  SAFARI_TREE_ASSETS,
  SAFARI_UI_ASSETS,
} from "@/data/assets";
import { MILESTONE_STATIONS } from "@/data/milestones";

type Direction = "down" | "left" | "right" | "up";
type DogMood = "sleeping" | "woke-up" | "playing-cheerful" | "following";
type ArrivalPhase =
  | "driving"
  | "exiting"
  | "gesturing"
  | "dialogue"
  | "exploring";
type WeatherKind = "sunny" | "breezy" | "rain" | "mist" | "dusk";

interface CompanionDogState {
  id: "dog1" | "dog2";
  x: number;
  y: number;
  dir: Direction;
  mood: DogMood;
  moodTimer: number;
  animTime: number;
  moving: boolean;
  trailLagIdx: number;
  sideOffsetX: number;
  sideOffsetY: number;
}

const INTRO_DIALOGUE_LINES = [
  "Hello! My name is Blair Ajax.",
  "As I approach my first birthday, let's go on a little adventure and take a trip down memory lane.",
  "Along the way, we'll find fun activities and mini-games that come with special rewards.",
  "These rewards can be claimed right on my birthday!",
  "Let's begin!",
] as const;

const WEATHER_ORDER: WeatherKind[] = ["sunny", "breezy", "rain", "mist", "dusk"];

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  life: number;
  maxLife: number;
  color?: string;
}

interface WeatherParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vRot: number;
  alpha: number;
  kind: "rain" | "leaf" | "mote" | "mist" | "ripple";
  life: number;
  maxLife: number;
}

interface TreePlacement {
  treeIndex: number;
  x: number;
  y: number;
  height: number;
  trunkRadius: number;
  flip?: boolean;
}

interface RockPlacement {
  rockIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
  collisionRadius: number;
  flip?: boolean;
}

const WORLD_WIDTH = 5200;
const WORLD_HEIGHT = 2700;

const CAR_START_X = 240;
const CAR_PARK_X = 960;
const CAR_Y = 2040;
const DRIVE_DURATION = 2.5;
const EXIT_FRAME_DURATIONS = [0.34, 0.42, 0.42, 0.35] as const;

const RIVER_HALF_WIDTH = 84;
const RIVER_SPRING = { x: 1805, y: 920 };
const WATERFALL_RECT = { x: 1800, topY: 1460, bottomY: 1584, halfW: 86 };
const RIVER_POINTS = [
  { x: 1805, y: 920 },
  { x: 1815, y: 1030 },
  { x: 1800, y: 1140 },
  { x: 1795, y: 1310 },
  { x: 1800, y: 1460 },
  { x: 1805, y: 1585 },
  { x: 1770, y: 1810 },
  { x: 1780, y: 2034 },
  { x: 1825, y: 2290 },
  { x: 1775, y: 2540 },
  { x: 1805, y: 2760 },
] as const;

const BRIDGE_DRAW_W = 350;
const BRIDGE_DRAW_H = 175;
const BRIDGES = [
  {
    id: 1 as const,
    label: "Lower River Bridge",
    center: { x: 1780, y: 2034 },
    walkRect: { x1: 1610, x2: 1950, y1: 2008, y2: 2066 },
  },
  {
    id: 2 as const,
    label: "Upper River Bridge",
    center: { x: 1800, y: 1140 },
    walkRect: { x1: 1630, x2: 1970, y1: 1114, y2: 1172 },
  },
] as const;

const CLIFF_HEIGHT = 124;
const CLIFF_SIDE_BEVEL = 56;

interface StaircaseSpec {
  id: 1 | 2 | 3;
  x: number;
  topY: number;
  walkRect: { x1: number; x2: number; y1: number; y2: number };
}

const STAIRCASES: readonly StaircaseSpec[] = [
  {
    id: 1,
    x: 2480,
    topY: 1460,
    walkRect: { x1: 2435, x2: 2525, y1: 1445, y2: 1610 },
  },
  {
    id: 2,
    x: 3250,
    topY: 1380,
    walkRect: { x1: 3205, x2: 3295, y1: 1365, y2: 1530 },
  },
  {
    id: 3,
    x: 4080,
    topY: 1340,
    walkRect: { x1: 4035, x2: 4125, y1: 1325, y2: 1490 },
  },
];

interface LaneCoord {
  lane: number;
  x: number;
  y: number;
  elevation: "downhill" | "uphill";
}

const MEMORY_LANES: readonly LaneCoord[] = [
  { lane: 1, x: 2480, y: 2030, elevation: "downhill" },
  { lane: 2, x: 2480, y: 1140, elevation: "uphill" },
  { lane: 3, x: 1160, y: 1140, elevation: "uphill" },
  { lane: 4, x: 1540, y: 480, elevation: "uphill" },
  { lane: 5, x: 2680, y: 480, elevation: "uphill" },
  { lane: 6, x: 3220, y: 1060, elevation: "uphill" },
  { lane: 7, x: 3260, y: 1780, elevation: "downhill" },
  { lane: 8, x: 3040, y: 2350, elevation: "downhill" },
  { lane: 9, x: 3820, y: 2350, elevation: "downhill" },
  { lane: 10, x: 4580, y: 2350, elevation: "downhill" },
  { lane: 11, x: 4180, y: 1760, elevation: "downhill" },
  { lane: 12, x: 4060, y: 1000, elevation: "uphill" },
  { lane: 13, x: 4760, y: 460, elevation: "uphill" },
];

const DIRECTION_SIGN = { x: 1175, y: 1958, height: 112, radius: 16 } as const;
const DIRECTION_SIGN_2 = { x: 2625, y: 1905, height: 112, radius: 16 } as const;

const PROCEDURAL_SIGNS: ReadonlyArray<{
  x: number;
  y: number;
  label: string;
  dir: Direction;
  radius: number;
}> = [
  { x: 2335, y: 1070, label: "LANE 3", dir: "left", radius: 16 },
  { x: 3365, y: 1290, label: "LANE 7", dir: "down", radius: 16 },
  { x: 4200, y: 1585, label: "LANE 12", dir: "up", radius: 16 },
];

interface InfoBoardSpec {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
}

const INFO_BOARDS: readonly InfoBoardSpec[] = MEMORY_LANES.map((m) => ({
  id: m.lane,
  x: m.x,
  y: m.y - 72,
  width: 150,
  height: 150,
  radius: 34,
}));

const LANE_MODAL_META: ReadonlyArray<{
  roman: string;
  dateHeadline: string;
  badgeText: string;
  keepsakeLabel: string;
}> = [
  { roman: "I", dateHeadline: "Born January 15, 2026", badgeText: "Day 1 · Jan 15, 2026", keepsakeLabel: "Day 1 Keepsake Photo" },
  { roman: "II", dateHeadline: "1st Month · February 15, 2026", badgeText: "1st Month · Feb 15, 2026", keepsakeLabel: "1st Month Keepsake Photo" },
  { roman: "III", dateHeadline: "2nd Month · March 15, 2026", badgeText: "2nd Month · Mar 15, 2026", keepsakeLabel: "2nd Month Keepsake Photo" },
  { roman: "IV", dateHeadline: "3rd Month · April 15, 2026", badgeText: "3rd Month · Apr 15, 2026", keepsakeLabel: "3rd Month Keepsake Photo" },
  { roman: "V", dateHeadline: "4th Month · May 15, 2026", badgeText: "4th Month · May 15, 2026", keepsakeLabel: "4th Month Keepsake Photo" },
  { roman: "VI", dateHeadline: "5th Month · June 15, 2026", badgeText: "5th Month · Jun 15, 2026", keepsakeLabel: "5th Month Keepsake Photo" },
  { roman: "VII", dateHeadline: "6th Month · July 15, 2026", badgeText: "6th Month · Jul 15, 2026", keepsakeLabel: "6th Month Keepsake Photo" },
  { roman: "VIII", dateHeadline: "7th Month · August 15, 2026", badgeText: "7th Month · Aug 15, 2026", keepsakeLabel: "7th Month Keepsake Photo" },
  { roman: "IX", dateHeadline: "8th Month · September 15, 2026", badgeText: "8th Month · Sep 15, 2026", keepsakeLabel: "8th Month Keepsake Photo" },
  { roman: "X", dateHeadline: "9th Month · October 15, 2026", badgeText: "9th Month · Oct 15, 2026", keepsakeLabel: "9th Month Keepsake Photo" },
  { roman: "XI", dateHeadline: "10th Month · November 15, 2026", badgeText: "10th Month · Nov 15, 2026", keepsakeLabel: "10th Month Keepsake Photo" },
  { roman: "XII", dateHeadline: "11th Month · December 15, 2026", badgeText: "11th Month · Dec 15, 2026", keepsakeLabel: "11th Month Keepsake Photo" },
  { roman: "XIII", dateHeadline: "1st Birthday · January 15, 2027", badgeText: "1st Birthday · Jan 15, 2027", keepsakeLabel: "1st Birthday Keepsake Photo" },
];

// Plateau #1 (uphill lanes 2, 3, 4, 5, 6)
function p1WestX(y: number): number {
  return 680 + Math.sin(y * 0.007) * 16;
}

function p1EastX(y: number): number {
  return 3490 + Math.sin(y * 0.008) * 16;
}

function p1SouthLipY(x: number): number {
  const slopeT = Math.min(1, Math.max(0, (x - 2700) / 260));
  const smoothSlope = slopeT * slopeT * (3 - 2 * slopeT);
  const base = 1460 - 80 * smoothSlope; // 1460 on left -> 1380 on right

  const nearWaterfall = Math.min(1, Math.max(0, (Math.abs(x - WATERFALL_RECT.x) - 70) / 80));
  const nearStair1 = Math.min(1, Math.max(0, (Math.abs(x - STAIRCASES[0].x) - 75) / 80));
  const nearStair2 = Math.min(1, Math.max(0, (Math.abs(x - STAIRCASES[1].x) - 75) / 80));
  const flatBlend = nearWaterfall * nearStair1 * nearStair2;
  const wave = Math.sin(x * 0.011) * 11 + Math.cos(x * 0.023) * 4;
  return base + wave * flatBlend;
}

// Plateau #2 (uphill lanes 12, 13)
function p2WestX(y: number): number {
  return 3810 + Math.sin(y * 0.0085) * 16;
}

function p2SouthLipY(x: number): number {
  const nearStair3 = Math.min(1, Math.max(0, (Math.abs(x - STAIRCASES[2].x) - 75) / 80));
  const wave = Math.sin(x * 0.011) * 11 + Math.cos(x * 0.023) * 4;
  return 1340 + wave * nearStair3;
}

function isOnAnyStaircase(nx: number, ny: number): boolean {
  for (const s of STAIRCASES) {
    if (
      nx >= s.walkRect.x1 &&
      nx <= s.walkRect.x2 &&
      ny >= s.walkRect.y1 &&
      ny <= s.walkRect.y2
    ) {
      return true;
    }
  }
  return false;
}

function isOnAnyBridge(nx: number, ny: number): boolean {
  for (const b of BRIDGES) {
    if (
      nx >= b.walkRect.x1 &&
      nx <= b.walkRect.x2 &&
      ny >= b.walkRect.y1 &&
      ny <= b.walkRect.y2
    ) {
      return true;
    }
  }
  return false;
}

interface PathPuddleSpec {
  x: number;
  y: number;
  rx: number;
  ry: number;
  rot: number;
  plateau?: boolean;
}

interface PathGrassPatch {
  x: number;
  y: number;
  rx: number;
  ry: number;
  rot: number;
  plateau?: boolean;
}

const PATH_PUDDLES: readonly PathPuddleSpec[] = [
  // Rainwater puddles on Plateau #1 (Lane 4 -> Lane 5)
  { x: 2055, y: 476, rx: 58, ry: 30, rot: -0.1, plateau: true },
  { x: 2175, y: 486, rx: 42, ry: 24, rot: 0.18, plateau: true },
  // Shallow sky puddles on Lane 5 -> Lane 6 bend
  { x: 2875, y: 752, rx: 56, ry: 32, rot: 0.28, plateau: true },
  { x: 2975, y: 782, rx: 40, ry: 24, rot: -0.15, plateau: true },
  // Downhill rain puddles between Lane 8 -> Lane 9
  { x: 3395, y: 2352, rx: 64, ry: 32, rot: 0.08 },
  { x: 3515, y: 2344, rx: 46, ry: 26, rot: -0.18 },
  // High-altitude puddles on Plateau #2 (Lane 12 -> Lane 13)
  { x: 4438, y: 765, rx: 48, ry: 36, rot: -0.22, plateau: true },
  { x: 4462, y: 655, rx: 40, ry: 28, rot: 0.14, plateau: true },
];

// Wild grass growing up through the worn dirt pathway soil
const PATH_GRASS_PATCHES: readonly PathGrassPatch[] = [
  // Start -> Bridge #1 -> Lane 1 -> Stair #1
  { x: 1215, y: 2038, rx: 32, ry: 18, rot: 0.2 },
  { x: 1475, y: 2016, rx: 28, ry: 16, rot: -0.25 },
  { x: 2045, y: 2042, rx: 34, ry: 18, rot: 0.12 },
  { x: 2295, y: 2012, rx: 28, ry: 15, rot: -0.18 },
  { x: 2515, y: 1855, rx: 22, ry: 28, rot: 0.3 },
  { x: 2470, y: 1675, rx: 20, ry: 26, rot: -0.2 },

  // Plateau #1 (Lanes 2 -> 3 -> 4 -> 5 -> 6 -> Stair #2)
  { x: 2492, y: 1320, rx: 22, ry: 28, rot: 0.15, plateau: true },
  { x: 2275, y: 1126, rx: 30, ry: 16, rot: -0.1, plateau: true },
  { x: 2095, y: 1154, rx: 26, ry: 15, rot: 0.22, plateau: true },
  { x: 1510, y: 1148, rx: 32, ry: 17, rot: -0.16, plateau: true },
  { x: 1230, y: 940, rx: 26, ry: 24, rot: 0.4, plateau: true },
  { x: 1390, y: 810, rx: 30, ry: 18, rot: -0.35, plateau: true },
  { x: 1532, y: 645, rx: 22, ry: 26, rot: 0.15, plateau: true },
  { x: 1825, y: 470, rx: 30, ry: 16, rot: 0.08, plateau: true },
  { x: 2475, y: 492, rx: 34, ry: 17, rot: -0.14, plateau: true },
  { x: 2740, y: 695, rx: 24, ry: 28, rot: 0.25, plateau: true },
  { x: 3060, y: 845, rx: 28, ry: 20, rot: -0.3, plateau: true },
  { x: 3260, y: 1235, rx: 20, ry: 26, rot: 0.18, plateau: true },

  // Downhill (Stair #2 -> 7 -> 8 -> 9 -> 10 -> 11 -> Stair #3)
  { x: 3325, y: 1630, rx: 24, ry: 26, rot: -0.22 },
  { x: 3220, y: 1965, rx: 22, ry: 28, rot: 0.15 },
  { x: 3055, y: 2175, rx: 24, ry: 26, rot: -0.18 },
  { x: 3275, y: 2358, rx: 32, ry: 17, rot: 0.1 },
  { x: 3635, y: 2336, rx: 30, ry: 16, rot: -0.12 },
  { x: 4075, y: 2362, rx: 34, ry: 18, rot: 0.14 },
  { x: 4380, y: 2338, rx: 28, ry: 15, rot: -0.2 },
  { x: 4515, y: 2130, rx: 26, ry: 26, rot: 0.35 },
  { x: 4255, y: 1975, rx: 26, ry: 24, rot: -0.28 },
  { x: 4185, y: 1595, rx: 22, ry: 26, rot: 0.2 },

  // Plateau #2 (Stair #3 -> 12 -> 13)
  { x: 4070, y: 1185, rx: 22, ry: 28, rot: -0.14, plateau: true },
  { x: 4330, y: 988, rx: 30, ry: 17, rot: 0.1, plateau: true },
  { x: 4445, y: 840, rx: 22, ry: 26, rot: -0.2, plateau: true },
  { x: 4510, y: 472, rx: 32, ry: 17, rot: 0.16, plateau: true },
];

function isInPuddle(nx: number, ny: number): boolean {
  for (const p of PATH_PUDDLES) {
    const cos = Math.cos(-p.rot);
    const sin = Math.sin(-p.rot);
    const dx = nx - p.x;
    const dy = ny - p.y;
    const lx = (dx * cos - dy * sin) / p.rx;
    const ly = (dx * sin + dy * cos) / p.ry;
    if (lx * lx + ly * ly <= 1) return true;
  }
  return false;
}

const RIVER_ROCKS: Array<{
  rockIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
  flip?: boolean;
}> = [
  { rockIndex: 6, x: 1765, y: 1005, width: 54, height: 46 },
  { rockIndex: 1, x: 1848, y: 1035, width: 64, height: 44, flip: true },
  { rockIndex: 5, x: 1756, y: 1285, width: 60, height: 42 },
  { rockIndex: 0, x: 1842, y: 1355, width: 56, height: 46 },
  { rockIndex: 6, x: 1738, y: 1695, width: 62, height: 52, flip: true },
  { rockIndex: 1, x: 1828, y: 1785, width: 70, height: 48, flip: true },
  { rockIndex: 5, x: 1745, y: 2195, width: 62, height: 42 },
  { rockIndex: 7, x: 1845, y: 2420, width: 58, height: 64, flip: true },
  { rockIndex: 0, x: 1742, y: 2595, width: 60, height: 48 },
];

const RIVER_ALLIGATORS = [
  { baseX: 1802, baseY: 1320, ampX: 30, ampY: 22, speed: 0.34, phase: 0.8, scale: 0.52 },
  { baseX: 1785, baseY: 1760, ampX: 32, ampY: 22, speed: 0.36, phase: 0.4, scale: 0.56 },
  { baseX: 1798, baseY: 2315, ampX: 36, ampY: 26, speed: 0.3, phase: 2.3, scale: 0.6 },
] as const;

const RIVER_FISH = [
  { baseY: 1020, ampX: 32, ampY: 28, speed: 1.05, phase: 0.2, size: 11, color: "#f6c453" },
  { baseY: 1270, ampX: 34, ampY: 32, speed: 0.98, phase: 1.6, size: 12, color: "#e8f6f7" },
  { baseY: 1680, ampX: 36, ampY: 34, speed: 1.1, phase: 2.4, size: 12, color: "#f39c4b" },
  { baseY: 1860, ampX: 32, ampY: 32, speed: 1.15, phase: 0.9, size: 11, color: "#f6c453" },
  { baseY: 2120, ampX: 38, ampY: 40, speed: 0.96, phase: 3.1, size: 12, color: "#f6c453" },
  { baseY: 2240, ampX: 30, ampY: 32, speed: 1.12, phase: 4.2, size: 10, color: "#d5f0f2" },
  { baseY: 2475, ampX: 34, ampY: 40, speed: 0.95, phase: 2.8, size: 13, color: "#f39c4b" },
] as const;

const CAR_TILE_SIZE = 384;
const CAR_DRAW_SIZE = 196;
const CAR_FOOT_ANCHOR_Y = 328 / 384;

const PLAYER_TILE_SIZE = 256;
// Matched 1:1 to the standing toddler height in explorer-safari-car.png (239/384 * 196 ≈ 122px)
const PLAYER_DRAW_SIZE = 140;
const PLAYER_FOOT_ANCHOR_Y = 244 / 256;
const PLAYER_EXIT_OFFSET_X = -50;
const PLAYER_EXIT_OFFSET_Y = 10;
const PLAYER_SPEED = 225;

const WALK_ROW_BY_DIR: Record<Direction, number> = {
  down: 0,
  left: 1,
  right: 2,
  up: 3,
};

const DOG_TILE_SIZE = 256;
const DOG_WALK_DRAW_SIZE = 92;
const DOG_WALK_FOOT_ANCHOR_Y = 240 / 256;
const LANE_1_WAKE_RADIUS = 275;

function createInitialDogs(): [CompanionDogState, CompanionDogState] {
  return [
    {
      id: "dog1",
      x: 2380,
      y: 2078,
      dir: "down",
      mood: "sleeping",
      moodTimer: 0,
      animTime: 0,
      moving: false,
      trailLagIdx: 4,
      sideOffsetX: -26,
      sideOffsetY: 12,
    },
    {
      id: "dog2",
      x: 2562,
      y: 2088,
      dir: "down",
      mood: "sleeping",
      moodTimer: 0,
      animTime: 0.85,
      moving: false,
      trailLagIdx: 7,
      sideOffsetX: 28,
      sideOffsetY: 16,
    },
  ];
}

const TREE_PLACEMENTS: TreePlacement[] = [
  // West arrival grove & Starting Point clearing (north & south of road)
  { treeIndex: 0, x: 185, y: 1815, height: 270, trunkRadius: 24 },
  { treeIndex: 5, x: 430, y: 1830, height: 225, trunkRadius: 20, flip: true },
  { treeIndex: 3, x: 650, y: 1765, height: 265, trunkRadius: 24 },
  { treeIndex: 1, x: 920, y: 1775, height: 295, trunkRadius: 28 },
  { treeIndex: 4, x: 1195, y: 1790, height: 275, trunkRadius: 20 },
  { treeIndex: 2, x: 315, y: 2290, height: 285, trunkRadius: 26 },
  { treeIndex: 5, x: 585, y: 2285, height: 220, trunkRadius: 20 },
  { treeIndex: 0, x: 830, y: 2300, height: 265, trunkRadius: 24, flip: true },
  { treeIndex: 3, x: 1140, y: 2295, height: 275, trunkRadius: 26 },
  { treeIndex: 0, x: 190, y: 2510, height: 265, trunkRadius: 24 },
  { treeIndex: 4, x: 690, y: 2535, height: 270, trunkRadius: 20 },
  { treeIndex: 2, x: 1020, y: 2545, height: 280, trunkRadius: 25 },
  { treeIndex: 1, x: 435, y: 1580, height: 285, trunkRadius: 26 },

  // West lower savanna & Bridge #1 approach
  { treeIndex: 2, x: 1535, y: 1820, height: 285, trunkRadius: 25 },
  { treeIndex: 5, x: 1410, y: 1885, height: 230, trunkRadius: 20, flip: true },
  { treeIndex: 1, x: 1545, y: 2275, height: 290, trunkRadius: 28 },
  { treeIndex: 5, x: 1365, y: 2470, height: 235, trunkRadius: 22 },

  // East lower riverbank & Lane 1 grove
  { treeIndex: 3, x: 2045, y: 1815, height: 275, trunkRadius: 25, flip: true },
  { treeIndex: 0, x: 2050, y: 2285, height: 275, trunkRadius: 24 },
  { treeIndex: 4, x: 2225, y: 1755, height: 265, trunkRadius: 20 },
  { treeIndex: 2, x: 2320, y: 2350, height: 280, trunkRadius: 25 },
  { treeIndex: 0, x: 2715, y: 2245, height: 275, trunkRadius: 24, flip: true },
  { treeIndex: 3, x: 2820, y: 1850, height: 275, trunkRadius: 25 },
  { treeIndex: 1, x: 2715, y: 1650, height: 280, trunkRadius: 26 },

  // Far-west lower border beside Plateau #1
  { treeIndex: 2, x: 260, y: 1180, height: 275, trunkRadius: 25, flip: true },
  { treeIndex: 4, x: 435, y: 740, height: 270, trunkRadius: 21 },
  { treeIndex: 0, x: 290, y: 340, height: 275, trunkRadius: 24 },

  // Plateau #1 — Uphill Lanes 2, 3, 4, 5, 6
  { treeIndex: 1, x: 890, y: 1340, height: 285, trunkRadius: 26 },
  { treeIndex: 3, x: 860, y: 940, height: 275, trunkRadius: 25, flip: true },
  { treeIndex: 5, x: 1525, y: 1335, height: 230, trunkRadius: 21 },
  { treeIndex: 2, x: 1530, y: 965, height: 270, trunkRadius: 24 },
  { treeIndex: 0, x: 2105, y: 1350, height: 275, trunkRadius: 24, flip: true },
  { treeIndex: 4, x: 2115, y: 940, height: 265, trunkRadius: 21 },
  { treeIndex: 1, x: 2820, y: 1300, height: 290, trunkRadius: 27 },
  { treeIndex: 3, x: 1180, y: 520, height: 275, trunkRadius: 25 },
  { treeIndex: 0, x: 1480, y: 210, height: 275, trunkRadius: 24, flip: true },
  { treeIndex: 2, x: 2100, y: 240, height: 285, trunkRadius: 26 },
  { treeIndex: 5, x: 2120, y: 720, height: 235, trunkRadius: 22 },
  { treeIndex: 1, x: 2760, y: 215, height: 290, trunkRadius: 27 },
  { treeIndex: 4, x: 3090, y: 420, height: 270, trunkRadius: 21, flip: true },
  { treeIndex: 3, x: 3360, y: 740, height: 275, trunkRadius: 25 },
  { treeIndex: 5, x: 2945, y: 1090, height: 230, trunkRadius: 21 },

  // Downhill Savanna — Lanes 7, 8, 9, 10, 11
  { treeIndex: 0, x: 2970, y: 1680, height: 270, trunkRadius: 24 },
  { treeIndex: 2, x: 3570, y: 1880, height: 285, trunkRadius: 26, flip: true },
  { treeIndex: 4, x: 2690, y: 2490, height: 270, trunkRadius: 21 },
  { treeIndex: 1, x: 3420, y: 2145, height: 290, trunkRadius: 27 },
  { treeIndex: 3, x: 3440, y: 2560, height: 275, trunkRadius: 25, flip: true },
  { treeIndex: 5, x: 3820, y: 2085, height: 230, trunkRadius: 21 },
  { treeIndex: 0, x: 3960, y: 2565, height: 270, trunkRadius: 24 },
  { treeIndex: 2, x: 4540, y: 2565, height: 280, trunkRadius: 25, flip: true },
  { treeIndex: 1, x: 4920, y: 2320, height: 290, trunkRadius: 27 },
  { treeIndex: 4, x: 4860, y: 1940, height: 270, trunkRadius: 21 },
  { treeIndex: 3, x: 4580, y: 1640, height: 275, trunkRadius: 25 },
  { treeIndex: 5, x: 3825, y: 1720, height: 230, trunkRadius: 21, flip: true },

  // Canyon & Plateau #2 — Uphill Lanes 12, 13
  { treeIndex: 2, x: 3655, y: 1090, height: 275, trunkRadius: 25 },
  { treeIndex: 0, x: 3630, y: 560, height: 270, trunkRadius: 24, flip: true },
  { treeIndex: 1, x: 3920, y: 740, height: 285, trunkRadius: 26 },
  { treeIndex: 4, x: 4040, y: 310, height: 270, trunkRadius: 21 },
  { treeIndex: 3, x: 4680, y: 1180, height: 280, trunkRadius: 26, flip: true },
  { treeIndex: 5, x: 4940, y: 880, height: 235, trunkRadius: 22 },
  { treeIndex: 0, x: 4720, y: 195, height: 270, trunkRadius: 24 },
  { treeIndex: 2, x: 5060, y: 460, height: 285, trunkRadius: 26, flip: true },
];

const ROCK_PLACEMENTS: RockPlacement[] = [
  // Starting clearing & Bridge #1 boulders
  { rockIndex: 1, x: 740, y: 1845, width: 104, height: 74, collisionRadius: 34 },
  { rockIndex: 5, x: 810, y: 1868, width: 66, height: 44, collisionRadius: 20, flip: true },
  { rockIndex: 4, x: 1255, y: 2155, width: 92, height: 76, collisionRadius: 30 },
  { rockIndex: 0, x: 1320, y: 2178, width: 58, height: 48, collisionRadius: 18 },
  { rockIndex: 6, x: 480, y: 2195, width: 78, height: 70, collisionRadius: 26 },
  { rockIndex: 3, x: 1595, y: 1925, width: 96, height: 70, collisionRadius: 30 },
  { rockIndex: 6, x: 1615, y: 2155, width: 72, height: 64, collisionRadius: 22, flip: true },
  { rockIndex: 1, x: 1975, y: 1920, width: 98, height: 70, collisionRadius: 32, flip: true },
  { rockIndex: 0, x: 1965, y: 2165, width: 68, height: 56, collisionRadius: 22 },

  // Lane 1 & Stair #1 base boulders
  { rockIndex: 4, x: 2260, y: 2190, width: 88, height: 72, collisionRadius: 28 },
  { rockIndex: 2, x: 2690, y: 1960, width: 82, height: 82, collisionRadius: 26, flip: true },
  { rockIndex: 1, x: 2335, y: 1625, width: 90, height: 64, collisionRadius: 28 },
  { rockIndex: 3, x: 2625, y: 1628, width: 94, height: 68, collisionRadius: 30, flip: true },

  // Plateau #1 — Uphill Lanes 2..6 & Bridge #2 boulders
  { rockIndex: 2, x: 2365, y: 1435, width: 72, height: 72, collisionRadius: 24 },
  { rockIndex: 6, x: 2595, y: 1432, width: 70, height: 62, collisionRadius: 22, flip: true },
  { rockIndex: 3, x: 1615, y: 1030, width: 92, height: 66, collisionRadius: 28 },
  { rockIndex: 0, x: 1980, y: 1035, width: 66, height: 54, collisionRadius: 22 },
  { rockIndex: 7, x: 930, y: 1235, width: 74, height: 82, collisionRadius: 24 },
  { rockIndex: 1, x: 1365, y: 635, width: 100, height: 72, collisionRadius: 32, flip: true },
  { rockIndex: 5, x: 1840, y: 345, width: 70, height: 46, collisionRadius: 22 },
  { rockIndex: 4, x: 2360, y: 620, width: 86, height: 70, collisionRadius: 28 },
  { rockIndex: 2, x: 2945, y: 630, width: 80, height: 80, collisionRadius: 26 },
  { rockIndex: 6, x: 3395, y: 1120, width: 76, height: 68, collisionRadius: 24, flip: true },

  // Stair #2 & Downhill Lanes 7..11 boulders
  { rockIndex: 1, x: 3115, y: 1355, width: 74, height: 56, collisionRadius: 24 },
  { rockIndex: 5, x: 3375, y: 1355, width: 66, height: 44, collisionRadius: 20, flip: true },
  { rockIndex: 3, x: 3095, y: 1545, width: 92, height: 68, collisionRadius: 30 },
  { rockIndex: 0, x: 3405, y: 1550, width: 66, height: 54, collisionRadius: 22 },
  { rockIndex: 4, x: 2820, y: 2265, width: 88, height: 72, collisionRadius: 28 },
  { rockIndex: 7, x: 3630, y: 2440, width: 74, height: 82, collisionRadius: 24 },
  { rockIndex: 1, x: 4220, y: 2475, width: 104, height: 74, collisionRadius: 34, flip: true },
  { rockIndex: 2, x: 4780, y: 2180, width: 82, height: 82, collisionRadius: 26 },
  { rockIndex: 6, x: 3960, y: 1875, width: 76, height: 68, collisionRadius: 24 },

  // Stair #3 & Plateau #2 — Uphill Lanes 12, 13 boulders
  { rockIndex: 3, x: 3935, y: 1505, width: 92, height: 68, collisionRadius: 30 },
  { rockIndex: 5, x: 4235, y: 1505, width: 66, height: 44, collisionRadius: 20, flip: true },
  { rockIndex: 2, x: 3960, y: 1315, width: 72, height: 72, collisionRadius: 24 },
  { rockIndex: 0, x: 4200, y: 1315, width: 64, height: 52, collisionRadius: 20 },
  { rockIndex: 7, x: 3875, y: 980, width: 74, height: 82, collisionRadius: 24 },
  { rockIndex: 4, x: 4320, y: 745, width: 88, height: 72, collisionRadius: 28 },
  { rockIndex: 1, x: 4620, y: 295, width: 100, height: 72, collisionRadius: 32, flip: true },
  { rockIndex: 6, x: 4960, y: 615, width: 78, height: 70, collisionRadius: 26 },

  // Random stones partially blocking the dirt pathways (walk around them!)
  { rockIndex: 4, x: 1370, y: 2015, width: 74, height: 60, collisionRadius: 24 },
  { rockIndex: 0, x: 1520, y: 2055, width: 58, height: 46, collisionRadius: 19, flip: true },
  { rockIndex: 1, x: 2135, y: 2018, width: 84, height: 60, collisionRadius: 27 },
  { rockIndex: 5, x: 2210, y: 2046, width: 56, height: 38, collisionRadius: 18, flip: true },
  { rockIndex: 3, x: 2528, y: 1765, width: 76, height: 56, collisionRadius: 24 },
  { rockIndex: 6, x: 2165, y: 1152, width: 72, height: 62, collisionRadius: 23, flip: true },
  { rockIndex: 2, x: 1470, y: 1122, width: 70, height: 70, collisionRadius: 23 },
  { rockIndex: 1, x: 1300, y: 865, width: 80, height: 58, collisionRadius: 26 },
  { rockIndex: 5, x: 1455, y: 750, width: 58, height: 40, collisionRadius: 19, flip: true },
  { rockIndex: 4, x: 1915, y: 494, width: 76, height: 62, collisionRadius: 25 },
  { rockIndex: 7, x: 2350, y: 460, width: 64, height: 70, collisionRadius: 21, flip: true },
  { rockIndex: 3, x: 2768, y: 755, width: 82, height: 60, collisionRadius: 26 },
  { rockIndex: 0, x: 3238, y: 1255, width: 60, height: 48, collisionRadius: 19 },
  { rockIndex: 1, x: 3165, y: 2055, width: 84, height: 60, collisionRadius: 27, flip: true },
  { rockIndex: 5, x: 3105, y: 2180, width: 58, height: 40, collisionRadius: 19 },
  { rockIndex: 6, x: 3630, y: 2368, width: 70, height: 62, collisionRadius: 23 },
  { rockIndex: 2, x: 4165, y: 2334, width: 74, height: 74, collisionRadius: 24, flip: true },
  { rockIndex: 0, x: 4235, y: 2362, width: 54, height: 44, collisionRadius: 18 },
  { rockIndex: 4, x: 4425, y: 2075, width: 78, height: 64, collisionRadius: 25 },
  { rockIndex: 5, x: 4320, y: 1988, width: 56, height: 38, collisionRadius: 18, flip: true },
  { rockIndex: 3, x: 4168, y: 1590, width: 74, height: 54, collisionRadius: 23 },
  { rockIndex: 1, x: 4420, y: 925, width: 82, height: 58, collisionRadius: 26, flip: true },
  { rockIndex: 6, x: 4545, y: 485, width: 68, height: 60, collisionRadius: 22 },
];

function pointToPolylineDistSq(
  px: number,
  py: number,
  pts: ReadonlyArray<{ x: number; y: number }>
): number {
  let minDistSq = Infinity;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const vx = b.x - a.x;
    const vy = b.y - a.y;
    const lenSq = vx * vx + vy * vy;
    let t = 0;
    if (lenSq > 0) {
      t = Math.max(0, Math.min(1, ((px - a.x) * vx + (py - a.y) * vy) / lenSq));
    }
    const cx = a.x + t * vx;
    const cy = a.y + t * vy;
    const dSq = (px - cx) * (px - cx) + (py - cy) * (py - cy);
    if (dSq < minDistSq) minDistSq = dSq;
  }
  return minDistSq;
}

function loadImg(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function makeScaledPattern(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  tileDrawSize: number
): CanvasPattern | null {
  const tileCanvas = document.createElement("canvas");
  tileCanvas.width = tileDrawSize;
  tileCanvas.height = tileDrawSize;
  const tctx = tileCanvas.getContext("2d");
  if (!tctx) return null;
  tctx.drawImage(img, 0, 0, tileDrawSize, tileDrawSize);
  return ctx.createPattern(tileCanvas, "repeat");
}

function buildPlainTerrain(
  grassImg: HTMLImageElement | null,
  dirtImg: HTMLImageElement | null,
  waterImg: HTMLImageElement | null,
  cliffImg: HTMLImageElement | null,
  puddleImg: HTMLImageElement | null
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = WORLD_WIDTH;
  canvas.height = WORLD_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  let seed = 42;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // 1. Base sunlit savanna grass texture
  if (grassImg) {
    const grassPattern = makeScaledPattern(ctx, grassImg, 320);
    if (grassPattern) {
      ctx.fillStyle = grassPattern;
      ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    }
  } else {
    ctx.fillStyle = "#6c8738";
    ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  }

  // Organic sunbeams & subtle canopy shade variation so grass feels alive
  const sunPatch = ctx.createRadialGradient(
    CAR_PARK_X,
    CAR_Y - 40,
    90,
    CAR_PARK_X,
    CAR_Y,
    780
  );
  sunPatch.addColorStop(0, "rgba(255, 244, 196, 0.16)");
  sunPatch.addColorStop(0.5, "rgba(255, 244, 196, 0.04)");
  sunPatch.addColorStop(1, "rgba(22, 34, 14, 0.24)");
  ctx.fillStyle = sunPatch;
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

  for (let i = 0; i < 28; i++) {
    const sx = nextRand() * WORLD_WIDTH;
    const sy = nextRand() * WORLD_HEIGHT;
    const sr = 160 + nextRand() * 240;
    const isLight = nextRand() > 0.45;
    const patch = ctx.createRadialGradient(sx, sy, sr * 0.15, sx, sy, sr);
    patch.addColorStop(
      0,
      isLight ? "rgba(244, 232, 168, 0.11)" : "rgba(24, 38, 16, 0.14)"
    );
    patch.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = patch;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sunlit highlights around downhill clearings (Lanes 1, 7..11)
  for (const lane of MEMORY_LANES) {
    if (lane.elevation !== "downhill") continue;
    const mlSun = ctx.createRadialGradient(
      lane.x,
      lane.y - 30,
      70,
      lane.x,
      lane.y,
      460
    );
    mlSun.addColorStop(0, "rgba(255, 244, 196, 0.18)");
    mlSun.addColorStop(1, "rgba(255, 244, 196, 0)");
    ctx.fillStyle = mlSun;
    ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  }

  // Reusable layer canvas for feathered masked dirt roads & river water
  const layerCanvas = document.createElement("canvas");
  layerCanvas.width = WORLD_WIDTH;
  layerCanvas.height = WORLD_HEIGHT;
  const lctx = layerCanvas.getContext("2d");
  const grassPattern = grassImg ? makeScaledPattern(ctx, grassImg, 320) : null;
  const grassLayerPattern = grassImg && lctx ? makeScaledPattern(lctx, grassImg, 320) : null;
  const dirtPattern = dirtImg && lctx ? makeScaledPattern(lctx, dirtImg, 280) : null;
  const cliffPattern = cliffImg ? makeScaledPattern(ctx, cliffImg, 256) : null;
  const waterPattern = waterImg && lctx ? makeScaledPattern(lctx, waterImg, 256) : null;
  const puddlePattern = puddleImg ? makeScaledPattern(ctx, puddleImg, 210) : null;

  const paintFeatheredPattern = (
    targetCtx: CanvasRenderingContext2D,
    pattern: CanvasPattern | null,
    drawMask: (expand: number) => void,
    edgeAlpha = 0.28
  ) => {
    if (!lctx || !pattern) return;
    // Fast stepped alpha skirt without expensive full-world CPU blur()
    lctx.clearRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    lctx.save();
    lctx.globalAlpha = 0.55;
    drawMask(10);
    lctx.restore();
    targetCtx.save();
    targetCtx.globalAlpha = edgeAlpha * 0.85;
    targetCtx.drawImage(layerCanvas, 0, 0);
    targetCtx.restore();

    lctx.clearRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    lctx.save();
    lctx.globalAlpha = 0.45;
    drawMask(5);
    lctx.globalAlpha = 1;
    drawMask(0);
    lctx.restore();
    lctx.globalCompositeOperation = "source-in";
    lctx.fillStyle = pattern;
    lctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    lctx.globalCompositeOperation = "source-over";
    targetCtx.drawImage(layerCanvas, 0, 0);
  };

  const paintFeatheredDirt = (
    targetCtx: CanvasRenderingContext2D,
    drawMask: (expand: number) => void
  ) => paintFeatheredPattern(targetCtx, dirtPattern, drawMask, 0.28);

  const drawPathGrassPatches = (plateauOnly: boolean, xMin?: number, xMax?: number) => {
    if (!grassLayerPattern || !lctx) return;
    const subset = PATH_GRASS_PATCHES.filter(
      (g) =>
        Boolean(g.plateau) === plateauOnly &&
        (xMin === undefined || g.x >= xMin) &&
        (xMax === undefined || g.x <= xMax)
    );
    if (subset.length === 0) return;

    paintFeatheredPattern(
      ctx,
      grassLayerPattern,
      (expand) => {
        lctx.fillStyle = "#000";
        for (const g of subset) {
          lctx.save();
          lctx.translate(g.x, g.y);
          lctx.rotate(g.rot);
          lctx.beginPath();
          lctx.ellipse(0, 0, g.rx + expand * 0.6, g.ry + expand * 0.5, 0, 0, Math.PI * 2);
          lctx.ellipse(
            -g.rx * 0.48,
            g.ry * 0.22,
            g.rx * 0.52 + expand * 0.4,
            g.ry * 0.58 + expand * 0.4,
            0.3,
            0,
            Math.PI * 2
          );
          lctx.ellipse(
            g.rx * 0.44,
            -g.ry * 0.2,
            g.rx * 0.48 + expand * 0.4,
            g.ry * 0.54 + expand * 0.4,
            -0.25,
            0,
            Math.PI * 2
          );
          lctx.fill();
          lctx.restore();
        }
      },
      0.16
    );
  };

  const traceOrganicPuddle = (
    targetCtx: CanvasRenderingContext2D,
    rx: number,
    ry: number,
    seedVal: number
  ) => {
    const pts: Array<{ x: number; y: number }> = [];
    const lobes = 10;
    for (let i = 0; i < lobes; i++) {
      const a = (i / lobes) * Math.PI * 2;
      const wobble = 0.84 + 0.24 * Math.sin(a * 3 + seedVal) + 0.12 * Math.cos(a * 2 - seedVal * 0.7);
      pts.push({
        x: Math.cos(a) * rx * wobble,
        y: Math.sin(a) * ry * wobble,
      });
    }
    targetCtx.beginPath();
    const last = pts[pts.length - 1];
    const first = pts[0];
    targetCtx.moveTo((last.x + first.x) / 2, (last.y + first.y) / 2);
    for (let i = 0; i < pts.length; i++) {
      const curr = pts[i];
      const next = pts[(i + 1) % pts.length];
      targetCtx.quadraticCurveTo(curr.x, curr.y, (curr.x + next.x) / 2, (curr.y + next.y) / 2);
    }
    targetCtx.closePath();
  };

  const drawPathPuddle = (p: PathPuddleSpec) => {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);

    // Damp darker earth border where water soaks into the dirt trail
    ctx.save();
    ctx.scale(1.12, 1.15);
    traceOrganicPuddle(ctx, p.rx, p.ry, p.x * 0.03 + p.y * 0.02);
    ctx.fillStyle = "rgba(64, 44, 24, 0.45)";
    ctx.fill();
    ctx.restore();

    // Organic translucent water body filled with realistic puddle texture
    traceOrganicPuddle(ctx, p.rx, p.ry, p.x * 0.03 + p.y * 0.02);
    ctx.save();
    ctx.clip();
    if (puddlePattern) {
      ctx.globalAlpha = 0.88;
      ctx.fillStyle = puddlePattern;
      ctx.fillRect(-p.rx * 1.4, -p.ry * 1.4, p.rx * 2.8, p.ry * 2.8);
      ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = "rgba(79, 195, 247, 0.8)";
      ctx.fillRect(-p.rx * 1.4, -p.ry * 1.4, p.rx * 2.8, p.ry * 2.8);
    }

    // Subtle deeper center band for shallow realistic depth
    const depthGrad = ctx.createRadialGradient(-p.rx * 0.15, -p.ry * 0.15, 2, 0, 0, p.rx);
    depthGrad.addColorStop(0, "rgba(179, 229, 252, 0.2)");
    depthGrad.addColorStop(0.7, "rgba(41, 152, 206, 0.22)");
    depthGrad.addColorStop(1, "rgba(24, 96, 134, 0.36)");
    ctx.fillStyle = depthGrad;
    ctx.fillRect(-p.rx * 1.4, -p.ry * 1.4, p.rx * 2.8, p.ry * 2.8);

    // Glossy sunlit reflection arcs & tiny water sparkle highlights
    ctx.fillStyle = "rgba(255, 255, 255, 0.36)";
    ctx.beginPath();
    ctx.ellipse(-p.rx * 0.24, -p.ry * 0.28, p.rx * 0.38, p.ry * 0.16, -0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(p.rx * 0.28, -p.ry * 0.12, p.rx * 0.16, p.ry * 0.09, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Crisp bright meniscus rim outline
    traceOrganicPuddle(ctx, p.rx, p.ry, p.x * 0.03 + p.y * 0.02);
    ctx.strokeStyle = "rgba(205, 244, 255, 0.72)";
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.strokeStyle = "rgba(40, 128, 174, 0.55)";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.restore();
  };

  const roadY = CAR_Y - 12;
  const l1 = MEMORY_LANES[0];
  const l2 = MEMORY_LANES[1];
  const l3 = MEMORY_LANES[2];
  const l4 = MEMORY_LANES[3];
  const l5 = MEMORY_LANES[4];
  const l6 = MEMORY_LANES[5];
  const l7 = MEMORY_LANES[6];
  const l8 = MEMORY_LANES[7];
  const l9 = MEMORY_LANES[8];
  const l10 = MEMORY_LANES[9];
  const l11 = MEMORY_LANES[10];
  const l12 = MEMORY_LANES[11];
  const l13 = MEMORY_LANES[12];

  // 2. Downhill dirt roads, bridges approaches, and Lanes 1, 7, 8, 9, 10, 11
  if (lctx && dirtPattern) {
    paintFeatheredDirt(ctx, (expand) => {
      lctx.lineCap = "round";
      lctx.lineJoin = "round";
      lctx.strokeStyle = "#000";
      lctx.fillStyle = "#000";

      // Incoming driving road -> Starting Point clearing
      lctx.lineWidth = 118 + expand * 2;
      lctx.beginPath();
      lctx.moveTo(-40, roadY + 6);
      lctx.bezierCurveTo(260, roadY - 12, 580, roadY + 14, CAR_PARK_X + 10, roadY);
      lctx.stroke();

      for (let x = 20; x <= CAR_PARK_X; x += 55) {
        const wobY = Math.sin(x * 0.015) * 8;
        lctx.beginPath();
        lctx.ellipse(
          x,
          roadY + wobY + (x % 110 === 20 ? 16 : -14),
          46 + expand,
          28 + expand * 0.6,
          0,
          0,
          Math.PI * 2
        );
        lctx.fill();
      }

      lctx.beginPath();
      lctx.ellipse(
        CAR_PARK_X + 20,
        roadY + 4,
        228 + expand,
        122 + expand * 0.7,
        0,
        0,
        Math.PI * 2
      );
      lctx.fill();

      // Start -> Bridge #1 -> Lane 1
      lctx.lineWidth = 84 + expand * 2;
      lctx.beginPath();
      lctx.moveTo(CAR_PARK_X + 160, roadY + 4);
      lctx.bezierCurveTo(1250, roadY - 16, 1460, roadY + 14, 1640, BRIDGES[0].center.y + 4);
      lctx.stroke();

      lctx.beginPath();
      lctx.moveTo(1920, BRIDGES[0].center.y + 4);
      lctx.bezierCurveTo(2110, roadY - 12, 2290, roadY + 14, l1.x - 10, l1.y);
      lctx.stroke();

      // Lane 1 -> Stair #1 foot (going north)
      lctx.lineWidth = 80 + expand * 2;
      lctx.beginPath();
      lctx.moveTo(l1.x + 66, l1.y - 34);
      lctx.bezierCurveTo(2565, 1860, 2490, 1715, STAIRCASES[0].x, STAIRCASES[0].topY + 145);
      lctx.stroke();

      // Stair #2 bottom -> Lane 7 -> Lane 8 -> Lane 9 -> Lane 10 -> Lane 11 -> Stair #3 foot
      lctx.beginPath();
      lctx.moveTo(STAIRCASES[1].x, STAIRCASES[1].topY + 135);
      lctx.bezierCurveTo(3340, 1620, 3335, 1710, l7.x + 56, l7.y);
      lctx.stroke();

      // Lane 7 -> Lane 8 (S-curve south-west-south)
      lctx.beginPath();
      lctx.moveTo(l7.x, l7.y + 40);
      lctx.bezierCurveTo(l7.x, 2070, l8.x, 2050, l8.x, l8.y);
      lctx.stroke();

      // Lane 8 -> Lane 9 -> Lane 10 (east)
      lctx.beginPath();
      lctx.moveTo(l8.x, l8.y);
      lctx.bezierCurveTo(3320, 2368, 3550, 2332, l9.x, l9.y);
      lctx.lineTo(l10.x, l10.y);
      lctx.stroke();

      // Lane 10 -> Lane 11 (S-curve north-west-north)
      lctx.beginPath();
      lctx.moveTo(l10.x, l10.y - 30);
      lctx.bezierCurveTo(l10.x, 2060, l11.x, 2060, l11.x, l11.y);
      lctx.stroke();

      // Lane 11 -> Stair #3 foot (north-west-north)
      lctx.beginPath();
      lctx.moveTo(l11.x + 62, l11.y - 32);
      lctx.bezierCurveTo(4215, 1615, 4110, 1545, STAIRCASES[2].x, STAIRCASES[2].topY + 138);
      lctx.stroke();

      // Downhill lane clearings
      for (const lane of MEMORY_LANES) {
        if (lane.elevation !== "downhill") continue;
        lctx.beginPath();
        lctx.ellipse(
          lane.x,
          lane.y,
          225 + expand,
          136 + expand * 0.75,
          0,
          0,
          Math.PI * 2
        );
        lctx.fill();
      }
    });

    // Subtle tire tracks along incoming road
    ctx.save();
    ctx.strokeStyle = "rgba(84, 56, 28, 0.2)";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    for (const offsetY of [-20, 18]) {
      ctx.beginPath();
      ctx.moveTo(0, roadY + 6 + offsetY);
      ctx.bezierCurveTo(
        260,
        roadY - 12 + offsetY,
        580,
        roadY + 14 + offsetY,
        CAR_PARK_X - 18,
        roadY + offsetY
      );
      ctx.stroke();
    }
    ctx.restore();
  }

  // Downhill wild grass growing in pathway soil & rain puddles
  drawPathGrassPatches(false);
  for (const p of PATH_PUDDLES) if (!p.plateau) drawPathPuddle(p);

  // Helper to paint river segments (used for both lower valley river and upper plateau river)
  const paintRiverRange = (
    targetCtx: CanvasRenderingContext2D,
    pts: ReadonlyArray<{ x: number; y: number }>
  ) => {
    const strokePts = (c: CanvasRenderingContext2D, width: number, color: string) => {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.lineCap = "round";
      c.lineJoin = "round";
      c.beginPath();
      c.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        c.lineTo(pts[i].x, pts[i].y);
      }
      c.stroke();
    };
    strokePts(targetCtx, RIVER_HALF_WIDTH * 2 + 34, "rgba(44, 54, 28, 0.26)");
    strokePts(targetCtx, RIVER_HALF_WIDTH * 2 + 22, "#6a583a");
    strokePts(targetCtx, RIVER_HALF_WIDTH * 2 + 12, "#cbb889");

    if (lctx && waterPattern) {
      lctx.clearRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      strokePts(lctx, RIVER_HALF_WIDTH * 2, "#000");
      lctx.globalCompositeOperation = "source-in";
      lctx.fillStyle = waterPattern;
      lctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      lctx.globalCompositeOperation = "source-over";
      targetCtx.drawImage(layerCanvas, 0, 0);

      targetCtx.save();
      strokePts(targetCtx, RIVER_HALF_WIDTH * 2 - 4, "rgba(18, 56, 62, 0.14)");
      strokePts(targetCtx, RIVER_HALF_WIDTH * 1.15, "rgba(140, 232, 224, 0.12)");
      targetCtx.restore();
    } else {
      strokePts(targetCtx, RIVER_HALF_WIDTH * 2, "#389c9e");
      strokePts(targetCtx, RIVER_HALF_WIDTH * 1.25, "#59c4be");
    }
  };

  // 3. Lower valley river (below Plateau #1 cliff waterfall)
  paintRiverRange(ctx, RIVER_POINTS.slice(4));

  // Shared helpers for cliff faces & carved mountain rock staircases
  const fillCliffTextured = (offsetX: number, offsetY: number, overlay?: string) => {
    ctx.save();
    ctx.translate(offsetX, offsetY);
    ctx.fillStyle = cliffPattern ?? "#6b6965";
    ctx.fill();
    ctx.restore();
    if (overlay) {
      ctx.fillStyle = overlay;
      ctx.fill();
    }
  };

  const drawRockStaircase = (stair: StaircaseSpec) => {
    const stairX = stair.x;
    const stairTopY = stair.topY - 1;
    const numSteps = 8;
    const stepPitch = 16.5;
    const treadH = 12.5;
    const riserH = 6.5;
    const stairBottomY = stairTopY + numSteps * stepPitch;

    // Recessed stairwell bed carved into mountain cliff
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(stairX - 66, stairTopY - 4, 132, stairBottomY - stairTopY + 14, 10);
    fillCliffTextured(0, 0, "rgba(14, 14, 16, 0.5)");
    ctx.strokeStyle = "rgba(28, 27, 25, 0.85)";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();

    // Ground cast shadow at foot of bottom stone step
    ctx.save();
    ctx.fillStyle = "rgba(20, 28, 12, 0.34)";
    ctx.beginPath();
    ctx.ellipse(stairX, stairBottomY + 8, 72, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Flanking carved stone cheek boulders
    for (const side of [-1, 1] as const) {
      for (let b = 0; b < 5; b++) {
        const bw = 26 + ((b * 7 + (side > 0 ? 3 : 0)) % 8);
        const bh = 24 + ((b * 5) % 6);
        const bx = side < 0 ? stairX - 75 - bw * 0.25 : stairX + 75 - bw * 0.75;
        const by = stairTopY + b * 26 - 2;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(bx + 4, by);
        ctx.lineTo(bx + bw - 4, by + 2);
        ctx.lineTo(bx + bw, by + bh * 0.6);
        ctx.lineTo(bx + bw - 5, by + bh);
        ctx.lineTo(bx + 3, by + bh - 2);
        ctx.lineTo(bx, by + bh * 0.4);
        ctx.closePath();
        fillCliffTextured(side * 43 + b * 29 + stair.id * 17, b * 37, "rgba(225, 223, 218, 0.14)");
        ctx.strokeStyle = "#262523";
        ctx.lineWidth = 2.4;
        ctx.stroke();

        ctx.strokeStyle = "rgba(220, 218, 212, 0.45)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(bx + 5, by + 2);
        ctx.lineTo(bx + bw - 6, by + 4);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 8 Descending carved mountain stone steps
    for (let i = 0; i < numSteps; i++) {
      const sy = stairTopY + i * stepPitch;
      const halfW = 54 + i * 1.1;
      const sxLeft = stairX - halfW;
      const sxRight = stairX + halfW;

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(sxLeft + 1, sy + treadH - 1, halfW * 2 - 2, riserH + 2, 2);
      fillCliffTextured(i * 47 + stair.id * 23, i * 31, "rgba(14, 14, 16, 0.56)");
      ctx.strokeStyle = "#232220";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(sxLeft + 4, sy);
      ctx.lineTo(sxRight - 4, sy);
      ctx.lineTo(sxRight, sy + treadH * 0.55);
      ctx.lineTo(sxRight - 3, sy + treadH);
      ctx.lineTo(sxLeft + 3, sy + treadH);
      ctx.lineTo(sxLeft, sy + treadH * 0.55);
      ctx.closePath();

      fillCliffTextured(i * 73 + 19 + stair.id * 31, i * 41, "rgba(232, 230, 224, 0.18)");
      ctx.strokeStyle = "#292826";
      ctx.lineWidth = 2.2;
      ctx.stroke();

      ctx.strokeStyle = "rgba(226, 224, 218, 0.52)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(sxLeft + 5, sy + 2);
      ctx.lineTo(sxRight - 5, sy + 2);
      ctx.stroke();

      const seamA = sxLeft + halfW * (0.58 + ((i % 3) - 1) * 0.14);
      const seamB = sxLeft + halfW * (1.42 - (i % 2) * 0.16);
      ctx.strokeStyle = "rgba(32, 31, 29, 0.68)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(seamA, sy + 1);
      ctx.lineTo(seamA + (i % 2 ? 3 : -3), sy + treadH - 1);
      ctx.moveTo(seamB, sy + 1);
      ctx.lineTo(seamB + (i % 2 ? -2 : 3), sy + treadH - 1);
      ctx.stroke();
      ctx.restore();
    }
  };

  const drawGrassLipSegment = (
    xStart: number,
    xEnd: number,
    lipFn: (x: number) => number
  ) => {
    ctx.strokeStyle = "#486320";
    ctx.lineWidth = 12;
    ctx.beginPath();
    for (let x = xStart; x <= xEnd; x += 14) {
      const ly = lipFn(x);
      if (x === xStart) ctx.moveTo(x, ly);
      else ctx.lineTo(x, ly);
    }
    ctx.lineTo(xEnd, lipFn(xEnd));
    ctx.stroke();

    ctx.strokeStyle = "#8eb845";
    ctx.lineWidth = 6;
    ctx.beginPath();
    for (let x = xStart; x <= xEnd; x += 14) {
      const ly = lipFn(x) - 2;
      if (x === xStart) ctx.moveTo(x, ly);
      else ctx.lineTo(x, ly);
    }
    ctx.lineTo(xEnd, lipFn(xEnd) - 2);
    ctx.stroke();
  };

  // 4. Plateau #1 (Uphill Lanes 2, 3, 4, 5, 6) — cliffs, staircases #1 & #2, upper trails, upper river
  {
    const swLipX = p1WestX(1460);
    const swLipY = p1SouthLipY(swLipX);
    const seLipX = p1EastX(1380);
    const seLipY = p1SouthLipY(seLipX);

    const traceP1Top = (targetCtx: CanvasRenderingContext2D) => {
      targetCtx.beginPath();
      targetCtx.moveTo(p1WestX(-60), -60);
      for (let y = -40; y <= swLipY; y += 20) targetCtx.lineTo(p1WestX(y), y);
      targetCtx.lineTo(swLipX, swLipY);
      for (let x = Math.ceil(swLipX / 16) * 16; x <= seLipX; x += 16) {
        targetCtx.lineTo(x, p1SouthLipY(x));
      }
      targetCtx.lineTo(seLipX, seLipY);
      for (let y = seLipY; y >= -60; y -= 20) targetCtx.lineTo(p1EastX(y), y);
      targetCtx.closePath();
    };

    // Ambient shadow cast onto lower grass
    ctx.save();
    ctx.fillStyle = "rgba(18, 28, 10, 0.3)";
    ctx.beginPath();
    ctx.moveTo(p1WestX(-60) - CLIFF_SIDE_BEVEL - 16, -60);
    for (let y = -40; y <= swLipY; y += 24) {
      ctx.lineTo(p1WestX(y) - CLIFF_SIDE_BEVEL - 18, y + CLIFF_HEIGHT * 0.45);
    }
    ctx.lineTo(swLipX - CLIFF_SIDE_BEVEL - 16, swLipY + CLIFF_HEIGHT + 22);
    for (let x = Math.ceil(swLipX / 16) * 16; x <= seLipX; x += 16) {
      ctx.lineTo(x, p1SouthLipY(x) + CLIFF_HEIGHT + 24);
    }
    ctx.lineTo(seLipX + CLIFF_SIDE_BEVEL + 16, seLipY + CLIFF_HEIGHT + 22);
    for (let y = seLipY; y >= -60; y -= 24) {
      ctx.lineTo(p1EastX(y) + CLIFF_SIDE_BEVEL + 18, y + CLIFF_HEIGHT * 0.45);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // West & East cliff bevels
    const drawSideBevel = (side: "west" | "east", cornerLipY: number, edgeFn: (y: number) => number) => {
      const sign = side === "west" ? -1 : 1;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(edgeFn(-60), -60);
      for (let y = -40; y <= cornerLipY; y += 20) ctx.lineTo(edgeFn(y), y);
      ctx.lineTo(edgeFn(cornerLipY), cornerLipY);
      ctx.lineTo(edgeFn(cornerLipY) + sign * CLIFF_SIDE_BEVEL, cornerLipY + CLIFF_HEIGHT);
      for (let y = cornerLipY; y >= -60; y -= 20) {
        ctx.lineTo(edgeFn(y) + sign * CLIFF_SIDE_BEVEL, y + CLIFF_HEIGHT * 0.38);
      }
      ctx.closePath();
      ctx.fillStyle = cliffPattern ?? "#5e5c59";
      ctx.fill();
      ctx.fillStyle = side === "west" ? "rgba(18, 20, 24, 0.36)" : "rgba(24, 24, 22, 0.24)";
      ctx.fill();
      ctx.restore();
    };

    drawSideBevel("west", swLipY, p1WestX);
    drawSideBevel("east", seLipY, p1EastX);

    // South-facing rock cliff wall
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(swLipX, swLipY);
    for (let x = Math.ceil(swLipX / 16) * 16; x <= seLipX; x += 16) {
      ctx.lineTo(x, p1SouthLipY(x));
    }
    ctx.lineTo(seLipX, seLipY);
    ctx.lineTo(seLipX + CLIFF_SIDE_BEVEL, seLipY + CLIFF_HEIGHT);
    for (let x = seLipX; x >= swLipX; x -= 16) {
      ctx.lineTo(x, p1SouthLipY(x) + CLIFF_HEIGHT);
    }
    ctx.lineTo(swLipX - CLIFF_SIDE_BEVEL, swLipY + CLIFF_HEIGHT);
    ctx.closePath();

    ctx.fillStyle = cliffPattern ?? "#63615e";
    ctx.fill();
    ctx.clip();

    const p1Shade = ctx.createLinearGradient(0, Math.min(swLipY, seLipY), 0, Math.max(swLipY, seLipY) + CLIFF_HEIGHT);
    p1Shade.addColorStop(0, "rgba(16, 26, 10, 0.56)");
    p1Shade.addColorStop(0.24, "rgba(225, 224, 218, 0.08)");
    p1Shade.addColorStop(0.76, "rgba(0, 0, 0, 0)");
    p1Shade.addColorStop(1, "rgba(16, 18, 18, 0.42)");
    ctx.fillStyle = p1Shade;
    ctx.fillRect(swLipX - CLIFF_SIDE_BEVEL - 20, 1280, seLipX - swLipX + 200, CLIFF_HEIGHT + 180);
    ctx.restore();

    // Foot outline
    ctx.save();
    ctx.strokeStyle = "rgba(36, 35, 33, 0.82)";
    ctx.lineWidth = 3.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(swLipX - CLIFF_SIDE_BEVEL, swLipY + CLIFF_HEIGHT);
    for (let x = Math.ceil(swLipX / 16) * 16; x <= seLipX; x += 16) {
      ctx.lineTo(x, p1SouthLipY(x) + CLIFF_HEIGHT);
    }
    ctx.lineTo(seLipX + CLIFF_SIDE_BEVEL, seLipY + CLIFF_HEIGHT);
    ctx.stroke();
    ctx.restore();

    // Staircases #1 (Lane 1 -> 2) & #2 (Lane 6 -> 7)
    drawRockStaircase(STAIRCASES[0]);
    drawRockStaircase(STAIRCASES[1]);

    // Plateau #1 Top Grass + Dirt Paths + Upper River
    ctx.save();
    traceP1Top(ctx);
    ctx.clip();
    if (grassPattern) {
      ctx.fillStyle = grassPattern;
      ctx.fillRect(620, -60, 2960, 1600);
    } else {
      ctx.fillStyle = "#76943d";
      ctx.fillRect(620, -60, 2960, 1600);
    }
    ctx.fillStyle = "rgba(255, 246, 188, 0.09)";
    ctx.fillRect(620, -60, 2960, 1600);

    for (const lane of [l2, l3, l4, l5, l6]) {
      const sun = ctx.createRadialGradient(lane.x, lane.y - 30, 80, lane.x, lane.y, 460);
      sun.addColorStop(0, "rgba(255, 246, 198, 0.22)");
      sun.addColorStop(1, "rgba(255, 246, 198, 0)");
      ctx.fillStyle = sun;
      ctx.fillRect(620, -60, 2960, 1600);
    }

    paintFeatheredDirt(ctx, (expand) => {
      lctx!.lineCap = "round";
      lctx!.lineJoin = "round";
      lctx!.strokeStyle = "#000";
      lctx!.fillStyle = "#000";

      lctx!.lineWidth = 80 + expand * 2;
      // Stair #1 top -> Lane 2
      lctx!.beginPath();
      lctx!.moveTo(STAIRCASES[0].x, STAIRCASES[0].topY + 4);
      lctx!.bezierCurveTo(2460, 1320, 2500, 1240, l2.x, l2.y);
      lctx!.stroke();

      // Lane 2 -> Bridge #2 -> Lane 3
      lctx!.beginPath();
      lctx!.moveTo(l2.x, l2.y);
      lctx!.bezierCurveTo(2220, 1126, 2050, 1152, 1940, BRIDGES[1].center.y);
      lctx!.stroke();

      lctx!.beginPath();
      lctx!.moveTo(1660, BRIDGES[1].center.y);
      lctx!.bezierCurveTo(1480, 1128, 1320, 1150, l3.x, l3.y);
      lctx!.stroke();

      // Lane 3 -> Lane 4 (S-curve north-east-north around Board 3)
      lctx!.beginPath();
      lctx!.moveTo(l3.x + 64, l3.y - 34);
      lctx!.bezierCurveTo(1250, 860, 1540, 840, l4.x, l4.y + 42);
      lctx!.stroke();

      // Lane 4 -> Lane 5 (east)
      lctx!.beginPath();
      lctx!.moveTo(l4.x, l4.y);
      lctx!.bezierCurveTo(1920, 464, 2300, 496, l5.x, l5.y);
      lctx!.stroke();

      // Lane 5 -> Lane 6 (S-curve south-east-south into west side of Lane 6)
      lctx!.beginPath();
      lctx!.moveTo(l5.x, l5.y + 38);
      lctx!.bezierCurveTo(2680, 780, 3120, 760, l6.x - 56, l6.y);
      lctx!.stroke();

      // Lane 6 -> Stair #2 top
      lctx!.beginPath();
      lctx!.moveTo(l6.x + 52, l6.y + 20);
      lctx!.bezierCurveTo(3275, 1210, 3250, 1300, STAIRCASES[1].x, STAIRCASES[1].topY + 4);
      lctx!.stroke();

      // Clearings for Lanes 2, 3, 4, 5, 6
      for (const lane of [l2, l3, l4, l5, l6]) {
        lctx!.beginPath();
        lctx!.ellipse(lane.x, lane.y, 225 + expand, 136 + expand * 0.75, 0, 0, Math.PI * 2);
        lctx!.fill();
      }
    });

    // Plateau #1 grass growing in soil & rain puddles (Lanes 3->4, 4->5, 5->6)
    drawPathGrassPatches(true, 0, 3600);
    for (const p of PATH_PUDDLES) if (p.plateau && p.x < 3600) drawPathPuddle(p);

    // Upper river on Plateau #1 (alpine spring at (1805, 920) down to cliff waterfall lip)
    paintRiverRange(ctx, RIVER_POINTS.slice(0, 5));

    // Rocky alpine spring stones framing river source
    ctx.save();
    ctx.beginPath();
    ctx.arc(RIVER_SPRING.x, RIVER_SPRING.y - 45, 72, Math.PI * 0.9, Math.PI * 2.1);
    ctx.lineWidth = 24;
    ctx.strokeStyle = "#4f4d4a";
    ctx.stroke();
    ctx.lineWidth = 14;
    ctx.strokeStyle = "#8a8884";
    ctx.stroke();
    ctx.restore();
    ctx.restore();

    // Plateau #1 overhanging grass rim (skipping Stair #1, Stair #2, and Waterfall)
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    for (const edge of [
      { fn: p1WestX, yEnd: swLipY },
      { fn: p1EastX, yEnd: seLipY },
    ]) {
      ctx.strokeStyle = "#486320";
      ctx.lineWidth = 10;
      ctx.beginPath();
      for (let y = -40; y <= edge.yEnd; y += 16) {
        const wx = edge.fn(y);
        if (y === -40) ctx.moveTo(wx, y);
        else ctx.lineTo(wx, y);
      }
      ctx.stroke();
      ctx.strokeStyle = "#8ab343";
      ctx.lineWidth = 5;
      ctx.stroke();
    }

    drawGrassLipSegment(swLipX, WATERFALL_RECT.x - WATERFALL_RECT.halfW - 10, p1SouthLipY);
    drawGrassLipSegment(WATERFALL_RECT.x + WATERFALL_RECT.halfW + 10, STAIRCASES[0].walkRect.x1 - 12, p1SouthLipY);
    drawGrassLipSegment(STAIRCASES[0].walkRect.x2 + 12, STAIRCASES[1].walkRect.x1 - 12, p1SouthLipY);
    drawGrassLipSegment(STAIRCASES[1].walkRect.x2 + 12, seLipX, p1SouthLipY);
    ctx.restore();
  }

  // 5. Waterfall Cascade down Plateau #1 cliff face (between Upper River and Lower River)
  {
    const wx = WATERFALL_RECT.x;
    const wTop = WATERFALL_RECT.topY - 4;
    const wBot = WATERFALL_RECT.bottomY + 12;
    const hw = WATERFALL_RECT.halfW;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(wx - hw, wTop);
    ctx.lineTo(wx + hw, wTop);
    ctx.lineTo(wx + hw + 10, wBot);
    ctx.lineTo(wx - hw - 10, wBot);
    ctx.closePath();

    const wfGrad = ctx.createLinearGradient(0, wTop, 0, wBot);
    wfGrad.addColorStop(0, "#4ec5c2");
    wfGrad.addColorStop(0.35, "#74dcd7");
    wfGrad.addColorStop(0.85, "#42b1b2");
    wfGrad.addColorStop(1, "rgba(182, 246, 244, 0.88)");
    ctx.fillStyle = wfGrad;
    ctx.fill();

    // Vertical whitewater rush streaks
    for (let sx = wx - hw + 14; sx <= wx + hw - 14; sx += 18) {
      ctx.strokeStyle = sx % 36 === 0 ? "rgba(255, 255, 255, 0.58)" : "rgba(218, 252, 250, 0.35)";
      ctx.lineWidth = sx % 36 === 0 ? 5 : 3;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, wTop + 6);
      ctx.lineTo(sx + ((sx % 3) - 1) * 4, wBot - 8);
      ctx.stroke();
    }

    // Foamy plunge pool mist at base of waterfall
    const plunge = ctx.createRadialGradient(wx, wBot - 4, 14, wx, wBot - 4, hw + 28);
    plunge.addColorStop(0, "rgba(244, 255, 255, 0.85)");
    plunge.addColorStop(0.55, "rgba(214, 248, 246, 0.45)");
    plunge.addColorStop(1, "rgba(214, 248, 246, 0)");
    ctx.fillStyle = plunge;
    ctx.beginPath();
    ctx.ellipse(wx, wBot - 4, hw + 26, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 6. Plateau #2 (Uphill Lanes 12, 13) — cliff wall, Staircase #3, upper grass & lane
  {
    const swLipX = p2WestX(1340);
    const swLipY = p2SouthLipY(swLipX);

    const traceP2Top = (targetCtx: CanvasRenderingContext2D) => {
      targetCtx.beginPath();
      targetCtx.moveTo(p2WestX(-60), -60);
      for (let y = -40; y <= swLipY; y += 20) targetCtx.lineTo(p2WestX(y), y);
      targetCtx.lineTo(swLipX, swLipY);
      for (let x = Math.ceil(swLipX / 16) * 16; x <= WORLD_WIDTH + 60; x += 16) {
        targetCtx.lineTo(x, p2SouthLipY(x));
      }
      targetCtx.lineTo(WORLD_WIDTH + 60, -60);
      targetCtx.closePath();
    };

    // Ambient shadow
    ctx.save();
    ctx.fillStyle = "rgba(18, 28, 10, 0.3)";
    ctx.beginPath();
    ctx.moveTo(p2WestX(-60) - CLIFF_SIDE_BEVEL - 16, -60);
    for (let y = -40; y <= swLipY; y += 24) {
      ctx.lineTo(p2WestX(y) - CLIFF_SIDE_BEVEL - 18, y + CLIFF_HEIGHT * 0.45);
    }
    ctx.lineTo(swLipX - CLIFF_SIDE_BEVEL - 16, swLipY + CLIFF_HEIGHT + 22);
    for (let x = Math.ceil(swLipX / 16) * 16; x <= WORLD_WIDTH + 60; x += 16) {
      ctx.lineTo(x, p2SouthLipY(x) + CLIFF_HEIGHT + 24);
    }
    ctx.lineTo(WORLD_WIDTH + 60, swLipY);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // West cliff bevel
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(p2WestX(-60), -60);
    for (let y = -40; y <= swLipY; y += 20) ctx.lineTo(p2WestX(y), y);
    ctx.lineTo(swLipX, swLipY);
    ctx.lineTo(swLipX - CLIFF_SIDE_BEVEL, swLipY + CLIFF_HEIGHT);
    for (let y = swLipY; y >= -60; y -= 20) {
      ctx.lineTo(p2WestX(y) - CLIFF_SIDE_BEVEL, y + CLIFF_HEIGHT * 0.38);
    }
    ctx.closePath();
    ctx.fillStyle = cliffPattern ?? "#5e5c59";
    ctx.fill();
    ctx.fillStyle = "rgba(18, 20, 24, 0.36)";
    ctx.fill();
    ctx.restore();

    // South cliff wall
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(swLipX, swLipY);
    for (let x = Math.ceil(swLipX / 16) * 16; x <= WORLD_WIDTH + 60; x += 16) {
      ctx.lineTo(x, p2SouthLipY(x));
    }
    ctx.lineTo(WORLD_WIDTH + 60, p2SouthLipY(WORLD_WIDTH + 60) + CLIFF_HEIGHT);
    for (let x = WORLD_WIDTH + 60; x >= swLipX; x -= 16) {
      ctx.lineTo(x, p2SouthLipY(x) + CLIFF_HEIGHT);
    }
    ctx.lineTo(swLipX - CLIFF_SIDE_BEVEL, swLipY + CLIFF_HEIGHT);
    ctx.closePath();
    ctx.fillStyle = cliffPattern ?? "#63615e";
    ctx.fill();
    ctx.clip();

    const p2Shade = ctx.createLinearGradient(0, swLipY, 0, swLipY + CLIFF_HEIGHT);
    p2Shade.addColorStop(0, "rgba(16, 26, 10, 0.56)");
    p2Shade.addColorStop(0.24, "rgba(225, 224, 218, 0.08)");
    p2Shade.addColorStop(0.76, "rgba(0, 0, 0, 0)");
    p2Shade.addColorStop(1, "rgba(16, 18, 18, 0.42)");
    ctx.fillStyle = p2Shade;
    ctx.fillRect(swLipX - CLIFF_SIDE_BEVEL - 20, swLipY - 20, WORLD_WIDTH, CLIFF_HEIGHT + 50);
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = "rgba(36, 35, 33, 0.82)";
    ctx.lineWidth = 3.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(swLipX - CLIFF_SIDE_BEVEL, swLipY + CLIFF_HEIGHT);
    for (let x = Math.ceil(swLipX / 16) * 16; x <= WORLD_WIDTH + 60; x += 16) {
      ctx.lineTo(x, p2SouthLipY(x) + CLIFF_HEIGHT);
    }
    ctx.stroke();
    ctx.restore();

    // Staircase #3 (Lane 11 -> 12)
    drawRockStaircase(STAIRCASES[2]);

    // Plateau #2 Top Grass & Lane 12 -> 13 path
    ctx.save();
    traceP2Top(ctx);
    ctx.clip();
    if (grassPattern) {
      ctx.fillStyle = grassPattern;
      ctx.fillRect(3740, -60, WORLD_WIDTH - 3680, 1480);
    } else {
      ctx.fillStyle = "#76943d";
      ctx.fillRect(3740, -60, WORLD_WIDTH - 3680, 1480);
    }
    ctx.fillStyle = "rgba(255, 246, 188, 0.09)";
    ctx.fillRect(3740, -60, WORLD_WIDTH - 3680, 1480);

    for (const lane of [l12, l13]) {
      const sun = ctx.createRadialGradient(lane.x, lane.y - 30, 80, lane.x, lane.y, 460);
      sun.addColorStop(0, "rgba(255, 246, 198, 0.24)");
      sun.addColorStop(1, "rgba(255, 246, 198, 0)");
      ctx.fillStyle = sun;
      ctx.fillRect(3740, -60, WORLD_WIDTH - 3680, 1480);
    }

    paintFeatheredDirt(ctx, (expand) => {
      lctx!.lineCap = "round";
      lctx!.lineJoin = "round";
      lctx!.strokeStyle = "#000";
      lctx!.fillStyle = "#000";

      lctx!.lineWidth = 80 + expand * 2;
      // Stair #3 top -> Lane 12
      lctx!.beginPath();
      lctx!.moveTo(STAIRCASES[2].x, STAIRCASES[2].topY + 4);
      lctx!.bezierCurveTo(4080, 1200, 4060, 1100, l12.x, l12.y);
      lctx!.stroke();

      // Lane 12 -> Lane 13 (east -> north -> east)
      lctx!.beginPath();
      lctx!.moveTo(l12.x, l12.y);
      lctx!.bezierCurveTo(4450, l12.y, 4430, l13.y, l13.x, l13.y);
      lctx!.stroke();

      for (const lane of [l12, l13]) {
        lctx!.beginPath();
        lctx!.ellipse(lane.x, lane.y, 225 + expand, 136 + expand * 0.75, 0, 0, Math.PI * 2);
        lctx!.fill();
      }
    });
    drawPathGrassPatches(true, 3600, WORLD_WIDTH);
    for (const p of PATH_PUDDLES) if (p.plateau && p.x >= 3600) drawPathPuddle(p);
    ctx.restore();

    // Plateau #2 overhanging grass rim
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#486320";
    ctx.lineWidth = 10;
    ctx.beginPath();
    for (let y = -40; y <= swLipY; y += 16) {
      const wx = p2WestX(y);
      if (y === -40) ctx.moveTo(wx, y);
      else ctx.lineTo(wx, y);
    }
    ctx.stroke();
    ctx.strokeStyle = "#8ab343";
    ctx.lineWidth = 5;
    ctx.stroke();

    drawGrassLipSegment(swLipX, STAIRCASES[2].walkRect.x1 - 12, p2SouthLipY);
    drawGrassLipSegment(STAIRCASES[2].walkRect.x2 + 12, WORLD_WIDTH + 60, p2SouthLipY);
    ctx.restore();
  }

  return canvas;
}

export function PlainSafariMap() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [assetsReady, setAssetsReady] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [phase, setPhase] = useState<ArrivalPhase>("driving");
  const [dialogueIndex, setDialogueIndex] = useState(0);
  const [isBlinking, setIsBlinking] = useState(false);
  const [activeMemory, setActiveMemory] = useState<null | number>(null);
  const [hoveringInfoBoard, setHoveringInfoBoard] = useState<null | number>(null);
  const [joystickUi, setJoystickUi] = useState<{
    active: boolean;
    dx: number;
    dy: number;
  }>({ active: false, dx: 0, dy: 0 });
  const activeMemoryRef = useRef<null | number>(null);
  const hoveringInfoBoardRef = useRef<null | number>(null);
  const weatherRef = useRef<WeatherKind>("sunny");
  const joystickVecRef = useRef({ x: 0, y: 0, active: false });
  const joystickPointerIdRef = useRef<number | null>(null);
  const joystickOriginRef = useRef({ x: 0, y: 0 });
  const canvasDragOriginRef = useRef<{
    pointerId: number;
    boardId: number | null;
    dragStarted: boolean;
  } | null>(null);

  useEffect(() => {
    activeMemoryRef.current = activeMemory;
    if (activeMemory !== null) {
      joystickVecRef.current = { x: 0, y: 0, active: false };
      joystickPointerIdRef.current = null;
      canvasDragOriginRef.current = null;
    }
  }, [activeMemory]);

  const keysRef = useRef<Record<string, boolean>>({});
  const dialogueIndexRef = useRef(0);
  const lastDialogueAdvanceAtRef = useRef(0);

  const stateRef = useRef<{
    phase: ArrivalPhase;
    phaseTime: number;
    carX: number;
    carY: number;
    driveFrameTime: number;
    exitFrameIdx: number;
    exitFrameElapsed: number;
    playerX: number;
    playerY: number;
    playerDir: Direction;
    playerMoving: boolean;
    playerWalkTime: number;
    waveTimer: number;
    dustCooldown: number;
    weatherCooldown: number;
    weatherTimer: number;
    cameraX: number;
    cameraY: number;
    dust: DustParticle[];
    weatherParticles: WeatherParticle[];
    playerTrail: Array<{ x: number; y: number }>;
    dogs: [CompanionDogState, CompanionDogState];
  }>({
    phase: "driving",
    phaseTime: 0,
    carX: CAR_START_X,
    carY: CAR_Y,
    driveFrameTime: 0,
    exitFrameIdx: 0,
    exitFrameElapsed: 0,
    playerX: CAR_PARK_X + PLAYER_EXIT_OFFSET_X,
    playerY: CAR_Y + PLAYER_EXIT_OFFSET_Y,
    playerDir: "down",
    playerMoving: false,
    playerWalkTime: 0,
    waveTimer: 0,
    dustCooldown: 0,
    weatherCooldown: 0,
    weatherTimer: 0,
    cameraX: CAR_START_X,
    cameraY: CAR_Y,
    dust: [],
    weatherParticles: [],
    playerTrail: [
      {
        x: CAR_PARK_X + PLAYER_EXIT_OFFSET_X,
        y: CAR_Y + PLAYER_EXIT_OFFSET_Y,
      },
    ],
    dogs: createInitialDogs(),
  });

  const advanceDialogue = useCallback(() => {
    if (stateRef.current.phase !== "dialogue") return;
    const now = performance.now();
    if (now - lastDialogueAdvanceAtRef.current < 300) return;
    lastDialogueAdvanceAtRef.current = now;

    if (dialogueIndexRef.current < INTRO_DIALOGUE_LINES.length - 1) {
      const next = dialogueIndexRef.current + 1;
      dialogueIndexRef.current = next;
      setDialogueIndex(next);
    } else {
      stateRef.current.phase = "exploring";
      stateRef.current.phaseTime = 0;
      setPhase("exploring");
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) {
        e.preventDefault();
      }
      if (activeMemoryRef.current !== null) {
        if (k === "escape") {
          setActiveMemory(null);
        }
        return;
      }
      if (stateRef.current.phase === "dialogue") {
        if (!e.repeat && (k === " " || k === "enter" || k === "e")) {
          advanceDialogue();
        }
        return;
      }
      if (
        !e.repeat &&
        stateRef.current.phase === "exploring" &&
        (k === "e" || k === "enter" || k === " ")
      ) {
        for (const board of INFO_BOARDS) {
          const dx = stateRef.current.playerX - board.x;
          const dy = stateRef.current.playerY - board.y;
          if (dx * dx + dy * dy < 165 * 165) {
            joystickVecRef.current = { x: 0, y: 0, active: false };
            joystickPointerIdRef.current = null;
            canvasDragOriginRef.current = null;
            setJoystickUi({ active: false, dx: 0, dy: 0 });
            setActiveMemory(board.id);
            return;
          }
        }
      }
      keysRef.current[k] = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [advanceDialogue]);

  // Natural eye-blink cycle while the character speaks in dialogue mode
  useEffect(() => {
    if (phase !== "dialogue") {
      return;
    }
    const timers: number[] = [];
    const addTimer = (fn: () => void, ms: number) => {
      const id = window.setTimeout(fn, ms);
      timers.push(id);
      return id;
    };

    const scheduleBlink = () => {
      const waitMs = 2100 + Math.random() * 1700;
      addTimer(() => {
        setIsBlinking(true);
        addTimer(() => {
          setIsBlinking(false);
          if (Math.random() < 0.25) {
            addTimer(() => {
              setIsBlinking(true);
              addTimer(() => setIsBlinking(false), 120);
            }, 130);
          }
          scheduleBlink();
        }, 140);
      }, waitMs);
    };

    scheduleBlink();
    return () => {
      for (const id of timers) window.clearTimeout(id);
      setIsBlinking(false);
    };
  }, [phase]);

  useEffect(() => {
    let cancelled = false;
    let rafId = 0;

    const assetPromises = [
      loadImg(EXPLORER_SPRITE_SHEETS.safariCar),
      loadImg(EXPLORER_SPRITE_SHEETS.safariCarParked),
      loadImg(EXPLORER_SPRITE_SHEETS.walk),
      loadImg(EXPLORER_SPRITE_SHEETS.actions),
      loadImg(EXPLORER_SPRITE_SHEETS.blairPortrait),
      loadImg(EXPLORER_SPRITE_SHEETS.blairPortraitBlink),
      loadImg(SAFARI_UI_ASSETS.woodenDialogueBoard),
      loadImg(SAFARI_TERRAIN_TEXTURES.grass),
      loadImg(SAFARI_TERRAIN_TEXTURES.dirt),
      loadImg(SAFARI_TERRAIN_TEXTURES.water),
      loadImg(SAFARI_TERRAIN_TEXTURES.cliff),
      loadImg(SAFARI_TERRAIN_TEXTURES.puddle),
      loadImg(SAFARI_LANDMARK_ASSETS.bridgeDeck),
      loadImg(SAFARI_LANDMARK_ASSETS.bridgeRail),
      loadImg(SAFARI_LANDMARK_ASSETS.memoryLaneSign),
      loadImg(SAFARI_LANDMARK_ASSETS.memoryLane2Sign),
      loadImg(SAFARI_LANDMARK_ASSETS.memoryInfoBoard),
      loadImg(SAFARI_LANDMARK_ASSETS.memoryInfoBoard2),
      loadImg(SAFARI_LANDMARK_ASSETS.alligatorRight),
      loadImg(SAFARI_LANDMARK_ASSETS.alligatorLeft),
      loadImg(SAFARI_COMPANION_DOGS.dog1.sleeping),
      loadImg(SAFARI_COMPANION_DOGS.dog1.wokeUp),
      loadImg(SAFARI_COMPANION_DOGS.dog1.playingCheerful),
      loadImg(SAFARI_COMPANION_DOGS.dog1.walk),
      loadImg(SAFARI_COMPANION_DOGS.dog2.sleeping),
      loadImg(SAFARI_COMPANION_DOGS.dog2.wokeUp),
      loadImg(SAFARI_COMPANION_DOGS.dog2.playingCheerful),
      loadImg(SAFARI_COMPANION_DOGS.dog2.walk),
      ...SAFARI_TREE_ASSETS.map((src) => loadImg(src)),
      ...SAFARI_ROCK_ASSETS.map((src) => loadImg(src)),
    ] as const;

    let loadedCount = 0;
    const totalAssets = assetPromises.length;
    const trackedPromises = assetPromises.map((promise) =>
      promise.then((img) => {
        if (!cancelled) {
          loadedCount += 1;
          setLoadProgress(Math.round((loadedCount / totalAssets) * 92));
        }
        return img;
      })
    );

    Promise.all(trackedPromises).then((loaded) => {
      if (cancelled) return;
      const [
        carSheet,
        parkedCarImg,
        walkSheet,
        actionsSheet,
        ,
        ,
        ,
        grassImg,
        dirtImg,
        waterImg,
        cliffImg,
        puddleImg,
        bridgeDeckImg,
        bridgeRailImg,
        memorySignImg,
        memory2SignImg,
        memoryInfoBoardImg,
        memoryInfoBoard2Img,
        alligatorRightImg,
        alligatorLeftImg,
        dog1SleepingImg,
        dog1WokeUpImg,
        dog1CheerfulImg,
        dog1WalkImg,
        dog2SleepingImg,
        dog2WokeUpImg,
        dog2CheerfulImg,
        dog2WalkImg,
        ...restImgs
      ] = loaded;
      const dogSprites = {
        dog1: {
          sleeping: dog1SleepingImg,
          wokeUp: dog1WokeUpImg,
          playingCheerful: dog1CheerfulImg,
          walk: dog1WalkImg,
        },
        dog2: {
          sleeping: dog2SleepingImg,
          wokeUp: dog2WokeUpImg,
          playingCheerful: dog2CheerfulImg,
          walk: dog2WalkImg,
        },
      } as const;
      const treeImgs = restImgs.slice(0, SAFARI_TREE_ASSETS.length);
      const rockImgs = restImgs.slice(SAFARI_TREE_ASSETS.length);

      const terrainCanvas = buildPlainTerrain(
        grassImg,
        dirtImg,
        waterImg,
        cliffImg,
        puddleImg
      );
      setLoadProgress(100);
      setAssetsReady(true);

      const collidesAt = (nx: number, ny: number): boolean => {
        const dxCar = (nx - (stateRef.current.carX + 8)) / 78;
        const dyCar = (ny - (stateRef.current.carY - 16)) / 24;
        if (dxCar * dxCar + dyCar * dyCar <= 1) return true;

        // River water collision (walkable only across the two wooden bridges)
        if (!isOnAnyBridge(nx, ny)) {
          const rDistSq = pointToPolylineDistSq(nx, ny, RIVER_POINTS);
          if (rDistSq < (RIVER_HALF_WIDTH + 14) * (RIVER_HALF_WIDTH + 14)) {
            return true;
          }
        }

        // Elevated plateau cliff collisions (passable only via the 3 stone staircases)
        if (!isOnAnyStaircase(nx, ny)) {
          // Plateau #1 (west bevel, south face, east bevel)
          const p1SwY = p1SouthLipY(p1WestX(1460));
          const p1SeY = p1SouthLipY(p1EastX(1380));
          const p1W = p1WestX(Math.min(ny, p1SwY));
          const p1E = p1EastX(Math.min(ny, p1SeY));
          if (nx >= p1W - CLIFF_SIDE_BEVEL + 6 && nx <= p1E + CLIFF_SIDE_BEVEL - 6) {
            const clampedX = Math.max(p1W, Math.min(p1E, nx));
            const lipY = p1SouthLipY(clampedX);
            if (ny >= lipY - 8 && ny <= lipY + CLIFF_HEIGHT + 8) {
              return true;
            }
          }
          if (
            ny <= p1SwY + CLIFF_HEIGHT + 8 &&
            nx >= p1WestX(ny) - CLIFF_SIDE_BEVEL + 4 &&
            nx <= p1WestX(ny) + 10
          ) {
            return true;
          }
          if (
            ny <= p1SeY + CLIFF_HEIGHT + 8 &&
            nx >= p1EastX(ny) - 10 &&
            nx <= p1EastX(ny) + CLIFF_SIDE_BEVEL - 4
          ) {
            return true;
          }

          // Plateau #2 (west bevel, south face)
          const p2SwY = p2SouthLipY(p2WestX(1340));
          const p2W = p2WestX(Math.min(ny, p2SwY));
          if (nx >= p2W - CLIFF_SIDE_BEVEL + 6) {
            const lipY = p2SouthLipY(Math.max(p2W, nx));
            if (ny >= lipY - 8 && ny <= lipY + CLIFF_HEIGHT + 8) {
              return true;
            }
          }
          if (
            ny <= p2SwY + CLIFF_HEIGHT + 8 &&
            nx >= p2WestX(ny) - CLIFF_SIDE_BEVEL + 4 &&
            nx <= p2WestX(ny) + 10
          ) {
            return true;
          }
        }

        for (const sign of [DIRECTION_SIGN, DIRECTION_SIGN_2, ...PROCEDURAL_SIGNS]) {
          const dx = nx - sign.x;
          const dy = ny - (sign.y - 6);
          const r = sign.radius + 10;
          if (dx * dx + dy * dy < r * r) return true;
        }
        for (const board of INFO_BOARDS) {
          const dx = nx - board.x;
          const dy = ny - (board.y - 6);
          const r = board.radius + 10;
          if (dx * dx + dy * dy < r * r) return true;
        }

        for (const tr of TREE_PLACEMENTS) {
          const dx = nx - tr.x;
          const dy = ny - (tr.y - 10);
          const r = tr.trunkRadius + 14;
          if (dx * dx + dy * dy < r * r) return true;
        }

        for (const rk of ROCK_PLACEMENTS) {
          const dx = nx - rk.x;
          const dy = (ny - (rk.y - rk.height * 0.16)) * 1.3;
          const r = rk.collisionRadius + 10;
          if (dx * dx + dy * dy < r * r) return true;
        }
        return false;
      };

      let lastTs = performance.now();

      const step = (now: number) => {
        if (cancelled) return;
        const dt = Math.min(0.05, (now - lastTs) / 1000);
        lastTs = now;

        const canvas = canvasRef.current;
        const container = containerRef.current;
        if (!canvas || !container) {
          rafId = requestAnimationFrame(step);
          return;
        }

        const rect = container.getBoundingClientRect();
        const viewW = Math.max(1, Math.floor(rect.width));
        const viewH = Math.max(1, Math.floor(rect.height));
        const dpr = Math.min(window.devicePixelRatio || 1, viewW < 640 ? 1.5 : 2);

        if (
          canvas.width !== Math.floor(viewW * dpr) ||
          canvas.height !== Math.floor(viewH * dpr)
        ) {
          canvas.width = Math.floor(viewW * dpr);
          canvas.height = Math.floor(viewH * dpr);
        }

        const st = stateRef.current;

        // 1. Update arrival / movement state
        if (st.phase === "driving") {
          st.phaseTime += dt;
          const t = Math.min(1, st.phaseTime / DRIVE_DURATION);
          // Smooth deceleration as the car arrives at the clearing
          const eased = 1 - Math.pow(1 - t, 2.3);
          const prevX = st.carX;
          st.carX = CAR_START_X + (CAR_PARK_X - CAR_START_X) * eased;
          const speedRatio = Math.max(0.15, (st.carX - prevX) / Math.max(dt * 300, 0.001));
          st.driveFrameTime += dt * (4 + speedRatio * 5.5);

          st.dustCooldown -= dt;
          if (t < 0.9 && st.dustCooldown <= 0) {
            st.dustCooldown = 0.09;
            st.dust.push({
              x: st.carX - 58,
              y: st.carY - 6 + (Math.random() - 0.5) * 10,
              vx: -28 - Math.random() * 24,
              vy: -12 - Math.random() * 14,
              radius: 5 + Math.random() * 5,
              life: 0,
              maxLife: 0.55,
            });
          }

          if (t >= 1) {
            st.carX = CAR_PARK_X;
            st.phase = "exiting";
            st.phaseTime = 0;
            st.exitFrameIdx = 0;
            st.exitFrameElapsed = 0;
            setPhase("exiting");
          }
        } else if (st.phase === "exiting") {
          st.phaseTime += dt;
          st.exitFrameElapsed += dt;
          const currentDur = EXIT_FRAME_DURATIONS[st.exitFrameIdx];
          if (st.exitFrameElapsed >= currentDur) {
            st.exitFrameElapsed -= currentDur;
            if (st.exitFrameIdx < EXIT_FRAME_DURATIONS.length - 1) {
              st.exitFrameIdx += 1;
            } else {
              st.phase = "gesturing";
              st.phaseTime = 0;
              st.playerX = CAR_PARK_X + PLAYER_EXIT_OFFSET_X;
              st.playerY = CAR_Y + PLAYER_EXIT_OFFSET_Y;
              st.playerDir = "down";
              st.playerMoving = false;
              st.playerWalkTime = 0;
              st.waveTimer = 1.4;
              setPhase("gesturing");
            }
          }
        } else if (st.phase === "gesturing") {
          st.phaseTime += dt;
          st.playerWalkTime += dt;
          st.waveTimer = Math.max(0, st.waveTimer - dt);
          if (st.waveTimer <= 0) {
            st.phase = "dialogue";
            st.phaseTime = 0;
            dialogueIndexRef.current = 0;
            setDialogueIndex(0);
            setPhase("dialogue");
          }
        } else if (st.phase === "dialogue") {
          st.playerMoving = false;
          st.playerWalkTime += dt;
        } else if (activeMemoryRef.current !== null) {
          st.playerMoving = false;
          st.playerWalkTime += dt;
        } else {
          // Exploring the plain map on foot
          const keys = keysRef.current;
          let ix = 0;
          let iy = 0;

          if (keys["arrowleft"] || keys["a"]) ix -= 1;
          if (keys["arrowright"] || keys["d"]) ix += 1;
          if (keys["arrowup"] || keys["w"]) iy -= 1;
          if (keys["arrowdown"] || keys["s"]) iy += 1;

          if (ix === 0 && iy === 0 && joystickVecRef.current.active) {
            ix = joystickVecRef.current.x;
            iy = joystickVecRef.current.y;
          }

          const mag = Math.hypot(ix, iy);
          if (mag > 0.05) {
            if (mag > 1) {
              ix /= mag;
              iy /= mag;
            }
            const onStairsNow = isOnAnyStaircase(st.playerX, st.playerY);
            const inPuddleNow = isInPuddle(st.playerX, st.playerY);
            const moveSpeed = onStairsNow ? PLAYER_SPEED * 0.84 : PLAYER_SPEED;
            const nextX = Math.max(
              70,
              Math.min(WORLD_WIDTH - 70, st.playerX + ix * moveSpeed * dt)
            );
            const nextY = Math.max(
              90,
              Math.min(WORLD_HEIGHT - 60, st.playerY + iy * moveSpeed * dt)
            );

            if (!collidesAt(nextX, nextY)) {
              st.playerX = nextX;
              st.playerY = nextY;
            } else {
              // Allow sliding along X or Y around obstacles
              if (!collidesAt(nextX, st.playerY)) {
                st.playerX = nextX;
              } else if (!collidesAt(st.playerX, nextY)) {
                st.playerY = nextY;
              }
            }

            st.dustCooldown -= dt;
            if (inPuddleNow && st.dustCooldown <= 0) {
              st.dustCooldown = 0.14;
              st.weatherParticles.push({
                x: st.playerX + (Math.random() - 0.5) * 10,
                y: st.playerY - 2,
                vx: 0,
                vy: 0,
                size: 6,
                rot: 0,
                vRot: 0,
                alpha: 0.65,
                kind: "ripple",
                life: 0,
                maxLife: 0.55,
              });
            }

            st.playerDir =
              Math.abs(ix) > Math.abs(iy)
                ? ix < 0
                  ? "left"
                  : "right"
                : iy < 0
                  ? "up"
                  : "down";
            st.playerMoving = true;
            st.playerWalkTime += dt;
            st.waveTimer = 0;

            const lastTrailPt = st.playerTrail[st.playerTrail.length - 1];
            if (
              !lastTrailPt ||
              Math.hypot(st.playerX - lastTrailPt.x, st.playerY - lastTrailPt.y) >= 18
            ) {
              st.playerTrail.push({ x: st.playerX, y: st.playerY });
              if (st.playerTrail.length > 28) {
                st.playerTrail.shift();
              }
            }
          } else {
            st.playerMoving = false;
            st.playerWalkTime += dt;
            if (st.waveTimer > 0) {
              st.waveTimer = Math.max(0, st.waveTimer - dt);
            }
          }

          // Auto dynamic weather progression
          st.weatherTimer += dt;
          if (st.weatherTimer >= 36) {
            st.weatherTimer = 0;
            const idx = WEATHER_ORDER.indexOf(weatherRef.current);
            weatherRef.current = WEATHER_ORDER[(idx + 1) % WEATHER_ORDER.length];
          }
        }

        // Update companion dogs: wait sleeping at Lane 1 -> wake up -> cheerful greet -> follow Blair
        const lane1 = MEMORY_LANES[0];
        const canWakeOrFollow =
          st.phase === "exploring" && activeMemoryRef.current === null;
        const playerNearLane1 =
          canWakeOrFollow &&
          Math.hypot(st.playerX - lane1.x, st.playerY - lane1.y) <
            LANE_1_WAKE_RADIUS;

        for (let di = 0; di < st.dogs.length; di++) {
          const dog = st.dogs[di];
          dog.animTime += dt;

          if (dog.mood === "sleeping") {
            dog.moving = false;
            if (playerNearLane1) {
              dog.mood = "woke-up";
              dog.moodTimer = di === 0 ? 0.92 : 1.12;
              dog.animTime = 0;
              dog.dir = "down";
            }
          } else if (dog.mood === "woke-up") {
            dog.moving = false;
            dog.moodTimer -= dt;
            if (dog.moodTimer <= 0) {
              dog.mood = "playing-cheerful";
              dog.moodTimer = 2.25;
              dog.animTime = 0;
            }
          } else if (dog.mood === "playing-cheerful") {
            dog.moving = false;
            dog.moodTimer -= dt;
            const playerWalkedAway =
              canWakeOrFollow &&
              Math.hypot(st.playerX - dog.x, st.playerY - dog.y) > 310;
            if (dog.moodTimer <= 0 || playerWalkedAway) {
              dog.mood = "following";
              dog.animTime = 0;
            }
          } else if (dog.mood === "following") {
            if (!canWakeOrFollow) {
              dog.moving = false;
              continue;
            }

            const trail = st.playerTrail;
            const targetIdx = Math.max(0, trail.length - 1 - dog.trailLagIdx);
            const breadcrumb = trail[targetIdx] ?? {
              x: st.playerX,
              y: st.playerY,
            };

            const onBridgeOrStairs =
              isOnAnyBridge(breadcrumb.x, breadcrumb.y) ||
              isOnAnyStaircase(breadcrumb.x, breadcrumb.y) ||
              isOnAnyBridge(st.playerX, st.playerY) ||
              isOnAnyStaircase(st.playerX, st.playerY);

            let tx = breadcrumb.x;
            let ty = breadcrumb.y;
            if (!onBridgeOrStairs) {
              const candX = breadcrumb.x + dog.sideOffsetX;
              const candY = breadcrumb.y + dog.sideOffsetY;
              if (!collidesAt(candX, candY)) {
                tx = candX;
                ty = candY;
              }
            }

            const dx = tx - dog.x;
            const dy = ty - dog.y;
            const distToTarget = Math.hypot(dx, dy);
            const distToPlayer = Math.hypot(st.playerX - dog.x, st.playerY - dog.y);
            const minDogSpacing = dog.id === "dog1" ? 56 : 78;

            const shouldMove =
              distToTarget > 16 &&
              (distToPlayer > minDogSpacing || distToTarget > 95);

            if (shouldMove) {
              const nx = dx / distToTarget;
              const ny = dy / distToTarget;
              const onStairsDog = isOnAnyStaircase(dog.x, dog.y);
              const baseDogSpeed =
                distToTarget > 200 ? PLAYER_SPEED * 1.15 : PLAYER_SPEED * 0.94;
              const dogSpeed = onStairsDog ? baseDogSpeed * 0.85 : baseDogSpeed;
              const stepDist = Math.min(distToTarget, dogSpeed * dt);
              const nextX = Math.max(
                70,
                Math.min(WORLD_WIDTH - 70, dog.x + nx * stepDist)
              );
              const nextY = Math.max(
                90,
                Math.min(WORLD_HEIGHT - 60, dog.y + ny * stepDist)
              );

              if (!collidesAt(nextX, nextY)) {
                dog.x = nextX;
                dog.y = nextY;
              } else if (!collidesAt(nextX, dog.y)) {
                dog.x = nextX;
              } else if (!collidesAt(dog.x, nextY)) {
                dog.y = nextY;
              } else {
                // Step smoothly toward pure player trail breadcrumb if side offset collided
                const bdx = breadcrumb.x - dog.x;
                const bdy = breadcrumb.y - dog.y;
                const bdist = Math.hypot(bdx, bdy);
                if (bdist > 2) {
                  const bx = dog.x + (bdx / bdist) * Math.min(bdist, dogSpeed * dt);
                  const by = dog.y + (bdy / bdist) * Math.min(bdist, dogSpeed * dt);
                  if (!collidesAt(bx, by)) {
                    dog.x = bx;
                    dog.y = by;
                  }
                }
              }

              dog.dir =
                Math.abs(nx) > Math.abs(ny)
                  ? nx < 0
                    ? "left"
                    : "right"
                  : ny < 0
                    ? "up"
                    : "down";
              dog.moving = true;
            } else {
              dog.moving = false;
              const lookDx = st.playerX - dog.x;
              const lookDy = st.playerY - dog.y;
              if (Math.hypot(lookDx, lookDy) > 10) {
                dog.dir =
                  Math.abs(lookDx) > Math.abs(lookDy)
                    ? lookDx < 0
                      ? "left"
                      : "right"
                    : lookDy < 0
                      ? "up"
                      : "down";
              }
            }
          }
        }

        // Update dust particles
        st.dust = st.dust.filter((pt) => {
          pt.life += dt;
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.radius += 12 * dt;
          return pt.life < pt.maxLife;
        });

        // Update dynamic weather particles
        const camLeftEst = st.cameraX - viewW / 2;
        const camTopEst = st.cameraY - viewH / 2;
        const currW = weatherRef.current;
        st.weatherCooldown -= dt;
        if (st.weatherCooldown <= 0) {
          if (currW === "rain") {
            st.weatherCooldown = 0.03;
            for (let k = 0; k < 2; k++) {
              st.weatherParticles.push({
                x: camLeftEst + Math.random() * (viewW + 140),
                y: camTopEst - 20,
                vx: -110,
                vy: 560 + Math.random() * 140,
                size: 16 + Math.random() * 10,
                rot: 0,
                vRot: 0,
                alpha: 0.48,
                kind: "rain",
                life: 0,
                maxLife: 1.4,
              });
            }
            if (Math.random() < 0.45) {
              st.weatherParticles.push({
                x: camLeftEst + Math.random() * viewW,
                y: camTopEst + Math.random() * viewH,
                vx: 0,
                vy: 0,
                size: 3,
                rot: 0,
                vRot: 0,
                alpha: 0.4,
                kind: "ripple",
                life: 0,
                maxLife: 0.45,
              });
            }
          } else if (currW === "breezy") {
            st.weatherCooldown = 0.24;
            st.weatherParticles.push({
              x: camLeftEst - 20,
              y: camTopEst + Math.random() * viewH,
              vx: 140 + Math.random() * 80,
              vy: 30 + (Math.random() - 0.5) * 45,
              size: 7 + Math.random() * 4,
              rot: Math.random() * Math.PI * 2,
              vRot: (Math.random() - 0.5) * 5,
              alpha: 0.75,
              kind: "leaf",
              life: 0,
              maxLife: 4.2,
            });
          } else if (currW === "mist") {
            st.weatherCooldown = 0.65;
            st.weatherParticles.push({
              x: camLeftEst - 120,
              y: camTopEst + Math.random() * viewH,
              vx: 34 + Math.random() * 20,
              vy: (Math.random() - 0.5) * 8,
              size: 120 + Math.random() * 90,
              rot: 0,
              vRot: 0,
              alpha: 0.14,
              kind: "mist",
              life: 0,
              maxLife: 7.0,
            });
          } else {
            // sunny / dusk drifting pollen & firefly motes
            st.weatherCooldown = 0.26;
            st.weatherParticles.push({
              x: camLeftEst + Math.random() * viewW,
              y: camTopEst + Math.random() * viewH,
              vx: 18 + (Math.random() - 0.5) * 24,
              vy: -16 + (Math.random() - 0.5) * 20,
              size: currW === "dusk" ? 3.5 : 2.5,
              rot: 0,
              vRot: 0,
              alpha: currW === "dusk" ? 0.72 : 0.45,
              kind: "mote",
              life: 0,
              maxLife: 3.4,
            });
          }
        }

        st.weatherParticles = st.weatherParticles.filter((wp) => {
          wp.life += dt;
          wp.x += wp.vx * dt;
          wp.y += wp.vy * dt;
          wp.rot += wp.vRot * dt;
          if (wp.kind === "ripple") wp.size += 28 * dt;
          return wp.life < wp.maxLife;
        });

        // Camera target tracks car during driving/exiting, then explorer
        const focusX =
          st.phase === "driving" || st.phase === "exiting" ? st.carX : st.playerX;
        const focusY =
          st.phase === "driving" || st.phase === "exiting" ? st.carY : st.playerY;
        const targetCamX = Math.max(
          viewW / 2,
          Math.min(WORLD_WIDTH - viewW / 2, focusX)
        );
        const targetCamY = Math.max(
          viewH / 2,
          Math.min(WORLD_HEIGHT - viewH / 2, focusY)
        );
        const lerp = 1 - Math.exp(-8 * dt);
        st.cameraX += (targetCamX - st.cameraX) * lerp;
        st.cameraY += (targetCamY - st.cameraY) * lerp;

        const camLeft = Math.round(st.cameraX - viewW / 2);
        const camTop = Math.round(st.cameraY - viewH / 2);

        // 2. Render frame
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          rafId = requestAnimationFrame(step);
          return;
        }

        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, viewW, viewH);

        const srcX = Math.max(0, Math.min(WORLD_WIDTH - viewW, camLeft));
        const srcY = Math.max(0, Math.min(WORLD_HEIGHT - viewH, camTop));
        const copyW = Math.min(viewW, WORLD_WIDTH - srcX);
        const copyH = Math.min(viewH, WORLD_HEIGHT - srcY);
        ctx.drawImage(terrainCanvas, srcX, srcY, copyW, copyH, 0, 0, copyW, copyH);

        ctx.translate(-camLeft, -camTop);

        // Animated flowing river shimmer ripples
        const tSec = now / 1000;
        const getRiverCenterX = (ry: number): number => {
          for (let i = 0; i < RIVER_POINTS.length - 1; i++) {
            const a = RIVER_POINTS[i];
            const b = RIVER_POINTS[i + 1];
            if (ry >= a.y && ry <= b.y) {
              const t = (ry - a.y) / Math.max(1, b.y - a.y);
              return a.x + (b.x - a.x) * t;
            }
          }
          return 1795;
        };

        ctx.save();
        ctx.strokeStyle = "rgba(220, 252, 248, 0.32)";
        ctx.lineWidth = 2.4;
        ctx.lineCap = "round";
        for (let i = 0; i < RIVER_POINTS.length - 1; i++) {
          const a = RIVER_POINTS[i];
          const b = RIVER_POINTS[i + 1];
          for (let k = 0; k < 3; k++) {
            const flow = ((tSec * 0.16 + k / 3 + i * 0.21) % 1);
            const rx = a.x + (b.x - a.x) * flow + Math.sin(tSec * 2 + k + i) * 14;
            const ry = a.y + (b.y - a.y) * flow;
            if (rx < camLeft - 80 || rx > camLeft + viewW + 80) continue;
            ctx.beginPath();
            ctx.moveTo(rx - 4, ry - 14);
            ctx.quadraticCurveTo(rx + 4, ry, rx - 2, ry + 14);
            ctx.stroke();
          }
        }

        // Swimming underwater fish inside the river
        for (const f of RIVER_FISH) {
          const ang = tSec * f.speed + f.phase;
          const fy = f.baseY + Math.sin(ang * 0.7) * f.ampY;
          const fx = getRiverCenterX(fy) + Math.sin(ang) * f.ampX;
          if (fx < camLeft - 60 || fx > camLeft + viewW + 60) continue;
          const vx = Math.cos(ang) * f.ampX * f.speed;
          const vy = Math.cos(ang * 0.7) * f.ampY * f.speed * 0.7;
          const heading = Math.atan2(vy, vx);
          const tailWag = Math.sin(tSec * 11 + f.phase) * 3.5;

          ctx.save();
          ctx.translate(fx, fy);
          ctx.rotate(heading);
          ctx.globalAlpha = 0.72;

          // Tail fin
          ctx.fillStyle = f.color;
          ctx.beginPath();
          ctx.moveTo(-f.size * 0.55, 0);
          ctx.lineTo(-f.size * 1.15, -f.size * 0.38 + tailWag);
          ctx.lineTo(-f.size * 1.15, f.size * 0.38 + tailWag);
          ctx.closePath();
          ctx.fill();

          // Sleek fish body
          ctx.beginPath();
          ctx.ellipse(0, 0, f.size * 0.72, f.size * 0.34, 0, 0, Math.PI * 2);
          ctx.fill();

          // Subtle sunlit dorsal highlight
          ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
          ctx.beginPath();
          ctx.ellipse(f.size * 0.15, -f.size * 0.09, f.size * 0.35, f.size * 0.12, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Submerged river rocks with animated water foam ripple rings
        for (let i = 0; i < RIVER_ROCKS.length; i++) {
          const rk = RIVER_ROCKS[i];
          if (
            rk.x < camLeft - 100 ||
            rk.x > camLeft + viewW + 100 ||
            rk.y < camTop - 100 ||
            rk.y > camTop + viewH + 100
          ) {
            continue;
          }
          const img = rockImgs[rk.rockIndex];
          const ripplePhase = (tSec * 0.75 + i * 0.37) % 1;
          const rippleR = 1 + ripplePhase * 0.34;
          const rippleAlpha = (1 - ripplePhase) * 0.42;

          ctx.strokeStyle = `rgba(225, 252, 248, ${rippleAlpha.toFixed(3)})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(
            rk.x,
            rk.y - 4,
            rk.width * 0.52 * rippleR,
            rk.height * 0.24 * rippleR,
            0,
            0,
            Math.PI * 2
          );
          ctx.stroke();

          if (img) {
            ctx.save();
            ctx.translate(rk.x, rk.y);
            if (rk.flip) ctx.scale(-1, 1);
            ctx.drawImage(img, -rk.width / 2, -rk.height + 6, rk.width, rk.height);
            ctx.restore();
          }

          // Waterline shimmer lapping over rock base
          ctx.fillStyle = "rgba(72, 188, 186, 0.35)";
          ctx.beginPath();
          ctx.ellipse(rk.x, rk.y - 2, rk.width * 0.45, rk.height * 0.14, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        // Swimming river alligators patrolling calm stretches
        for (const gator of RIVER_ALLIGATORS) {
          const ang = tSec * gator.speed + gator.phase;
          const gx = gator.baseX + Math.sin(ang) * gator.ampX;
          const gy = gator.baseY + Math.cos(ang * 0.8) * gator.ampY;
          if (gx < camLeft - 160 || gx > camLeft + viewW + 160) continue;

          const movingRight = Math.cos(ang) >= 0;
          const gImg = movingRight ? alligatorRightImg : alligatorLeftImg;
          const bob = Math.sin(tSec * 2.4 + gator.phase) * 2.5;

          if (gImg) {
            const gw = gImg.naturalWidth * gator.scale;
            const gh = gImg.naturalHeight * gator.scale;
            // Subtle ripple ring behind swimming alligator
            ctx.strokeStyle = "rgba(228, 252, 248, 0.35)";
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.ellipse(gx, gy + 4, gw * 0.46, gh * 0.24, 0, 0, Math.PI * 2);
            ctx.stroke();

            ctx.drawImage(gImg, gx - gw / 2, gy - gh / 2 + bob, gw, gh);
          }
        }

        // Animated waterfall falling foam streaks & plunge ripples
        if (
          WATERFALL_RECT.x > camLeft - 140 &&
          WATERFALL_RECT.x < camLeft + viewW + 140 &&
          WATERFALL_RECT.bottomY > camTop - 140 &&
          WATERFALL_RECT.topY < camTop + viewH + 140
        ) {
          for (let k = 0; k < 5; k++) {
            const fallProg = (tSec * 1.15 + k * 0.2) % 1;
            const fy =
              WATERFALL_RECT.topY +
              6 +
              fallProg * (WATERFALL_RECT.bottomY - WATERFALL_RECT.topY - 10);
            const fx = WATERFALL_RECT.x - 52 + k * 26 + Math.sin(tSec * 4 + k) * 3;
            ctx.strokeStyle = "rgba(244, 255, 255, 0.72)";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(fx, fy - 8);
            ctx.lineTo(fx, fy + 8);
            ctx.stroke();
          }
          const splashR = 0.7 + ((tSec * 0.85) % 0.5);
          ctx.strokeStyle = "rgba(235, 255, 255, 0.5)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(
            WATERFALL_RECT.x,
            WATERFALL_RECT.bottomY + 6,
            WATERFALL_RECT.halfW * splashR,
            18 * splashR,
            0,
            0,
            Math.PI * 2
          );
          ctx.stroke();
        }

        // Gentle animated shimmer rings on visible path puddles
        for (let i = 0; i < PATH_PUDDLES.length; i++) {
          const pd = PATH_PUDDLES[i];
          if (
            pd.x < camLeft - 100 ||
            pd.x > camLeft + viewW + 100 ||
            pd.y < camTop - 80 ||
            pd.y > camTop + viewH + 80
          ) {
            continue;
          }
          const rp = (tSec * 0.55 + i * 0.29) % 1;
          ctx.strokeStyle = `rgba(230, 252, 255, ${((1 - rp) * 0.36).toFixed(3)})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(pd.x, pd.y, pd.rx * (0.35 + rp * 0.45), pd.ry * (0.35 + rp * 0.45), pd.rot, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Gentle golden beacon rings at all 13 Memory Lane clearings
        const mlPulse = 0.45 + 0.2 * Math.sin(tSec * 2.4);
        ctx.strokeStyle = `rgba(242, 222, 155, ${mlPulse.toFixed(3)})`;
        ctx.lineWidth = 3;
        for (const lane of MEMORY_LANES) {
          if (
            lane.x < camLeft - 120 ||
            lane.x > camLeft + viewW + 120 ||
            lane.y < camTop - 80 ||
            lane.y > camTop + viewH + 80
          ) {
            continue;
          }
          ctx.beginPath();
          ctx.ellipse(lane.x, lane.y + 8, 92, 42, 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Wooden bridge lower deck layers (under player boots)
        if (bridgeDeckImg) {
          for (const br of BRIDGES) {
            ctx.drawImage(
              bridgeDeckImg,
              br.center.x - BRIDGE_DRAW_W / 2,
              br.center.y - BRIDGE_DRAW_H / 2,
              BRIDGE_DRAW_W,
              BRIDGE_DRAW_H
            );
          }
        }
        ctx.restore();

        // Dust & mud splash puffs
        for (const pt of st.dust) {
          const alpha = (1 - pt.life / pt.maxLife) * 0.5;
          ctx.fillStyle = pt.color ?? `rgba(232, 214, 178, ${alpha.toFixed(3)})`;
          ctx.save();
          if (pt.color) ctx.globalAlpha = Math.max(0, 1 - pt.life / pt.maxLife);
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        const drawParkedCar = () => {
          // Ground shadow under parked jeep
          ctx.fillStyle = "rgba(42, 54, 30, 0.22)";
          ctx.beginPath();
          ctx.ellipse(st.carX + 4, st.carY - 6, 84, 22, 0, 0, Math.PI * 2);
          ctx.fill();

          if (parkedCarImg) {
            ctx.drawImage(
              parkedCarImg,
              st.carX - CAR_DRAW_SIZE / 2,
              st.carY - CAR_DRAW_SIZE * CAR_FOOT_ANCHOR_Y,
              CAR_DRAW_SIZE,
              CAR_DRAW_SIZE
            );
          }
        };

        const drawPlayer = () => {
          // Ground shadow under explorer
          ctx.fillStyle = "rgba(42, 54, 30, 0.2)";
          ctx.beginPath();
          ctx.ellipse(st.playerX, st.playerY - 2, 30, 10, 0, 0, Math.PI * 2);
          ctx.fill();

          const stepBob =
            st.playerMoving && isOnAnyStaircase(st.playerX, st.playerY)
              ? Math.abs(Math.sin(st.playerWalkTime * 12)) * 3.5
              : 0;
          const dx = st.playerX - PLAYER_DRAW_SIZE / 2;
          const dy = st.playerY - PLAYER_DRAW_SIZE * PLAYER_FOOT_ANCHOR_Y - stepBob;

          if (st.playerMoving && walkSheet) {
            const row = WALK_ROW_BY_DIR[st.playerDir];
            const col = Math.floor(st.playerWalkTime * 8) % 4;
            ctx.drawImage(
              walkSheet,
              col * PLAYER_TILE_SIZE,
              row * PLAYER_TILE_SIZE,
              PLAYER_TILE_SIZE,
              PLAYER_TILE_SIZE,
              dx,
              dy,
              PLAYER_DRAW_SIZE,
              PLAYER_DRAW_SIZE
            );
          } else if (actionsSheet && !st.playerMoving && st.playerDir === "down") {
            let col = 0;
            if (st.waveTimer > 0) {
              const waveSeq = [0, 2, 3, 2];
              col = waveSeq[Math.floor(st.playerWalkTime * 6) % waveSeq.length];
            } else {
              // Subtle idle blink
              const blinkCycle = st.playerWalkTime % 3.6;
              col = blinkCycle > 3.35 ? 1 : 0;
            }
            ctx.drawImage(
              actionsSheet,
              col * PLAYER_TILE_SIZE,
              0,
              PLAYER_TILE_SIZE,
              PLAYER_TILE_SIZE,
              dx,
              dy,
              PLAYER_DRAW_SIZE,
              PLAYER_DRAW_SIZE
            );
          } else if (walkSheet) {
            const row = WALK_ROW_BY_DIR[st.playerDir];
            ctx.drawImage(
              walkSheet,
              PLAYER_TILE_SIZE,
              row * PLAYER_TILE_SIZE,
              PLAYER_TILE_SIZE,
              PLAYER_TILE_SIZE,
              dx,
              dy,
              PLAYER_DRAW_SIZE,
              PLAYER_DRAW_SIZE
            );
          }
        };

        const drawCompanionDog = (dog: CompanionDogState) => {
          const sprites = dogSprites[dog.id];
          const isSleeping = dog.mood === "sleeping";
          const dogScale = dog.id === "dog2" ? 0.72 : 1;

          // Ground contact shadow
          ctx.fillStyle = "rgba(42, 54, 30, 0.2)";
          ctx.beginPath();
          ctx.ellipse(
            dog.x,
            dog.y - 2,
            (isSleeping ? 30 : 23) * dogScale,
            (isSleeping ? 10 : 8) * dogScale,
            0,
            0,
            Math.PI * 2
          );
          ctx.fill();

          if (dog.mood === "sleeping" && sprites.sleeping) {
            const drawSize = 78 * dogScale;
            const breath = Math.sin(dog.animTime * 2.2);
            ctx.save();
            ctx.translate(dog.x, dog.y - 2);
            ctx.scale(1 + breath * 0.025, 1 - breath * 0.03);
            ctx.drawImage(
              sprites.sleeping,
              -drawSize / 2,
              -drawSize * 0.78,
              drawSize,
              drawSize
            );
            ctx.restore();

            // Soft floating sleepy "z"
            const zPhase = (dog.animTime * 0.65) % 1;
            ctx.save();
            ctx.globalAlpha = Math.sin(zPhase * Math.PI) * 0.75;
            ctx.font = "bold 12px sans-serif";
            ctx.fillStyle = "#faf8f2";
            ctx.strokeStyle = "#362210";
            ctx.lineWidth = 2.5;
            const zx = dog.x + 14 * dogScale + Math.sin(zPhase * 5) * 3;
            const zy = dog.y - 46 * dogScale - zPhase * 16;
            ctx.strokeText("z", zx, zy);
            ctx.fillText("z", zx, zy);
            ctx.restore();
            return;
          }

          if (dog.mood === "woke-up" && sprites.wokeUp) {
            const drawSize = 80 * dogScale;
            const pop =
              dog.animTime < 0.28
                ? Math.sin((dog.animTime / 0.28) * Math.PI) * 8
                : 0;
            ctx.drawImage(
              sprites.wokeUp,
              dog.x - drawSize / 2,
              dog.y - drawSize * 0.88 - pop,
              drawSize,
              drawSize
            );

            if (dog.animTime < 0.75) {
              ctx.save();
              const bubbleAlpha = Math.min(1, (0.75 - dog.animTime) * 3);
              ctx.globalAlpha = bubbleAlpha;
              ctx.fillStyle = "#faf8f2";
              ctx.strokeStyle = "#362210";
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.arc(dog.x, dog.y - 82 * dogScale - pop, 10, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
              ctx.fillStyle = "#d96b27";
              ctx.font = "bold 13px sans-serif";
              ctx.textAlign = "center";
              ctx.textBaseline = "middle";
              ctx.fillText("!", dog.x, dog.y - 81 * dogScale - pop);
              ctx.restore();
            }
            return;
          }

          if (dog.mood === "playing-cheerful" && sprites.playingCheerful) {
            const drawSize = 84 * dogScale;
            const hop = Math.abs(Math.sin(dog.animTime * 9)) * 9;
            const tilt = Math.sin(dog.animTime * 11) * 0.055;
            ctx.save();
            ctx.translate(dog.x, dog.y - hop);
            ctx.rotate(tilt);
            ctx.drawImage(
              sprites.playingCheerful,
              -drawSize / 2,
              -drawSize * 0.86,
              drawSize,
              drawSize
            );
            ctx.restore();

            // Cute joyful heart/sparkle pop
            const hPhase = (dog.animTime * 0.9) % 1;
            ctx.save();
            ctx.globalAlpha = Math.sin(hPhase * Math.PI) * 0.9;
            ctx.fillStyle = "#e85c6b";
            ctx.font = "bold 13px sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(
              "♥",
              dog.x + (dog.id === "dog1" ? -16 : 14),
              dog.y - 74 * dogScale - hPhase * 18
            );
            ctx.restore();
            return;
          }

          // Following / Walking / Standing ready
          const stepBob =
            dog.moving && isOnAnyStaircase(dog.x, dog.y)
              ? Math.abs(Math.sin(dog.animTime * 12)) * 3
              : dog.moving
                ? Math.abs(Math.sin(dog.animTime * 10)) * 2
                : 0;

          if (!dog.moving && dog.dir === "down" && sprites.wokeUp) {
            const drawSize = 78 * dogScale;
            ctx.drawImage(
              sprites.wokeUp,
              dog.x - drawSize / 2,
              dog.y - drawSize * 0.88,
              drawSize,
              drawSize
            );
          } else if (sprites.walk) {
            const row = WALK_ROW_BY_DIR[dog.dir];
            const col = dog.moving ? Math.floor(dog.animTime * 9) % 4 : 0;
            const walkSize = DOG_WALK_DRAW_SIZE * dogScale;
            ctx.drawImage(
              sprites.walk,
              col * DOG_TILE_SIZE,
              row * DOG_TILE_SIZE,
              DOG_TILE_SIZE,
              DOG_TILE_SIZE,
              dog.x - walkSize / 2,
              dog.y - walkSize * DOG_WALK_FOOT_ANCHOR_Y - stepBob,
              walkSize,
              walkSize
            );
          }
        };

        const drawActiveCar = () => {
          ctx.fillStyle = "rgba(42, 54, 30, 0.22)";
          ctx.beginPath();
          ctx.ellipse(st.carX + 4, st.carY - 6, 84, 22, 0, 0, Math.PI * 2);
          ctx.fill();

          if (carSheet) {
            const row = st.phase === "driving" ? 0 : 1;
            const col =
              st.phase === "driving"
                ? Math.floor(st.driveFrameTime) % 4
                : st.exitFrameIdx;
            ctx.drawImage(
              carSheet,
              col * CAR_TILE_SIZE,
              row * CAR_TILE_SIZE,
              CAR_TILE_SIZE,
              CAR_TILE_SIZE,
              st.carX - CAR_DRAW_SIZE / 2,
              st.carY - CAR_DRAW_SIZE * CAR_FOOT_ANCHOR_Y,
              CAR_DRAW_SIZE,
              CAR_DRAW_SIZE
            );
          }
        };

        const drawTree = (tr: TreePlacement) => {
          const img = treeImgs[tr.treeIndex];
          if (!img) return;
          const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
          const drawH = tr.height;
          const drawW = drawH * aspect;

          // Soft canopy shadow on the grass
          ctx.fillStyle = "rgba(22, 34, 12, 0.26)";
          ctx.beginPath();
          ctx.ellipse(
            tr.x + 8,
            tr.y - 6,
            drawW * 0.34,
            drawH * 0.085,
            0,
            0,
            Math.PI * 2
          );
          ctx.fill();

          ctx.save();
          ctx.translate(tr.x, tr.y);
          if (tr.flip) ctx.scale(-1, 1);
          ctx.drawImage(img, -drawW / 2, -drawH + 6, drawW, drawH);
          ctx.restore();
        };

        const drawRock = (rk: RockPlacement) => {
          const img = rockImgs[rk.rockIndex];
          if (!img) return;

          // Subtle ground contact shadow under boulder
          ctx.fillStyle = "rgba(22, 34, 12, 0.25)";
          ctx.beginPath();
          ctx.ellipse(
            rk.x + 4,
            rk.y - 5,
            rk.width * 0.45,
            rk.height * 0.16,
            0,
            0,
            Math.PI * 2
          );
          ctx.fill();

          ctx.save();
          ctx.translate(rk.x, rk.y);
          if (rk.flip) ctx.scale(-1, 1);
          ctx.drawImage(img, -rk.width / 2, -rk.height + 6, rk.width, rk.height);
          ctx.restore();
        };

        const renderQueue: Array<{ y: number; draw: () => void }> = [];

        for (const tr of TREE_PLACEMENTS) {
          // Cull trees clearly outside the viewport
          if (
            tr.x < camLeft - 240 ||
            tr.x > camLeft + viewW + 240 ||
            tr.y < camTop - 80 ||
            tr.y > camTop + viewH + 360
          ) {
            continue;
          }
          renderQueue.push({ y: tr.y, draw: () => drawTree(tr) });
        }

        for (const rk of ROCK_PLACEMENTS) {
          if (
            rk.x < camLeft - 140 ||
            rk.x > camLeft + viewW + 140 ||
            rk.y < camTop - 60 ||
            rk.y > camTop + viewH + 140
          ) {
            continue;
          }
          renderQueue.push({ y: rk.y, draw: () => drawRock(rk) });
        }

        // Direction signpost at start of east pathwalk
        if (memorySignImg) {
          renderQueue.push({
            y: DIRECTION_SIGN.y,
            draw: () => {
              ctx.drawImage(
                memorySignImg,
                DIRECTION_SIGN.x - DIRECTION_SIGN.height / 2,
                DIRECTION_SIGN.y - DIRECTION_SIGN.height + 14,
                DIRECTION_SIGN.height,
                DIRECTION_SIGN.height
              );
            },
          });
        }

        // Direction signpost at north trail exit from Memory Lane 1
        if (memory2SignImg) {
          renderQueue.push({
            y: DIRECTION_SIGN_2.y,
            draw: () => {
              ctx.drawImage(
                memory2SignImg,
                DIRECTION_SIGN_2.x - DIRECTION_SIGN_2.height / 2,
                DIRECTION_SIGN_2.y - DIRECTION_SIGN_2.height + 14,
                DIRECTION_SIGN_2.height,
                DIRECTION_SIGN_2.height
              );
            },
          });
        }

        // Procedural wooden directional signposts at mid/late trail turns (zero new assets)
        for (const ps of PROCEDURAL_SIGNS) {
          if (
            ps.x < camLeft - 100 ||
            ps.x > camLeft + viewW + 100 ||
            ps.y < camTop - 100 ||
            ps.y > camTop + viewH + 140
          ) {
            continue;
          }
          renderQueue.push({
            y: ps.y,
            draw: () => {
              const sx = ps.x;
              const sy = ps.y;
              ctx.save();
              // Shadow & wooden post
              ctx.fillStyle = "rgba(24, 36, 14, 0.28)";
              ctx.beginPath();
              ctx.ellipse(sx, sy - 2, 22, 7, 0, 0, Math.PI * 2);
              ctx.fill();

              ctx.fillStyle = "#7c522d";
              ctx.strokeStyle = "#3c2613";
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.roundRect(sx - 5, sy - 68, 10, 68, 3);
              ctx.fill();
              ctx.stroke();

              // Wooden plaque
              ctx.fillStyle = "#c9985e";
              ctx.beginPath();
              ctx.roundRect(sx - 42, sy - 76, 84, 36, 6);
              ctx.fill();
              ctx.stroke();

              ctx.fillStyle = "#d9ab71";
              ctx.beginPath();
              ctx.roundRect(sx - 38, sy - 72, 76, 28, 4);
              ctx.fill();

              const arrow =
                ps.dir === "left"
                  ? "← "
                  : ps.dir === "right"
                    ? " →"
                    : ps.dir === "up"
                      ? " ↑"
                      : " ↓";
              const text = ps.dir === "left" ? `${arrow}${ps.label}` : `${ps.label}${arrow}`;
              ctx.fillStyle = "#3b2511";
              ctx.font = "bold 11px Georgia, serif";
              ctx.textAlign = "center";
              ctx.textBaseline = "middle";
              ctx.fillText(text, sx, sy - 58);
              ctx.restore();
            },
          });
        }

        // Draw procedural matching wooden info board for Memory Lanes 3..13
        const drawProceduralInfoBoard = (
          laneNumber: number,
          bx: number,
          by: number,
          bw: number,
          bh: number
        ) => {
          const station = MILESTONE_STATIONS[laneNumber - 1];
          const meta = LANE_MODAL_META[laneNumber - 1];
          const scale = bw / 220;
          ctx.save();
          ctx.translate(bx - bw / 2, by - bh + 14);
          ctx.scale(scale, scale);

          // Ground shadow
          ctx.fillStyle = "rgba(22, 34, 12, 0.3)";
          ctx.beginPath();
          ctx.ellipse(110, 198, 64, 13, 0, 0, Math.PI * 2);
          ctx.fill();

          // Twin wooden posts
          ctx.fillStyle = "#734b28";
          ctx.strokeStyle = "#3c2613";
          ctx.lineWidth = 3;
          for (const px of [48, 156]) {
            ctx.beginPath();
            ctx.roundRect(px, 128, 16, 70, 4);
            ctx.fill();
            ctx.stroke();
          }

          // Frame
          ctx.fillStyle = "#8b5d33";
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.roundRect(26, 34, 168, 122, 14);
          ctx.fill();
          ctx.stroke();

          // Roof cap
          ctx.fillStyle = "#a87646";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(18, 40);
          ctx.quadraticCurveTo(110, 16, 202, 40);
          ctx.lineTo(196, 52);
          ctx.quadraticCurveTo(110, 32, 24, 52);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Cream parchment panel
          ctx.fillStyle = "#fbf3df";
          ctx.strokeStyle = "#5b3d22";
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.roundRect(38, 52, 144, 94, 8);
          ctx.fill();
          ctx.stroke();

          // Brass rivets
          ctx.fillStyle = "#c99b42";
          for (const [rx, ry] of [
            [46, 60],
            [174, 60],
            [46, 138],
            [174, 138],
          ]) {
            ctx.beginPath();
            ctx.arc(rx, ry, 2.6, 0, Math.PI * 2);
            ctx.fill();
          }

          // Header & badge pill
          ctx.fillStyle = "#293b26";
          ctx.font = "bold 11.5px Georgia, serif";
          ctx.textAlign = "center";
          ctx.fillText(`MEMORY LANE ${laneNumber}`, 110, 68);

          ctx.fillStyle = "#e6c478";
          ctx.strokeStyle = "#9e7834";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.roundRect(49, 74, 122, 17, 8.5);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#3b2610";
          ctx.font = "bold 8.5px Georgia, serif";
          ctx.fillText(meta.badgeText.toUpperCase(), 110, 85.5);

          // Mini preview frame
          ctx.fillStyle = "#fffdf8";
          ctx.strokeStyle = "#b69864";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.roundRect(64, 96, 92, 42, 5);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = station.themeBg;
          ctx.beginPath();
          ctx.roundRect(69, 100, 82, 30, 3);
          ctx.fill();

          ctx.fillStyle = station.themeAccent;
          ctx.beginPath();
          ctx.arc(136, 109, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#7aa663";
          ctx.beginPath();
          ctx.moveTo(69, 130);
          ctx.quadraticCurveTo(92, 114, 114, 123);
          ctx.quadraticCurveTo(132, 115, 151, 125);
          ctx.lineTo(151, 130);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = "#755c37";
          ctx.font = "bold 6.2px sans-serif";
          ctx.fillText("TAP FOR MEMORY", 110, 136.5);

          ctx.restore();
        };

        // Stationary clickable Memory Lane Information Boards with animated glow & flying dots
        for (const board of INFO_BOARDS) {
          if (
            board.x < camLeft - 140 ||
            board.x > camLeft + viewW + 140 ||
            board.y < camTop - 100 ||
            board.y > camTop + viewH + 200
          ) {
            continue;
          }
          const boardImg =
            board.id === 1
              ? memoryInfoBoardImg
              : board.id === 2
                ? memoryInfoBoard2Img
                : null;
          renderQueue.push({
            y: board.y,
            draw: () => {
              const bx = board.x;
              const by = board.y;
              const bw = board.width;
              const bh = board.height;
              const glowPulse = 0.55 + 0.3 * Math.sin(tSec * 3.1 + board.id);
              const isHover = hoveringInfoBoardRef.current === board.id;

              ctx.save();
              const aura = ctx.createRadialGradient(
                bx,
                by - bh * 0.45,
                16,
                bx,
                by - bh * 0.45,
                isHover ? 105 : 88
              );
              aura.addColorStop(
                0,
                `rgba(255, 224, 128, ${(glowPulse * (isHover ? 0.68 : 0.48)).toFixed(3)})`
              );
              aura.addColorStop(1, "rgba(255, 224, 128, 0)");
              ctx.fillStyle = aura;
              ctx.beginPath();
              ctx.arc(bx, by - bh * 0.45, isHover ? 105 : 88, 0, Math.PI * 2);
              ctx.fill();

              ctx.shadowColor = isHover
                ? "rgba(255, 228, 128, 0.95)"
                : `rgba(250, 214, 110, ${(0.5 + 0.35 * Math.sin(tSec * 3.1 + board.id)).toFixed(2)})`;
              ctx.shadowBlur = isHover ? 22 : 14;
              if (boardImg) {
                ctx.drawImage(boardImg, bx - bw / 2, by - bh + 14, bw, bh);
              } else {
                drawProceduralInfoBoard(board.id, bx, by, bw, bh);
              }
              ctx.restore();

              for (let s = 0; s < 3; s++) {
                const sa = tSec * 1.8 + s * ((Math.PI * 2) / 3) + board.id;
                const sx = bx + Math.cos(sa) * 56;
                const sy = by - bh * 0.56 + Math.sin(sa * 1.4) * 22;
                const sr = 2.6 + Math.sin(tSec * 5 + s) * 1.1;
                ctx.fillStyle = "rgba(255, 245, 190, 0.92)";
                ctx.beginPath();
                ctx.arc(sx, sy, Math.max(1.2, sr), 0, Math.PI * 2);
                ctx.fill();
              }
            },
          });
        }

        // Wooden bridge front handrails (Y-sorted so player crosses behind front posts/rail)
        if (bridgeRailImg) {
          for (const br of BRIDGES) {
            renderQueue.push({
              y: br.center.y + 42,
              draw: () => {
                ctx.drawImage(
                  bridgeRailImg,
                  br.center.x - BRIDGE_DRAW_W / 2,
                  br.center.y - BRIDGE_DRAW_H / 2,
                  BRIDGE_DRAW_W,
                  BRIDGE_DRAW_H
                );
              },
            });
          }
        }

        if (st.phase === "driving" || st.phase === "exiting") {
          renderQueue.push({ y: st.carY, draw: drawActiveCar });
        } else {
          renderQueue.push({ y: st.carY, draw: drawParkedCar });
          renderQueue.push({ y: st.playerY, draw: drawPlayer });
        }

        for (const dog of st.dogs) {
          renderQueue.push({ y: dog.y, draw: () => drawCompanionDog(dog) });
        }

        renderQueue.sort((a, b) => a.y - b.y);
        for (const item of renderQueue) {
          item.draw();
        }

        // Dynamic Weather Particles (world space)
        for (const wp of st.weatherParticles) {
          const fade = Math.sin((wp.life / wp.maxLife) * Math.PI);
          ctx.save();
          ctx.globalAlpha = wp.alpha * Math.max(0.15, fade);
          if (wp.kind === "rain") {
            ctx.strokeStyle = "rgba(210, 238, 250, 0.85)";
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(wp.x, wp.y);
            ctx.lineTo(wp.x - 4, wp.y + wp.size);
            ctx.stroke();
          } else if (wp.kind === "ripple") {
            ctx.strokeStyle = "rgba(220, 245, 255, 0.7)";
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.ellipse(wp.x, wp.y, wp.size, wp.size * 0.45, 0, 0, Math.PI * 2);
            ctx.stroke();
          } else if (wp.kind === "leaf") {
            ctx.translate(wp.x, wp.y);
            ctx.rotate(wp.rot);
            ctx.fillStyle = "#7eb44e";
            ctx.beginPath();
            ctx.ellipse(0, 0, wp.size, wp.size * 0.48, 0, 0, Math.PI * 2);
            ctx.fill();
          } else if (wp.kind === "mist") {
            const mGrad = ctx.createRadialGradient(wp.x, wp.y, 10, wp.x, wp.y, wp.size);
            mGrad.addColorStop(0, "rgba(244, 248, 242, 0.35)");
            mGrad.addColorStop(1, "rgba(244, 248, 242, 0)");
            ctx.fillStyle = mGrad;
            ctx.beginPath();
            ctx.arc(wp.x, wp.y, wp.size, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = currW === "dusk" ? "#ffe38e" : "#fff9d4";
            ctx.beginPath();
            ctx.arc(wp.x, wp.y, wp.size, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        ctx.restore();

        // Screen-space atmospheric tint for Rain / Dusk / Mist
        if (currW === "rain") {
          ctx.fillStyle = "rgba(28, 48, 62, 0.16)";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        } else if (currW === "dusk") {
          ctx.fillStyle = "rgba(232, 136, 56, 0.14)";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        } else if (currW === "mist") {
          ctx.fillStyle = "rgba(228, 236, 224, 0.1)";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        rafId = requestAnimationFrame(step);
      };

      rafId = requestAnimationFrame(step);
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, []);

  const getHoveredBoard = (wx: number, wy: number): null | number => {
    for (const board of INFO_BOARDS) {
      const halfW = board.width * 0.54;
      if (
        wx >= board.x - halfW &&
        wx <= board.x + halfW &&
        wy >= board.y - board.height - 16 &&
        wy <= board.y + 18
      ) {
        return board.id;
      }
    }
    return null;
  };

  const updateJoystickFromClient = (clientX: number, clientY: number) => {
    const rawDx = clientX - joystickOriginRef.current.x;
    const rawDy = clientY - joystickOriginRef.current.y;
    const rangeRadius = 64;
    const knobMaxRadius = 38;
    const dist = Math.hypot(rawDx, rawDy);
    const clampedRange = Math.min(dist, rangeRadius);
    const angle = Math.atan2(rawDy, rawDx);
    const nx = dist > 0 ? Math.cos(angle) : 0;
    const ny = dist > 0 ? Math.sin(angle) : 0;
    const knobDist = (clampedRange / rangeRadius) * knobMaxRadius;
    const knobDx = nx * knobDist;
    const knobDy = ny * knobDist;

    if (clampedRange < 5) {
      joystickVecRef.current = { x: 0, y: 0, active: false };
    } else {
      joystickVecRef.current = {
        x: (nx * clampedRange) / rangeRadius,
        y: (ny * clampedRange) / rangeRadius,
        active: true,
      };
    }
    setJoystickUi({ active: true, dx: knobDx, dy: knobDy });
  };

  const resetControllerState = () => {
    joystickPointerIdRef.current = null;
    canvasDragOriginRef.current = null;
    joystickVecRef.current = { x: 0, y: 0, active: false };
    setJoystickUi({ active: false, dx: 0, dy: 0 });
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (
      canvasDragOriginRef.current &&
      canvasDragOriginRef.current.pointerId === e.pointerId
    ) {
      if (stateRef.current.phase !== "exploring" || activeMemoryRef.current !== null) {
        resetControllerState();
        return;
      }
      const dist = Math.hypot(
        e.clientX - joystickOriginRef.current.x,
        e.clientY - joystickOriginRef.current.y
      );
      if (dist >= 6) {
        canvasDragOriginRef.current.dragStarted = true;
      }
      updateJoystickFromClient(e.clientX, e.clientY);
      return;
    }

    if (stateRef.current.phase !== "exploring" || activeMemoryRef.current !== null) {
      if (hoveringInfoBoardRef.current !== null) {
        hoveringInfoBoardRef.current = null;
        setHoveringInfoBoard(null);
      }
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const wx = stateRef.current.cameraX - rect.width / 2 + (e.clientX - rect.left);
    const wy = stateRef.current.cameraY - rect.height / 2 + (e.clientY - rect.top);
    const over = getHoveredBoard(wx, wy);
    if (over !== hoveringInfoBoardRef.current) {
      hoveringInfoBoardRef.current = over;
      setHoveringInfoBoard(over);
    }
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (stateRef.current.phase !== "exploring" || activeMemoryRef.current !== null) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;
    const camLeft = stateRef.current.cameraX - rect.width / 2;
    const camTop = stateRef.current.cameraY - rect.height / 2;
    const wx = camLeft + clickX;
    const wy = camTop + clickY;

    const hitBoard = getHoveredBoard(wx, wy);
    e.currentTarget.setPointerCapture(e.pointerId);
    joystickPointerIdRef.current = e.pointerId;
    joystickOriginRef.current = { x: e.clientX, y: e.clientY };
    canvasDragOriginRef.current = {
      pointerId: e.pointerId,
      boardId: hitBoard,
      dragStarted: false,
    };
    setJoystickUi({ active: true, dx: 0, dy: 0 });
  };

  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = canvasDragOriginRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    const tappedBoard = !drag.dragStarted ? drag.boardId : null;
    resetControllerState();
    if (tappedBoard !== null) {
      setActiveMemory(tappedBoard);
    }
  };

  const handleJoystickDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (phase !== "exploring" || activeMemory !== null) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    canvasDragOriginRef.current = null;
    joystickPointerIdRef.current = e.pointerId;
    const rect = e.currentTarget.getBoundingClientRect();
    joystickOriginRef.current = {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
    updateJoystickFromClient(e.clientX, e.clientY);
  };

  const handleJoystickMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joystickPointerIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    updateJoystickFromClient(e.clientX, e.clientY);
  };

  const handleJoystickEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joystickPointerIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    resetControllerState();
  };

  const currentMemory =
    activeMemory !== null &&
    activeMemory >= 1 &&
    activeMemory <= MILESTONE_STATIONS.length
      ? {
          station: MILESTONE_STATIONS[activeMemory - 1],
          ...LANE_MODAL_META[activeMemory - 1],
        }
      : null;

  const isLastDialogue = dialogueIndex >= INTRO_DIALOGUE_LINES.length - 1;

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full overflow-hidden bg-[#5c6f33] select-none"
    >
      <canvas
        ref={canvasRef}
        onPointerMove={handleCanvasPointerMove}
        onPointerDown={handleCanvasPointerDown}
        onPointerUp={handleCanvasPointerUp}
        onPointerCancel={handleCanvasPointerUp}
        onLostPointerCapture={handleCanvasPointerUp}
        className={`block h-full w-full touch-none transition-[filter,transform] duration-500 ease-out ${
          hoveringInfoBoard ? "cursor-pointer" : "cursor-default"
        } ${
          phase === "dialogue"
            ? "scale-[1.02] brightness-[0.72] blur-[8px]"
            : "scale-100 brightness-100 blur-0"
        }`}
      />

      {/* Safari Expedition Loading Screen (smooth fade-out once map terrain settles) */}
      <div
        role={assetsReady ? undefined : "status"}
        aria-live="polite"
        aria-hidden={assetsReady}
        className={`absolute inset-0 z-50 flex items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_80%_75%_at_50%_42%,#3a502d_0%,#253721_55%,#172415_100%)] px-6 transition-opacity duration-500 ease-out ${
          assetsReady
            ? "pointer-events-none opacity-0"
            : "pointer-events-auto opacity-100"
        }`}
      >
        {/* Subtle botanical paper texture & warm clearing sunlight */}
        <div className="paper-grain pointer-events-none absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute top-[20%] left-1/2 h-[340px] w-[340px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(242,222,155,0.16)_0%,transparent_70%)] sm:h-[460px] sm:w-[460px]" />

        {/* Subtle corner watercolor foliage silhouettes */}
        <Image
          src="/assets/leaf2.webp"
          alt=""
          aria-hidden="true"
          width={784}
          height={1000}
          className="pointer-events-none absolute -top-16 -left-16 w-56 rotate-[135deg] opacity-22 blur-[1px] select-none sm:w-72"
        />
        <Image
          src="/assets/leaf10.webp"
          alt=""
          aria-hidden="true"
          width={808}
          height={1000}
          className="pointer-events-none absolute -right-16 -bottom-16 w-60 -rotate-[28deg] opacity-22 blur-[1px] select-none sm:w-76"
        />

        {/* Centered expedition card */}
        <div className="relative z-10 flex w-full max-w-[340px] flex-col items-center rounded-[24px] bg-[#1b2917]/65 px-7 py-8 text-center shadow-[0_24px_60px_rgba(8,14,6,0.55)] backdrop-blur-xl sm:max-w-[380px] sm:px-9 sm:py-9">
          {/* Compass emblem with subtle orbiting dotted trail ring */}
          <div className="relative mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-[#293b26]/75 shadow-[inset_0_2px_10px_rgba(0,0,0,0.35),0_8px_20px_rgba(8,14,6,0.4)]">
            <div className="pointer-events-none absolute inset-1.5 animate-[spin_22s_linear_infinite] rounded-full border border-dashed border-[#f2de9b]/45" />
            <Image
              src={SAFARI_UI_ASSETS.compassRose}
              alt=""
              aria-hidden="true"
              width={64}
              height={64}
              className="h-12 w-12 object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)]"
            />
          </div>

          <p className="text-[10px] font-medium tracking-[0.26em] text-[#f2de9b]/85 uppercase">
            Memory Lane Expedition
          </p>

          <h2 className="font-serif-display mt-1.5 text-xl font-semibold tracking-[0.06em] text-[#faf8f2] sm:text-2xl">
            Blair&apos;s Safari Map
          </h2>

          <p
            className="mt-2 text-xs leading-relaxed text-[#e9e3ce]/85 sm:text-sm"
            style={{ fontFamily: "system-ui, -apple-system, sans-serif" }}
          >
            Charting trails, bridges, and first-year memories...
          </p>

          {/* Progress bar synced to real asset loading */}
          <div className="mt-6 w-full">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#faf8f2]/15">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#c89f48] via-[#f2de9b] to-[#d9e59f] transition-[width] duration-200 ease-out"
                style={{ width: `${Math.max(8, loadProgress)}%` }}
              />
            </div>
            <p className="mt-2.5 text-[10px] font-medium tracking-[0.2em] text-[#faf8f2]/70 uppercase tabular-nums">
              {loadProgress >= 92 ? "Building terrain" : "Preparing trail"} &middot;{" "}
              {loadProgress}%
            </p>
          </div>
        </div>
      </div>

      {/* Small back button to return to the Invitation */}
      {phase !== "dialogue" && activeMemory === null && (
        <div className="pointer-events-none absolute top-4 left-4 z-20 pt-[env(safe-area-inset-top)] pl-[env(safe-area-inset-left)]">
          <Link
            href="/"
            className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-[#293b26]/20 bg-[#293b26]/90 px-3 py-1.5 text-[11px] font-semibold tracking-wider text-[#faf8f2] uppercase shadow-sm backdrop-blur-md transition hover:bg-[#293b26] active:scale-[0.98]"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-3.5 w-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M15 18l-6-6 6-6" />
            </svg>
            Invitation
          </Link>
        </div>
      )}

      {/* Blurred scrim + weathered wooden plank dialogue signage with Blair Ajax inside-left (overflowing above) */}
      {phase === "dialogue" && (
        <div
          onClick={advanceDialogue}
          role="button"
          tabIndex={0}
          aria-label="Advance narrative dialogue"
          className="absolute inset-0 z-30 flex cursor-pointer items-end justify-center bg-[#1c140c]/35 px-3 pt-28 pb-[max(84px,calc(env(safe-area-inset-bottom)+72px))] backdrop-blur-[6px] focus-visible:outline-none sm:px-8 sm:pb-[10vh]"
        >
          <div className="relative flex min-h-[178px] w-full max-w-[740px] items-center py-6 pr-7 pl-[144px] drop-shadow-[0_22px_36px_rgba(8,5,2,0.75)] sm:min-h-[224px] sm:py-8 sm:pr-11 sm:pl-[220px] md:pl-[252px]">
            {/* Cartoon wooden plank signage background */}
            <Image
              src={SAFARI_UI_ASSETS.woodenDialogueBoard}
              alt=""
              aria-hidden="true"
              width={740}
              height={230}
              priority
              className="pointer-events-none absolute inset-0 h-full w-full object-fill select-none"
            />

            {/* Character anchored inside left of wooden board, aligned cleanly with bottom edge */}
            <div className="pointer-events-none absolute bottom-[8.2%] -left-2 z-10 h-44 w-44 shrink-0 sm:-left-4 sm:h-60 sm:w-60 md:h-68 md:w-68">
              <div className="relative h-full w-full -scale-x-100 drop-shadow-[0_14px_24px_rgba(12,8,4,0.65)]">
                <Image
                  src={EXPLORER_SPRITE_SHEETS.blairPortrait}
                  alt="Blair Ajax"
                  width={512}
                  height={512}
                  priority
                  className={`absolute inset-0 h-full w-full object-contain object-bottom ${
                    isBlinking ? "opacity-0" : "opacity-100"
                  }`}
                />
                <Image
                  src={EXPLORER_SPRITE_SHEETS.blairPortraitBlink}
                  alt=""
                  aria-hidden="true"
                  width={512}
                  height={512}
                  priority
                  className={`absolute inset-0 h-full w-full object-contain object-bottom ${
                    isBlinking ? "opacity-100" : "opacity-0"
                  }`}
                />
              </div>
            </div>

            <div className="relative z-10 flex w-full flex-col justify-between gap-2.5">
              <div className="flex items-center justify-end gap-1.5" aria-hidden="true">
                {INTRO_DIALOGUE_LINES.map((_, idx) => (
                  <span
                    key={idx}
                    className={`h-1.5 rounded-full shadow-[0_1px_2px_rgba(18,9,2,0.75)] transition-all duration-200 ${
                      idx === dialogueIndex
                        ? "w-5 bg-white"
                        : idx < dialogueIndex
                          ? "w-1.5 bg-[#c7e695]"
                          : "w-1.5 bg-white/35"
                    }`}
                  />
                ))}
              </div>

              <p className="font-serif-display min-h-[3.5rem] text-sm leading-relaxed font-semibold tracking-[0.01em] text-white [text-shadow:0_2px_6px_rgba(24,12,4,0.9),0_1px_2px_rgba(24,12,4,0.95)] sm:text-[17px]">
                {INTRO_DIALOGUE_LINES[dialogueIndex]}
              </p>

              <div className="flex items-center justify-end gap-1.5 text-[11px] font-bold tracking-[0.16em] text-white/95 uppercase [text-shadow:0_1px_4px_rgba(24,12,4,0.95)]">
                <span>
                  {isLastDialogue ? "Tap to begin" : "Tap to continue"}
                </span>
                <span
                  aria-hidden="true"
                  className="inline-block animate-bounce text-xs"
                >
                  &#9662;
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Virtual Safari Joystick Controller (bottom-right corner while exploring) */}
      {phase === "exploring" && activeMemory === null && (
        <div className="pointer-events-none absolute right-5 bottom-5 z-20 pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] sm:right-6 sm:bottom-6">
          <div
            role="application"
            aria-label="Safari movement joystick"
            onPointerDown={handleJoystickDown}
            onPointerMove={handleJoystickMove}
            onPointerUp={handleJoystickEnd}
            onPointerCancel={handleJoystickEnd}
            onLostPointerCapture={handleJoystickEnd}
            className="pointer-events-auto relative flex h-28 w-28 cursor-grab touch-none items-center justify-center rounded-full border-2 border-[#f2de9b]/75 bg-[#293b26]/72 opacity-80 shadow-[0_12px_30px_rgba(16,24,12,0.48)] backdrop-blur-md transition-[border-color,box-shadow] select-none hover:border-[#f2de9b] active:cursor-grabbing"
          >
            {/* Inner guide ring */}
            <div className="pointer-events-none absolute inset-3 rounded-full border border-dashed border-[#faf8f2]/25" />

            {/* Subtle 4-way directional arrows */}
            <svg
              aria-hidden="true"
              viewBox="0 0 100 100"
              className="pointer-events-none absolute inset-0 h-full w-full text-[#faf8f2]/65"
            >
              <path d="M50 11 L44 19 H56 Z" fill="currentColor" />
              <path d="M50 89 L44 81 H56 Z" fill="currentColor" />
              <path d="M11 50 L19 44 V56 Z" fill="currentColor" />
              <path d="M89 50 L81 44 V56 Z" fill="currentColor" />
            </svg>

            {/* Movable joystick thumbstick knob */}
            <div
              className={`pointer-events-none h-12 w-12 rounded-full border-2 border-[#fff7dc] bg-gradient-to-b from-[#f9eac0] to-[#dfc174] shadow-[0_6px_14px_rgba(16,24,12,0.45)] ${
                joystickUi.active ? "" : "transition-transform duration-150 ease-out"
              }`}
              style={{
                transform: `translate3d(${joystickUi.dx}px, ${joystickUi.dy}px, 0)`,
              }}
            />
          </div>
        </div>
      )}

      {/* Memory Lane Modal — Safari Explorer's Paper Map Parchment */}
      {currentMemory && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={currentMemory.station.title}
          onClick={() => setActiveMemory(null)}
          className="absolute inset-0 z-40 flex items-center justify-center bg-[#141b0f]/68 p-3.5 backdrop-blur-sm sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="font-map relative flex max-h-[92%] w-full max-w-[440px] flex-col px-9 py-10 text-[#362210] drop-shadow-[0_24px_48px_rgba(8,6,2,0.72)] sm:px-11 sm:py-11"
          >
            {/* Weathered deckled paper map background */}
            <Image
              src={SAFARI_UI_ASSETS.parchmentMap}
              alt=""
              aria-hidden="true"
              width={440}
              height={620}
              priority
              className="pointer-events-none absolute inset-0 h-full w-full object-fill select-none"
            />

            {/* Subtle watermarked compass rose on parchment */}
            <Image
              src={SAFARI_UI_ASSETS.compassRose}
              alt=""
              aria-hidden="true"
              width={120}
              height={120}
              className="pointer-events-none absolute right-8 bottom-12 h-20 w-20 object-contain opacity-20 select-none sm:h-24 sm:w-24"
            />

            {/* Map Content Layer */}
            <div className="relative z-10 flex min-h-0 flex-1 flex-col">
              {/* Header */}
              <div className="flex items-start justify-between gap-2 border-b border-dashed border-[#8a6234]/55 pb-3">
                <div>
                  <p className="text-[11px] tracking-[0.16em] text-[#7a4b22] uppercase italic">
                    Expedition Log &middot; Memory {currentMemory.roman}
                  </p>
                  <p className="mt-0.5 text-xs tracking-[0.1em] text-[#9b3f2b] uppercase">
                    {currentMemory.dateHeadline}
                  </p>
                  <h2 className="font-serif-display mt-1 text-lg leading-snug font-bold text-[#332010] sm:text-xl">
                    {currentMemory.station.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveMemory(null)}
                  aria-label="Close memory map"
                  className="font-serif-display flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-[#7d562d] bg-[#ebd39d] text-base font-bold text-[#3a220e] shadow-xs transition-colors hover:bg-[#e1c07d]"
                >
                  &times;
                </button>
              </div>

              {/* Taped Keepsake Photo Scrapbook & Journal Note */}
              <div className="mt-4 overflow-y-auto pr-0.5">
                <div className="relative mx-auto mt-1 max-w-[330px] -rotate-[1.1deg] border border-[#9d7544]/75 bg-[#fbf3df] p-2.5 shadow-[0_8px_18px_rgba(46,28,12,0.22)]">
                  {/* Decorative masking tape strips at top corners */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-2.5 left-4 h-4 w-12 -rotate-12 border border-[#b59760]/60 bg-[#e5d4a6]/85 shadow-2xs"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-2.5 right-4 h-4 w-12 rotate-12 border border-[#b59760]/60 bg-[#e5d4a6]/85 shadow-2xs"
                  />

                  <div
                    className="relative flex aspect-[4/3] w-full flex-col items-center justify-center overflow-hidden border border-[#8e6739]/45 px-4 py-3 text-center"
                    style={{
                      background: `radial-gradient(circle at 50% 38%, #fdf7e6 0%, #ebd4a6 100%)`,
                    }}
                  >
                    {currentMemory.station.photoSrc ? (
                      <Image
                        src={currentMemory.station.photoSrc}
                        alt={currentMemory.station.title}
                        width={640}
                        height={480}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <>
                        <div className="mb-1.5 border border-dashed border-[#8a5d2e]/70 bg-[#f6e6c1]/85 px-2.5 py-0.5 text-[11px] tracking-[0.12em] text-[#5b3818] uppercase">
                          {currentMemory.badgeText}
                        </div>
                        <div className="relative flex h-[54%] items-center justify-center">
                          <Image
                            src={currentMemory.station.partnerSrc}
                            alt={currentMemory.station.partnerName}
                            width={160}
                            height={160}
                            className="h-full w-auto object-contain drop-shadow-[0_6px_12px_rgba(32,40,26,0.18)]"
                          />
                        </div>
                        <p className="mt-1.5 text-[11px] tracking-[0.06em] text-[#6b4825] italic">
                          {currentMemory.station.keepsakeIcon} {currentMemory.keepsakeLabel}
                        </p>
                      </>
                    )}
                  </div>
                </div>

                <p className="font-hand mt-4 px-2 text-center text-base leading-relaxed text-[#3a2310]">
                  {currentMemory.station.monthLabel} &mdash; {currentMemory.station.caption}
                </p>
              </div>

              {/* Footer with wax seal accent & Continue Expedition button */}
              <div className="mt-4 flex items-center justify-between gap-3 border-t border-dashed border-[#8a6234]/50 pt-3">
                <div
                  aria-hidden="true"
                  className="font-serif-display flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#6e2116] bg-[radial-gradient(circle_at_35%_35%,#c7503d_0%,#8f2c1d_75%)] text-xs font-bold text-[#f9e5c0] shadow-sm"
                >
                  {currentMemory.roman}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveMemory(null)}
                  className="font-serif-display cursor-pointer border-2 border-[#3b220d] bg-[#6e4521] px-5 py-2 text-xs font-bold tracking-[0.12em] text-[#fbf1d6] uppercase shadow-[0_3px_0_#3b220d] transition-transform hover:bg-[#7d4f27] active:translate-y-0.5 active:shadow-[0_1px_0_#3b220d]"
                >
                  Continue Expedition
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
