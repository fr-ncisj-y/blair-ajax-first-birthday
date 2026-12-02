"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { EXPLORER_SPRITE_SHEETS } from "@/data/assets";
import type { InvitationConfig } from "@/data/invitation";
import { MILESTONE_STATIONS, type MilestoneStation } from "@/data/milestones";
import { MilestoneModal } from "./MilestoneModal";
import {
  CENTER_LOG_PASSAGE,
  CLEARABLE_VINES,
  COLLECTIBLE_TREATS,
  CROC_BRIDGE,
  CROC_RIVER_POINTS,
  FOLIAGE_PROPS,
  getTrailheadMessage,
  KEEPSAKE_SPOTS,
  LANDMARKS,
  MAIN_RIVER_POINTS,
  MUD_PLANK_CROSSING,
  MUD_PUDDLES,
  PLAYER_START,
  RAVINE_BRIDGE,
  RAVINE_GORGE,
  RIVER_HALF_WIDTH,
  STEPPING_ISLANDS,
  SUMMIT_COMPANIONS,
  SUMMIT_SOUTH_CLIFF,
  TALL_GRASS_PATCHES,
  TRAIL_PATHS,
  UPPER_ROPE_BRIDGE,
  WILDFLOWERS,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  type ClearableVine,
  type KeepsakeSpot,
  type LandmarkProp,
  type Point,
  type RectZone,
} from "./worldData";

type Direction = "down" | "left" | "right" | "up";
type PlayerAction = "none" | "wave" | "inspect" | "crouch" | "celebrate";

interface ToastMessage {
  title: string;
  body: string;
}

interface NearbyTarget {
  type: "station" | "vine" | "keepsake" | "landmark" | "ravine-lock" | "flower";
  id: string;
  label: string;
  station?: MilestoneStation;
  vine?: ClearableVine;
  keepsake?: KeepsakeSpot;
  landmark?: LandmarkProp;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface Butterfly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  phase: number;
}

interface SafariAdventureGameProps {
  config: InvitationConfig;
  isMuted: boolean;
  onExit: () => void;
}

const TILE_SIZE = 256;
const PLAYER_DRAW_SIZE = 98;
const PLAYER_FOOT_ANCHOR_Y = 244 / 256;
const PLAYER_RADIUS = 17;
const WALK_SPEED = 230;
const SPRINT_SPEED = 315;
const INTERACT_RADIUS = 96;

const WALK_ROW_BY_DIR: Record<Direction, number> = {
  down: 0,
  left: 1,
  right: 2,
  up: 3,
};

const PRE_BIRTHDAY_IDS = MILESTONE_STATIONS.slice(0, 12).map((s) => s.id);

const EXTRA_LANDMARK_SRCS = [
  "/assets/landmarks/rope-bridge.webp",
  "/assets/landmarks/crocodiles.webp",
  "/assets/landmarks/compass-rose.webp",
];

function distSq(ax: number, ay: number, bx: number, by: number): number {
  const dx = ax - bx;
  const dy = ay - by;
  return dx * dx + dy * dy;
}

function pointToSegmentDistSq(p: Point, a: Point, b: Point): number {
  const vx = b.x - a.x;
  const vy = b.y - a.y;
  const lenSq = vx * vx + vy * vy;
  if (lenSq === 0) return distSq(p.x, p.y, a.x, a.y);
  let t = ((p.x - a.x) * vx + (p.y - a.y) * vy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  return distSq(p.x, p.y, a.x + t * vx, a.y + t * vy);
}

function insideRect(x: number, y: number, r: RectZone): boolean {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function circleIntersectsRect(
  cx: number,
  cy: number,
  cr: number,
  r: RectZone
): boolean {
  const closestX = Math.max(r.x, Math.min(cx, r.x + r.w));
  const closestY = Math.max(r.y, Math.min(cy, r.y + r.h));
  return distSq(cx, cy, closestX, closestY) < cr * cr;
}

function isOnSteppingIsland(x: number, y: number): boolean {
  for (const isl of STEPPING_ISLANDS) {
    const nx = (x - isl.x) / (isl.rx + 6);
    const ny = (y - isl.y) / (isl.ry + 6);
    if (nx * nx + ny * ny <= 1) return true;
  }
  return false;
}

function isBlockedByWaterOrRavine(
  x: number,
  y: number,
  summitUnlocked: boolean
): boolean {
  const p = { x, y };
  const limitSq = (RIVER_HALF_WIDTH + 2) * (RIVER_HALF_WIDTH + 2);

  // 1. Lower-left Croc River
  if (!insideRect(x, y, CROC_BRIDGE)) {
    for (let i = 0; i < CROC_RIVER_POINTS.length - 1; i++) {
      if (
        pointToSegmentDistSq(p, CROC_RIVER_POINTS[i], CROC_RIVER_POINTS[i + 1]) <
        limitSq
      ) {
        return true;
      }
    }
  }

  // 2. Central-to-East Waterfall River
  const onMainCrossing =
    insideRect(x, y, UPPER_ROPE_BRIDGE) ||
    insideRect(x, y, CENTER_LOG_PASSAGE) ||
    isOnSteppingIsland(x, y);
  if (!onMainCrossing) {
    for (let i = 0; i < MAIN_RIVER_POINTS.length - 1; i++) {
      if (
        pointToSegmentDistSq(p, MAIN_RIVER_POINTS[i], MAIN_RIVER_POINTS[i + 1]) <
        limitSq
      ) {
        return true;
      }
    }
  }

  // 3. Upper-right Ravine Gorge & Southern Cliff Wall protecting Station #13 Golden Temple
  if (circleIntersectsRect(x, y, PLAYER_RADIUS, RAVINE_GORGE)) {
    if (!(summitUnlocked && insideRect(x, y, RAVINE_BRIDGE))) {
      return true;
    }
  }
  if (circleIntersectsRect(x, y, PLAYER_RADIUS, SUMMIT_SOUTH_CLIFF)) {
    return true;
  }

  return false;
}

function loadImg(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function playChime(isMuted: boolean, kind: "treat" | "station" | "unlock" | "party") {
  if (isMuted || typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes =
      kind === "treat"
        ? [523.25, 659.25]
        : kind === "station"
          ? [523.25, 659.25, 783.99]
          : kind === "unlock"
            ? [440, 554.37, 659.25, 880]
            : [523.25, 659.25, 783.99, 1046.5, 1318.5];
    const now = ctx.currentTime;
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + i * 0.07);
      gain.gain.setValueAtTime(0.001, now + i * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.08, now + i * 0.07 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.32);
    });
    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 1000);
  } catch {
    // Ignore audio context blocks
  }
}

function buildExpeditionTerrain(): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = WORLD_WIDTH;
  canvas.height = WORLD_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  // Storybook olive-sage & sunlit golden terrain gradient
  const bgGrad = ctx.createRadialGradient(
    WORLD_WIDTH * 0.52,
    WORLD_HEIGHT * 0.45,
    240,
    WORLD_WIDTH * 0.5,
    WORLD_HEIGHT * 0.5,
    1750
  );
  bgGrad.addColorStop(0, "#d9e4ab");
  bgGrad.addColorStop(0.55, "#c5d892");
  bgGrad.addColorStop(1, "#a7c174");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

  // Soft mossy meadow washes & cliff plateau highlights
  const washes: Array<[number, number, number, string]> = [
    [400, 2060, 340, "rgba(245, 228, 174, 0.35)"], // Base camp sunny clearing
    [450, 560, 320, "rgba(154, 212, 208, 0.28)"],  // Upper waterfall mist
    [1760, 580, 340, "rgba(148, 198, 126, 0.3)"],  // Bamboo grove lush green
    [2640, 440, 360, "rgba(250, 224, 146, 0.5)"],  // Golden Temple sunlit summit
    [2560, 1550, 320, "rgba(235, 226, 186, 0.28)"], // East ruins clearing
  ];
  for (const [x, y, r, color] of washes) {
    const g = ctx.createRadialGradient(x, y, 25, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sunlit Golden Temple Summit Cliff Edge
  ctx.fillStyle = "#b59d74";
  ctx.strokeStyle = "#6c593c";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(2395, 110, 520, 680, 48);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#e6d59d";
  ctx.beginPath();
  ctx.roundRect(2405, 116, 500, 610, 42);
  ctx.fill();

  // Deep Ravine Gorge (between #12 Bamboo Cliff and #13 Golden Temple Summit)
  const ravGrad = ctx.createLinearGradient(
    RAVINE_GORGE.x,
    0,
    RAVINE_GORGE.x + RAVINE_GORGE.w,
    0
  );
  ravGrad.addColorStop(0, "#7c6747");
  ravGrad.addColorStop(0.5, "#3a2e1f");
  ravGrad.addColorStop(1, "#7c6747");
  ctx.fillStyle = ravGrad;
  ctx.beginPath();
  ctx.roundRect(
    RAVINE_GORGE.x,
    RAVINE_GORGE.y,
    RAVINE_GORGE.w,
    RAVINE_GORGE.h,
    24
  );
  ctx.fill();
  ctx.strokeStyle = "#56452d";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Storybook grass blades & pebbles across the ground
  ctx.strokeStyle = "rgba(86, 120, 58, 0.34)";
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  for (let i = 0; i < 420; i++) {
    const gx = ((i * 467) % (WORLD_WIDTH - 220)) + 110;
    const gy = ((i * 631) % (WORLD_HEIGHT - 220)) + 110;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx - 4, gy - 8);
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx + 3, gy - 9);
    ctx.stroke();
  }

  // Tall grass patches
  for (const tg of TALL_GRASS_PATCHES) {
    ctx.fillStyle = "rgba(104, 146, 74, 0.28)";
    ctx.beginPath();
    ctx.arc(tg.x, tg.y, tg.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(66, 102, 46, 0.62)";
    ctx.lineWidth = 2.2;
    for (let k = 0; k < 20; k++) {
      const ang = k * 2.1;
      const dist = (k % 5) * (tg.r * 0.16) + 8;
      const bx = tg.x + Math.cos(ang) * dist;
      const by = tg.y + Math.sin(ang) * dist;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx - 4, by - 12);
      ctx.moveTo(bx + 3, by);
      ctx.lineTo(bx + 6, by - 11);
      ctx.stroke();
    }
  }

  // Textured sandy expedition trails + ink outline edge
  const strokeTrails = (width: number, color: string) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const path of TRAIL_PATHS) {
      ctx.beginPath();
      ctx.moveTo(path[0].x, path[0].y);
      for (let i = 1; i < path.length; i++) {
        ctx.lineTo(path[i].x, path[i].y);
      }
      ctx.stroke();
    }
  };
  strokeTrails(76, "rgba(128, 104, 68, 0.35)");
  strokeTrails(68, "#e6d4aa");
  strokeTrails(46, "#f1e3c2");

  // Stamp tiny alternating left/right explorer footprints along every trail!
  ctx.fillStyle = "rgba(138, 108, 72, 0.42)";
  let stepParity = 0;
  for (const path of TRAIL_PATHS) {
    for (let i = 0; i < path.length - 1; i++) {
      const a = path[i];
      const b = path[i + 1];
      const segLen = Math.hypot(b.x - a.x, b.y - a.y);
      const ang = Math.atan2(b.y - a.y, b.x - a.x);
      const perpX = -Math.sin(ang);
      const perpY = Math.cos(ang);
      for (let d = 24; d < segLen - 16; d += 34) {
        const px = a.x + Math.cos(ang) * d;
        const py = a.y + Math.sin(ang) * d;
        const side = stepParity % 2 === 0 ? 7 : -7;
        stepParity++;
        ctx.save();
        ctx.translate(px + perpX * side, py + perpY * side);
        ctx.rotate(ang);
        ctx.beginPath();
        ctx.ellipse(0, 0, 5.2, 3.1, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  // Mud Bog Plank Crossing (Station #2 area) & Mud Puddles
  for (const m of MUD_PUDDLES) {
    ctx.fillStyle = "rgba(92, 68, 42, 0.35)";
    ctx.beginPath();
    ctx.ellipse(m.x, m.y, m.rx + 8, m.ry + 6, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#8a6842";
    ctx.strokeStyle = "#5c4226";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(m.x, m.y, m.rx, m.ry, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  // Wooden planks laid across the Mud Bog Crossing
  for (const [px, py, rot] of [
    [MUD_PLANK_CROSSING.x - 36, MUD_PLANK_CROSSING.y + 8, -0.25],
    [MUD_PLANK_CROSSING.x + 8, MUD_PLANK_CROSSING.y - 6, 0.18],
    [MUD_PLANK_CROSSING.x + 42, MUD_PLANK_CROSSING.y + 10, -0.15],
  ] as const) {
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(rot);
    ctx.fillStyle = "#c9965b";
    ctx.strokeStyle = "#5c3f1e";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-34, -9, 68, 18, 3);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Rivers (Croc River + Main Waterfall River)
  const drawRiver = (pts: Point[]) => {
    const strokePts = (w: number, col: string) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.stroke();
    };
    strokePts(RIVER_HALF_WIDTH * 2 + 22, "#746244");
    strokePts(RIVER_HALF_WIDTH * 2 + 14, "#d2c79a");
    strokePts(RIVER_HALF_WIDTH * 2, "#63b7c4");
    strokePts(RIVER_HALF_WIDTH * 1.32, "#87d3dd");
  };
  drawRiver(CROC_RIVER_POINTS);
  drawRiver(MAIN_RIVER_POINTS);

  // Waterfall Splash Pools
  for (const [wx, wy, wr] of [
    [420, 625, 78],
    [1850, 1465, 74],
  ] as const) {
    ctx.fillStyle = "#76cad6";
    ctx.strokeStyle = "#625339";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(wx, wy, wr, wr * 0.65, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
    ctx.beginPath();
    ctx.ellipse(wx, wy - 8, wr * 0.55, wr * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Waterfall Stepping Stones (#8 -> #9)
  for (const isl of STEPPING_ISLANDS) {
    ctx.fillStyle = "rgba(38, 66, 72, 0.28)";
    ctx.beginPath();
    ctx.ellipse(isl.x + 2, isl.y + 5, isl.rx, isl.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#c8c2b0";
    ctx.strokeStyle = "#635c4d";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(isl.x, isl.y, isl.rx, isl.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    ctx.beginPath();
    ctx.ellipse(isl.x - 8, isl.y - 7, isl.rx * 0.45, isl.ry * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Wildflowers
  for (const fl of WILDFLOWERS) {
    ctx.fillStyle = "#5c8248";
    ctx.fillRect(fl.x - 1, fl.y, 2, 7);
    ctx.fillStyle = fl.color;
    for (let p = 0; p < 5; p++) {
      const ang = (p * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.arc(
        fl.x + Math.cos(ang) * (fl.size * 0.52),
        fl.y + Math.sin(ang) * (fl.size * 0.52),
        fl.size * 0.36,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
    ctx.fillStyle = "#fff6cf";
    ctx.beginPath();
    ctx.arc(fl.x, fl.y, fl.size * 0.28, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle parchment map border around the world edges
  ctx.strokeStyle = "#8a6d43";
  ctx.lineWidth = 14;
  ctx.strokeRect(26, 26, WORLD_WIDTH - 52, WORLD_HEIGHT - 52);

  return canvas;
}

export function SafariAdventureGame({
  config,
  isMuted,
  onExit,
}: SafariAdventureGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const minimapRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [assetsReady, setAssetsReady] = useState(false);
  const [visitedIds, setVisitedIds] = useState<string[]>([]);
  const [collectedTreats, setCollectedTreats] = useState<string[]>([]);
  const [summitUnlocked, setSummitUnlocked] = useState(false);
  const [compassEnabled, setCompassEnabled] = useState(true);

  const [activeStation, setActiveStation] = useState<MilestoneStation | null>(null);
  const [albumOpen, setAlbumOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(() => ({
    title: "Jungle Expedition Map",
    body: getTrailheadMessage(config),
  }));
  const [nearby, setNearby] = useState<NearbyTarget | null>(null);

  const playerRef = useRef({
    x: PLAYER_START.x,
    y: PLAYER_START.y,
    dir: "down" as Direction,
    moving: false,
    walkTime: 0,
    action: "wave" as PlayerAction,
    actionTimer: 1.0,
  });
  const cameraRef = useRef({ x: PLAYER_START.x, y: PLAYER_START.y });
  const keysRef = useRef<Record<string, boolean>>({});
  const joystickVecRef = useRef({ x: 0, y: 0, active: false });
  const tapTargetRef = useRef<Point | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const butterfliesRef = useRef<Butterfly[]>([]);

  const visitedRef = useRef<Set<string>>(new Set());
  const treatsRef = useRef<Set<string>>(new Set());
  const clearedVinesRef = useRef<Set<string>>(new Set());
  const foundKeepsakesRef = useRef<Set<string>>(new Set());
  const summitUnlockedRef = useRef(false);
  const nearbyIdRef = useRef<string | null>(null);
  const nearbyRef = useRef<NearbyTarget | null>(null);
  const modalOpenRef = useRef(false);
  const isMutedRef = useRef(isMuted);
  const compassEnabledRef = useRef(compassEnabled);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    compassEnabledRef.current = compassEnabled;
  }, [compassEnabled]);

  useEffect(() => {
    nearbyRef.current = nearby;
  }, [nearby]);

  useEffect(() => {
    modalOpenRef.current = Boolean(activeStation || albumOpen);
  }, [activeStation, albumOpen]);

  const [joystickUi, setJoystickUi] = useState<{
    active: boolean;
    dx: number;
    dy: number;
  }>({ active: false, dx: 0, dy: 0 });
  const joystickPointerIdRef = useRef<number | null>(null);
  const joystickOriginRef = useRef<Point>({ x: 0, y: 0 });

  const spawnBurst = useCallback(
    (x: number, y: number, count: number, palette: string[]) => {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.45;
        const speed = 45 + Math.random() * 105;
        particlesRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 40,
          life: 0,
          maxLife: 0.65 + Math.random() * 0.45,
          color: palette[i % palette.length],
          size: 3 + Math.random() * 3.5,
        });
      }
    },
    []
  );

  const openMilestoneStation = useCallback(
    (st: MilestoneStation) => {
      const p = playerRef.current;
      p.action = st.stationNumber === 13 ? "celebrate" : "wave";
      p.actionTimer = 1.4;

      const firstTime = !visitedRef.current.has(st.id);
      if (firstTime) {
        visitedRef.current.add(st.id);
        setVisitedIds(Array.from(visitedRef.current));
        spawnBurst(st.x, st.y - 24, 20, ["#f2de9b", "#e1c46e", "#7ea96a", "#ffffff"]);

        if (
          !summitUnlockedRef.current &&
          PRE_BIRTHDAY_IDS.every((id) => visitedRef.current.has(id))
        ) {
          summitUnlockedRef.current = true;
          setSummitUnlocked(true);
          playChime(isMutedRef.current, "unlock");
          spawnBurst(
            RAVINE_BRIDGE.x + RAVINE_BRIDGE.w / 2,
            RAVINE_BRIDGE.y + RAVINE_BRIDGE.h / 2,
            40,
            ["#f2de9b", "#e9808a", "#7ea96a", "#9fd7d8"]
          );
          setToast({
            title: "Golden Temple Summit Unlocked!",
            body: "All 12 monthly stations explored! Cross the Rope Ravine Bridge to celebrate Blair's 1st Birthday!",
          });
        } else {
          playChime(
            isMutedRef.current,
            st.stationNumber === 13 ? "party" : "station"
          );
        }
      } else {
        playChime(isMutedRef.current, "treat");
      }

      setActiveStation(st);
    },
    [spawnBurst]
  );

  const triggerInteract = useCallback(
    (target: NearbyTarget | null) => {
      const p = playerRef.current;
      tapTargetRef.current = null;

      if (target?.type === "station" && target.station) {
        openMilestoneStation(target.station);
        return;
      }

      if (target?.type === "vine" && target.vine) {
        const v = target.vine;
        clearedVinesRef.current.add(v.id);
        p.action = "wave";
        p.actionTimer = 0.85;
        playChime(isMutedRef.current, "treat");
        spawnBurst(v.x, v.y - 10, 22, ["#6b9654", "#8db56e", "#4d6d3b", "#f2de9b"]);
        setToast({
          title: "Vine Trail Cleared!",
          body: "You cleared the overhanging jungle vines—keep following the footprints!",
        });
        return;
      }

      if (target?.type === "keepsake" && target.keepsake) {
        const ks = target.keepsake;
        foundKeepsakesRef.current.add(ks.id);
        p.action = "crouch";
        p.actionTimer = 1.2;
        playChime(isMutedRef.current, "station");
        spawnBurst(ks.x, ks.y - 10, 16, ["#f2de9b", "#e1c46e", "#ffffff"]);
        setToast({
          title: `Keepsake Found: ${ks.title}`,
          body: ks.description,
        });
        return;
      }

      if (target?.type === "landmark" && target.landmark) {
        const lm = target.landmark;
        p.action = lm.id === "golden-temple" ? "celebrate" : "inspect";
        p.actionTimer = 1.05;
        playChime(isMutedRef.current, "treat");
        setToast({
          title: lm.interactTitle ?? "Safari Landmark",
          body: lm.interactBody ?? "A scenic stop along Blair's jungle expedition!",
        });
        return;
      }

      if (target?.type === "ravine-lock") {
        p.action = "inspect";
        p.actionTimer = 0.9;
        const remaining = PRE_BIRTHDAY_IDS.filter(
          (id) => !visitedRef.current.has(id)
        ).length;
        setToast({
          title: "Rope Ravine Bridge Locked",
          body: `Explore ${remaining} more monthly milestone station(s) before crossing to the Golden Temple!`,
        });
        return;
      }

      if (target?.type === "flower") {
        p.action = "crouch";
        p.actionTimer = 1.1;
        setToast({
          title: "Jungle Wildflower",
          body: "Blair stops to inspect a bright wildflower beside the trail!",
        });
        return;
      }

      p.action = "celebrate";
      p.actionTimer = 0.9;
      spawnBurst(p.x, p.y - 34, 12, ["#f2de9b", "#9fd7d8", "#7ea96a"]);
    },
    [openMilestoneStation, spawnBurst]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (modalOpenRef.current) {
        if (k === "escape") {
          setActiveStation(null);
          setAlbumOpen(false);
        }
        return;
      }
      keysRef.current[k] = true;
      if (k === "e" || k === " " || k === "enter") {
        if ([" ", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) {
          e.preventDefault();
        }
        triggerInteract(nearbyRef.current);
      }
      if (
        ["arrowup", "arrowdown", "arrowleft", "arrowright", "w", "a", "s", "d"].includes(
          k
        )
      ) {
        tapTargetRef.current = null;
      }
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
  }, [triggerInteract]);

  useEffect(() => {
    let cancelled = false;
    let rafId = 0;

    const imageCache = new Map<string, HTMLImageElement>();
    const terrainCanvas = buildExpeditionTerrain();

    const uniqueSrcs = Array.from(
      new Set([
        EXPLORER_SPRITE_SHEETS.walk,
        EXPLORER_SPRITE_SHEETS.actions,
        ...MILESTONE_STATIONS.map((s) => s.partnerSrc),
        ...SUMMIT_COMPANIONS.map((a) => a.src),
        ...FOLIAGE_PROPS.map((l) => l.src),
        ...LANDMARKS.map((lm) => lm.src),
        ...EXTRA_LANDMARK_SRCS,
      ])
    );

    Promise.all(
      uniqueSrcs.map(async (src) => {
        const img = await loadImg(src);
        if (img) imageCache.set(src, img);
      })
    ).then(() => {
      if (cancelled) return;
      setAssetsReady(true);

      let lastTs = performance.now();
      let grassCooldown = 0;
      let mudCooldown = 0;

      const collidesAt = (nx: number, ny: number): boolean => {
        if (
          nx < 75 ||
          nx > WORLD_WIDTH - 75 ||
          ny < 85 ||
          ny > WORLD_HEIGHT - 75
        ) {
          return true;
        }
        if (isBlockedByWaterOrRavine(nx, ny, summitUnlockedRef.current)) {
          return true;
        }

        for (const v of CLEARABLE_VINES) {
          if (clearedVinesRef.current.has(v.id)) continue;
          const d = PLAYER_RADIUS + v.r - 6;
          if (distSq(nx, ny, v.x, v.y) < d * d) return true;
        }

        for (const lm of LANDMARKS) {
          if (lm.collisionRadius <= 0) continue;
          const d = PLAYER_RADIUS + lm.collisionRadius;
          if (distSq(nx, ny, lm.x, lm.y - 20) < d * d) return true;
        }

        for (const prop of FOLIAGE_PROPS) {
          const minDist = PLAYER_RADIUS + prop.collisionRadius;
          if (distSq(nx, ny, prop.x, prop.y) < minDist * minDist) return true;
        }

        for (const st of MILESTONE_STATIONS) {
          const animalD = PLAYER_RADIUS + 26;
          if (
            distSq(nx, ny, st.x + st.partnerOffsetX, st.y + st.partnerOffsetY) <
            animalD * animalD
          ) {
            return true;
          }
        }

        for (const comp of SUMMIT_COMPANIONS) {
          const d = PLAYER_RADIUS + comp.collisionRadius;
          if (distSq(nx, ny, comp.x, comp.y) < d * d) return true;
        }

        return false;
      };

      const findNearestTarget = (px: number, py: number): NearbyTarget | null => {
        let bestDist = INTERACT_RADIUS * INTERACT_RADIUS;
        let best: NearbyTarget | null = null;

        for (const v of CLEARABLE_VINES) {
          if (clearedVinesRef.current.has(v.id)) continue;
          const d = distSq(px, py, v.x, v.y);
          if (d < (INTERACT_RADIUS + 18) ** 2 && d < bestDist + 900) {
            bestDist = d;
            best = { type: "vine", id: `vine-${v.id}`, label: v.label, vine: v };
          }
        }

        for (const st of MILESTONE_STATIONS) {
          const dMedallion = distSq(px, py, st.x, st.y);
          const dAnimal = distSq(
            px,
            py,
            st.x + st.partnerOffsetX,
            st.y + st.partnerOffsetY
          );
          const d = Math.min(dMedallion, dAnimal);
          if (d < bestDist) {
            bestDist = d;
            best = {
              type: "station",
              id: `station-${st.id}`,
              label: `Read #${st.stationNumber} · ${st.monthLabel}`,
              station: st,
            };
          }
        }

        if (!summitUnlockedRef.current) {
          const d = distSq(
            px,
            py,
            RAVINE_BRIDGE.x - 10,
            RAVINE_BRIDGE.y + RAVINE_BRIDGE.h / 2
          );
          if (d < 86 * 86) {
            return {
              type: "ravine-lock",
              id: "ravine-lock",
              label: `Unlock (${visitedRef.current.size}/12)`,
            };
          }
        }

        for (const ks of KEEPSAKE_SPOTS) {
          if (foundKeepsakesRef.current.has(ks.id)) continue;
          if (distSq(px, py, ks.x, ks.y) < 70 * 70) {
            return {
              type: "keepsake",
              id: `ks-${ks.id}`,
              label: "Inspect Sparkle",
              keepsake: ks,
            };
          }
        }

        if (!best) {
          for (const lm of LANDMARKS) {
            if (!lm.interactTitle) continue;
            const d = distSq(px, py, lm.x, lm.y);
            if (d < (lm.collisionRadius + 58) ** 2) {
              best = {
                type: "landmark",
                id: `lm-${lm.id}`,
                label: lm.interactTitle,
                landmark: lm,
              };
              break;
            }
          }
        }

        if (!best) {
          for (let i = 0; i < WILDFLOWERS.length; i++) {
            const fl = WILDFLOWERS[i];
            if (distSq(px, py, fl.x, fl.y) < 52 * 52) {
              best = { type: "flower", id: `flower-${i}`, label: "Inspect Flower" };
              break;
            }
          }
        }

        return best;
      };

      const drawMinimap = () => {
        const mini = minimapRef.current;
        if (!mini) return;
        const mctx = mini.getContext("2d");
        if (!mctx) return;
        const mw = mini.width;
        const mh = mini.height;
        const sx = mw / WORLD_WIDTH;
        const sy = mh / WORLD_HEIGHT;

        mctx.clearRect(0, 0, mw, mh);
        mctx.fillStyle = "#cfe0a1";
        mctx.fillRect(0, 0, mw, mh);

        mctx.strokeStyle = "#f1e3c2";
        mctx.lineWidth = 2.2;
        mctx.lineCap = "round";
        for (const path of TRAIL_PATHS) {
          mctx.beginPath();
          mctx.moveTo(path[0].x * sx, path[0].y * sy);
          for (let i = 1; i < path.length; i++) {
            mctx.lineTo(path[i].x * sx, path[i].y * sy);
          }
          mctx.stroke();
        }

        for (const pts of [CROC_RIVER_POINTS, MAIN_RIVER_POINTS]) {
          mctx.strokeStyle = "#63b7c4";
          mctx.lineWidth = 3;
          mctx.beginPath();
          mctx.moveTo(pts[0].x * sx, pts[0].y * sy);
          for (let i = 1; i < pts.length; i++) {
            mctx.lineTo(pts[i].x * sx, pts[i].y * sy);
          }
          mctx.stroke();
        }

        for (const st of MILESTONE_STATIONS) {
          const done = visitedRef.current.has(st.id);
          mctx.fillStyle =
            st.stationNumber === 13
              ? summitUnlockedRef.current
                ? "#d49a28"
                : "#8f8a7a"
              : done
                ? "#4e7e46"
                : "#d97736";
          mctx.beginPath();
          mctx.arc(
            st.x * sx,
            st.y * sy,
            st.stationNumber === 13 ? 3.2 : 2.3,
            0,
            Math.PI * 2
          );
          mctx.fill();
        }

        const p = playerRef.current;
        mctx.fillStyle = "#293b26";
        mctx.beginPath();
        mctx.arc(p.x * sx, p.y * sy, 3.6, 0, Math.PI * 2);
        mctx.fill();
        mctx.strokeStyle = "#f2de9b";
        mctx.lineWidth = 1.4;
        mctx.stroke();
      };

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
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const viewW = Math.max(1, Math.floor(rect.width));
        const viewH = Math.max(1, Math.floor(rect.height));
        if (
          canvas.width !== Math.floor(viewW * dpr) ||
          canvas.height !== Math.floor(viewH * dpr)
        ) {
          canvas.width = Math.floor(viewW * dpr);
          canvas.height = Math.floor(viewH * dpr);
        }

        const p = playerRef.current;
        grassCooldown = Math.max(0, grassCooldown - dt);
        mudCooldown = Math.max(0, mudCooldown - dt);

        if (!modalOpenRef.current) {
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

          if (ix === 0 && iy === 0 && tapTargetRef.current) {
            const dx = tapTargetRef.current.x - p.x;
            const dy = tapTargetRef.current.y - p.y;
            const d = Math.hypot(dx, dy);
            if (d < 12) {
              tapTargetRef.current = null;
            } else {
              ix = dx / d;
              iy = dy / d;
            }
          }

          const mag = Math.hypot(ix, iy);
          if (mag > 0.08) {
            if (mag > 1) {
              ix /= mag;
              iy /= mag;
            }

            const inMud = MUD_PUDDLES.some((m) => {
              const nx = (p.x - m.x) / m.rx;
              const ny = (p.y - m.y) / m.ry;
              return nx * nx + ny * ny <= 1;
            });

            const baseSpeed = keys["shift"] ? SPRINT_SPEED : WALK_SPEED;
            const speed = inMud ? baseSpeed * 0.72 : baseSpeed;
            const vx = ix * speed * dt;
            const vy = iy * speed * dt;

            if (!collidesAt(p.x + vx, p.y)) {
              p.x += vx;
            }
            if (!collidesAt(p.x, p.y + vy)) {
              p.y += vy;
            }

            if (inMud && mudCooldown <= 0) {
              mudCooldown = 0.28;
              spawnBurst(p.x, p.y, 4, ["#8b6a44", "#a98860"]);
            }

            if (
              grassCooldown <= 0 &&
              TALL_GRASS_PATCHES.some(
                (tg) => distSq(p.x, p.y, tg.x, tg.y) < tg.r * tg.r
              )
            ) {
              grassCooldown = 0.65;
              const bColors = ["#f3b35c", "#e9808a", "#9fd7d8", "#f6cf67"];
              butterfliesRef.current.push({
                x: p.x + (Math.random() - 0.5) * 30,
                y: p.y - 12,
                vx: (Math.random() - 0.5) * 65,
                vy: -28 - Math.random() * 25,
                life: 0,
                maxLife: 2.2,
                color: bColors[Math.floor(Math.random() * bColors.length)],
                phase: Math.random() * Math.PI * 2,
              });
            }

            if (Math.abs(ix) > Math.abs(iy)) {
              p.dir = ix < 0 ? "left" : "right";
            } else {
              p.dir = iy < 0 ? "up" : "down";
            }
            p.moving = true;
            p.walkTime += dt;
            if (p.action !== "none") {
              p.action = "none";
              p.actionTimer = 0;
            }
          } else {
            p.moving = false;
            p.walkTime += dt;
          }
        } else {
          p.moving = false;
        }

        if (p.actionTimer > 0) {
          p.actionTimer -= dt;
          if (p.actionTimer <= 0) {
            p.action = "none";
            p.actionTimer = 0;
          }
        }

        for (const t of COLLECTIBLE_TREATS) {
          if (treatsRef.current.has(t.id)) continue;
          if (distSq(p.x, p.y, t.x, t.y) < 40 * 40) {
            treatsRef.current.add(t.id);
            setCollectedTreats(Array.from(treatsRef.current));
            playChime(isMutedRef.current, "treat");
            spawnBurst(t.x, t.y - 12, 14, ["#f2de9b", "#e1c46e", "#ffffff"]);
          }
        }

        const nextNearby = findNearestTarget(p.x, p.y);
        const nextKey = nextNearby?.id ?? null;
        if (nextKey !== nearbyIdRef.current) {
          nearbyIdRef.current = nextKey;
          setNearby(nextNearby);
        }

        const targetCamX = Math.max(
          viewW / 2,
          Math.min(WORLD_WIDTH - viewW / 2, p.x)
        );
        const targetCamY = Math.max(
          viewH / 2,
          Math.min(WORLD_HEIGHT - viewH / 2, p.y)
        );
        const lerpAmt = 1 - Math.exp(-8.5 * dt);
        cameraRef.current.x += (targetCamX - cameraRef.current.x) * lerpAmt;
        cameraRef.current.y += (targetCamY - cameraRef.current.y) * lerpAmt;

        const camLeft = Math.round(cameraRef.current.x - viewW / 2);
        const camTop = Math.round(cameraRef.current.y - viewH / 2);

        particlesRef.current = particlesRef.current.filter((pt) => {
          pt.life += dt;
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.vy += 120 * dt;
          return pt.life < pt.maxLife;
        });
        butterfliesRef.current = butterfliesRef.current.filter((bf) => {
          bf.life += dt;
          bf.x += (bf.vx + Math.sin(bf.life * 8 + bf.phase) * 24) * dt;
          bf.y += bf.vy * dt;
          return bf.life < bf.maxLife;
        });

        // --- RENDER ---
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
        const tSec = now / 1000;

        // Animated river shimmer + swimming crocodiles near Croc River Bridge
        ctx.strokeStyle = "rgba(255, 255, 255, 0.38)";
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        for (const pts of [CROC_RIVER_POINTS, MAIN_RIVER_POINTS]) {
          for (let i = 0; i < pts.length - 1; i++) {
            const a = pts[i];
            const b = pts[i + 1];
            const mx = (a.x + b.x) / 2 + Math.sin(tSec * 1.9 + i) * 18;
            const my = (a.y + b.y) / 2;
            if (mx > camLeft - 90 && mx < camLeft + viewW + 90) {
              ctx.beginPath();
              ctx.moveTo(mx - 18, my - 6);
              ctx.lineTo(mx + 18, my - 6);
              ctx.stroke();
            }
          }
        }

        const crocsImg = imageCache.get("/assets/landmarks/crocodiles.webp");
        if (crocsImg) {
          const crocBob = Math.sin(tSec * 2.1) * 4;
          ctx.drawImage(crocsImg, 965, 2150 + crocBob, 185, 62);
        }

        // Render Rope Suspension Bridges on ground layer (so explorer walks ON TOP of them!)
        const bridgeImg = imageCache.get("/assets/landmarks/rope-bridge.webp");
        const drawSuspensionBridge = (rectZ: RectZone, angleRad: number, locked?: boolean) => {
          const cx = rectZ.x + rectZ.w / 2;
          const cy = rectZ.y + rectZ.h / 2;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(angleRad);
          if (bridgeImg) {
            ctx.drawImage(bridgeImg, -108, -74, 216, 148);
          }
          if (locked) {
            ctx.fillStyle = "rgba(74, 54, 24, 0.85)";
            ctx.strokeStyle = "#f2de9b";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.roundRect(-64, -18, 128, 34, 10);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = "#faf8f2";
            ctx.font = "bold 12px sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(`🔒 ${visitedRef.current.size}/12 Months`, 0, 0);
          }
          ctx.restore();
        };

        drawSuspensionBridge(CROC_BRIDGE, 0.16);
        drawSuspensionBridge(UPPER_ROPE_BRIDGE, 0.25);
        drawSuspensionBridge(RAVINE_BRIDGE, 0.12, !summitUnlockedRef.current);

        // Carved Stone Medallions (#1-#13) embedded along the footprint trail!
        for (const st of MILESTONE_STATIONS) {
          const visited = visitedRef.current.has(st.id);
          ctx.save();
          ctx.translate(st.x, st.y);
          ctx.fillStyle = "rgba(50, 48, 38, 0.26)";
          ctx.beginPath();
          ctx.ellipse(2, 6, 30, 21, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = visited ? "#e8efe0" : "#e2ddd0";
          ctx.strokeStyle = visited ? "#4e7e46" : "#6c6556";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.ellipse(0, 0, 29, 20, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.strokeStyle = visited ? "#7ea96a" : "#b5ae9b";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.ellipse(0, 0, 23, 15, 0, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = visited ? "#2f5729" : "#3a352c";
          ctx.font = "bold 15px Georgia, serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(`${st.stationNumber}`, 0, 1);
          ctx.restore();
        }

        // Keepsake Sparkles
        for (const ks of KEEPSAKE_SPOTS) {
          if (foundKeepsakesRef.current.has(ks.id)) continue;
          const pulse = 0.65 + Math.sin(tSec * 5 + ks.x) * 0.35;
          ctx.save();
          ctx.translate(ks.x, ks.y);
          ctx.fillStyle = `rgba(242, 207, 91, ${0.48 * pulse})`;
          ctx.beginPath();
          ctx.arc(0, 0, 14 * pulse, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#fff8dc";
          ctx.beginPath();
          ctx.moveTo(0, -10);
          ctx.lineTo(3, -3);
          ctx.lineTo(10, 0);
          ctx.lineTo(3, 3);
          ctx.lineTo(0, 10);
          ctx.lineTo(-3, 3);
          ctx.lineTo(-10, 0);
          ctx.lineTo(-3, -3);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        // Tap-to-walk target ring
        if (tapTargetRef.current) {
          const tt = tapTargetRef.current;
          const pulse = 1 + Math.sin(tSec * 7) * 0.16;
          ctx.strokeStyle = "rgba(179, 138, 48, 0.82)";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(tt.x, tt.y, 13 * pulse, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Collectibles
        for (const tr of COLLECTIBLE_TREATS) {
          if (treatsRef.current.has(tr.id)) continue;
          if (
            tr.x < camLeft - 60 ||
            tr.x > camLeft + viewW + 60 ||
            tr.y < camTop - 60 ||
            tr.y > camTop + viewH + 60
          ) {
            continue;
          }
          const bob = Math.sin(tSec * 3.4 + tr.x) * 4;
          ctx.fillStyle = "rgba(41, 59, 38, 0.2)";
          ctx.beginPath();
          ctx.ellipse(tr.x, tr.y + 10, 11, 4, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.save();
          ctx.translate(tr.x, tr.y - 8 + bob);
          if (tr.kind === "star") {
            ctx.fillStyle = "#f2cf5b";
            ctx.strokeStyle = "#946f20";
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            for (let s = 0; s < 10; s++) {
              const r = s % 2 === 0 ? 13 : 6;
              const a = (s * Math.PI) / 5 - Math.PI / 2;
              if (s === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
              else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          } else if (tr.kind === "mango") {
            ctx.fillStyle = "#f29b4b";
            ctx.strokeStyle = "#8a4d1e";
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.ellipse(0, 0, 10, 12, 0.3, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = "#5c8c4a";
            ctx.beginPath();
            ctx.ellipse(4, -12, 6, 3, -0.5, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.strokeStyle = "#8a7962";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(0, 10);
            ctx.lineTo(0, 22);
            ctx.stroke();
            ctx.fillStyle = "#e67c85";
            ctx.strokeStyle = "#8b3a44";
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.ellipse(0, -1, 10, 12, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
          ctx.restore();
        }

        // --- Y-SORTED ENTITIES ---
        const renderQueue: Array<{ y: number; draw: () => void }> = [];

        // Custom Storybook Landmarks (Tent, Treehouse, Ruins, Waterfalls, Rope Net, Hollow Logs, Boulder Pile, Bamboo, Golden Temple)
        for (const lm of LANDMARKS) {
          if (
            lm.x < camLeft - 280 ||
            lm.x > camLeft + viewW + 280 ||
            lm.y < camTop - 280 ||
            lm.y > camTop + viewH + 280
          ) {
            continue;
          }
          const img = imageCache.get(lm.src);
          if (!img) continue;
          const sortY = lm.layer === "tunnel" ? lm.y + 42 : lm.y + 18;
          const playerInsideTunnel =
            lm.layer === "tunnel" &&
            Math.abs(p.x - lm.x) < lm.width * 0.48 &&
            Math.abs(p.y - lm.y) < lm.height * 0.42;

          renderQueue.push({
            y: sortY,
            draw: () => {
              ctx.save();
              if (playerInsideTunnel) {
                ctx.globalAlpha = 0.62;
              }
              ctx.drawImage(
                img,
                lm.x - lm.width / 2,
                lm.y - lm.height * 0.72,
                lm.width,
                lm.height
              );
              ctx.restore();
            },
          });
        }

        // Clearable Vines
        for (const v of CLEARABLE_VINES) {
          if (clearedVinesRef.current.has(v.id)) continue;
          renderQueue.push({
            y: v.y + 10,
            draw: () => {
              const sway = Math.sin(tSec * 2.5 + v.x) * 2;
              ctx.fillStyle = "rgba(28, 42, 24, 0.24)";
              ctx.beginPath();
              ctx.ellipse(v.x, v.y + 16, v.r, 14, 0, 0, Math.PI * 2);
              ctx.fill();
              for (const [ox, oy, rad, col] of [
                [-16, -6, 22, "#4e763e"],
                [16, -4, 22, "#5b8648"],
                [0, -16, 24, "#679452"],
                [-8, 6, 20, "#3e6131"],
                [12, 8, 20, "#4f773f"],
              ] as const) {
                ctx.fillStyle = col;
                ctx.beginPath();
                ctx.arc(v.x + ox + sway, v.y + oy, rad, 0, Math.PI * 2);
                ctx.fill();
              }
              ctx.fillStyle = "#f2de9b";
              ctx.font = "bold 12px sans-serif";
              ctx.textAlign = "center";
              ctx.fillText("✂", v.x, v.y - 4);
            },
          });
        }

        // Foliage canopy clusters
        for (const prop of FOLIAGE_PROPS) {
          if (
            prop.x < camLeft - 220 ||
            prop.x > camLeft + viewW + 220 ||
            prop.y < camTop - 220 ||
            prop.y > camTop + viewH + 220
          ) {
            continue;
          }
          const img = imageCache.get(prop.src);
          if (!img) continue;
          renderQueue.push({
            y: prop.y,
            draw: () => {
              const w = img.naturalWidth * prop.scale;
              const h = img.naturalHeight * prop.scale;
              const sway = Math.sin(tSec * 1.6 + prop.swayPhase) * 0.035;
              ctx.fillStyle = "rgba(32, 46, 28, 0.14)";
              ctx.beginPath();
              ctx.ellipse(prop.x, prop.y + 4, w * 0.34, 10, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.save();
              ctx.translate(prop.x, prop.y);
              ctx.rotate((prop.rotation * Math.PI) / 180 + sway);
              ctx.drawImage(img, -w / 2, -h * 0.86, w, h);
              ctx.restore();
            },
          });
        }

        // Partner Animals beside the 13 Stone Medallions
        for (const st of MILESTONE_STATIONS) {
          const visited = visitedRef.current.has(st.id);
          const ax = st.x + st.partnerOffsetX;
          const ay = st.y + st.partnerOffsetY;
          const img = imageCache.get(st.partnerSrc);
          renderQueue.push({
            y: ay,
            draw: () => {
              ctx.fillStyle = "rgba(32, 46, 28, 0.2)";
              ctx.beginPath();
              ctx.ellipse(ax, ay + 4, st.partnerWidth * 0.34, 10, 0, 0, Math.PI * 2);
              ctx.fill();
              const bob = Math.sin(tSec * 2.5 + st.stationNumber) * 2.2;
              if (img) {
                ctx.drawImage(
                  img,
                  ax - st.partnerWidth / 2,
                  ay - st.partnerHeight + 8 + bob,
                  st.partnerWidth,
                  st.partnerHeight
                );
              }
              const badgeY = ay - st.partnerHeight - 4 + Math.sin(tSec * 4) * 3;
              ctx.fillStyle = visited ? "#4e7e46" : "#d98b2b";
              ctx.strokeStyle = "#faf8f2";
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.arc(ax, badgeY, 11, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
              ctx.fillStyle = "#faf8f2";
              ctx.font = "bold 11px sans-serif";
              ctx.textAlign = "center";
              ctx.textBaseline = "middle";
              ctx.fillText(visited ? "✓" : `${st.stationNumber}`, ax, badgeY + 0.5);
            },
          });
        }

        // Extra Summit Companion (Rhino)
        for (const comp of SUMMIT_COMPANIONS) {
          const img = imageCache.get(comp.src);
          renderQueue.push({
            y: comp.y,
            draw: () => {
              ctx.fillStyle = "rgba(32, 46, 28, 0.2)";
              ctx.beginPath();
              ctx.ellipse(comp.x, comp.y + 4, comp.width * 0.34, 10, 0, 0, Math.PI * 2);
              ctx.fill();
              if (img) {
                ctx.drawImage(
                  img,
                  comp.x - comp.width / 2,
                  comp.y - comp.height + 8 + Math.sin(tSec * 2.3) * 2,
                  comp.width,
                  comp.height
                );
              }
            },
          });
        }

        // Player Explorer Sprite
        renderQueue.push({
          y: p.y,
          draw: () => {
            ctx.fillStyle = "rgba(32, 46, 28, 0.24)";
            ctx.beginPath();
            ctx.ellipse(p.x, p.y + 2, 21, 8, 0, 0, Math.PI * 2);
            ctx.fill();

            const walkSheet = imageCache.get(EXPLORER_SPRITE_SHEETS.walk);
            const actionSheet = imageCache.get(EXPLORER_SPRITE_SHEETS.actions);
            let sheet: HTMLImageElement | undefined;
            let row = 0;
            let col = 0;

            if (p.moving && walkSheet) {
              sheet = walkSheet;
              row = WALK_ROW_BY_DIR[p.dir];
              col = Math.floor(p.walkTime * 8) % 4;
            } else if (!p.moving && p.action !== "none" && actionSheet) {
              sheet = actionSheet;
              if (p.action === "wave") {
                const wf = [0, 2, 3, 2];
                row = 0;
                col = wf[Math.floor((1.4 - p.actionTimer) * 7) % 4];
              } else if (p.action === "inspect") {
                row = 1;
                col = 0;
              } else if (p.action === "crouch") {
                row = 1;
                col = 1;
              } else if (p.action === "celebrate") {
                row = 1;
                col = Math.floor(now / 150) % 2 === 0 ? 2 : 3;
              }
            } else if (!p.moving && p.dir !== "down" && walkSheet) {
              sheet = walkSheet;
              row = WALK_ROW_BY_DIR[p.dir];
              col = 1;
            } else if (actionSheet) {
              sheet = actionSheet;
              row = 0;
              col = Math.floor(tSec * 1.4) % 6 === 5 ? 1 : 0;
            }

            if (sheet) {
              ctx.drawImage(
                sheet,
                col * TILE_SIZE,
                row * TILE_SIZE,
                TILE_SIZE,
                TILE_SIZE,
                p.x - PLAYER_DRAW_SIZE / 2,
                p.y - PLAYER_DRAW_SIZE * PLAYER_FOOT_ANCHOR_Y,
                PLAYER_DRAW_SIZE,
                PLAYER_DRAW_SIZE
              );
            }

            if (compassEnabledRef.current) {
              const target =
                MILESTONE_STATIONS.slice(0, 12).find(
                  (s) => !visitedRef.current.has(s.id)
                ) ??
                (!visitedRef.current.has(MILESTONE_STATIONS[12].id)
                  ? MILESTONE_STATIONS[12]
                  : null);
              if (target) {
                const dx = target.x - p.x;
                const dy = target.y - p.y;
                if (Math.hypot(dx, dy) > 135) {
                  const ang = Math.atan2(dy, dx);
                  const cx = p.x + Math.cos(ang) * 44;
                  const cy = p.y - 24 + Math.sin(ang) * 44;
                  ctx.save();
                  ctx.translate(cx, cy);
                  ctx.rotate(ang);
                  ctx.fillStyle = "rgba(217, 139, 43, 0.92)";
                  ctx.strokeStyle = "#faf8f2";
                  ctx.lineWidth = 1.6;
                  ctx.beginPath();
                  ctx.moveTo(9, 0);
                  ctx.lineTo(-6, -5.5);
                  ctx.lineTo(-3, 0);
                  ctx.lineTo(-6, 5.5);
                  ctx.closePath();
                  ctx.fill();
                  ctx.stroke();
                  ctx.restore();
                }
              }
            }
          },
        });

        renderQueue.sort((a, b) => a.y - b.y);
        for (const item of renderQueue) item.draw();

        // Butterflies
        for (const bf of butterfliesRef.current) {
          const wing = 4 + Math.abs(Math.sin(bf.life * 18)) * 4;
          ctx.save();
          ctx.translate(bf.x, bf.y);
          ctx.fillStyle = bf.color;
          ctx.beginPath();
          ctx.ellipse(-3, 0, wing * 0.6, 3.5, -0.3, 0, Math.PI * 2);
          ctx.ellipse(3, 0, wing * 0.6, 3.5, 0.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Particles
        for (const pt of particlesRef.current) {
          ctx.globalAlpha = Math.max(0, 1 - pt.life / pt.maxLife);
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        ctx.restore();
        drawMinimap();
        rafId = requestAnimationFrame(step);
      };

      rafId = requestAnimationFrame(step);
    });

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [spawnBurst]);

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activeStation || albumOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const camLeft = cameraRef.current.x - rect.width / 2;
    const camTop = cameraRef.current.y - rect.height / 2;
    tapTargetRef.current = {
      x: Math.max(85, Math.min(WORLD_WIDTH - 85, camLeft + (e.clientX - rect.left))),
      y: Math.max(95, Math.min(WORLD_HEIGHT - 85, camTop + (e.clientY - rect.top))),
    };
  };

  const handleJoystickDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    joystickPointerIdRef.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    joystickOriginRef.current = { x: e.clientX, y: e.clientY };
    joystickVecRef.current = { x: 0, y: 0, active: true };
    tapTargetRef.current = null;
    setJoystickUi({ active: true, dx: 0, dy: 0 });
  };

  const handleJoystickMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joystickPointerIdRef.current !== e.pointerId) return;
    const maxR = 34;
    const rawDx = e.clientX - joystickOriginRef.current.x;
    const rawDy = e.clientY - joystickOriginRef.current.y;
    const dist = Math.hypot(rawDx, rawDy);
    const clampedDist = Math.min(maxR, dist);
    const angle = Math.atan2(rawDy, rawDx);
    const dx = dist > 0 ? Math.cos(angle) * clampedDist : 0;
    const dy = dist > 0 ? Math.sin(angle) * clampedDist : 0;
    joystickVecRef.current = { x: dx / maxR, y: dy / maxR, active: true };
    setJoystickUi({ active: true, dx, dy });
  };

  const handleJoystickEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joystickPointerIdRef.current !== e.pointerId) return;
    joystickPointerIdRef.current = null;
    joystickVecRef.current = { x: 0, y: 0, active: false };
    setJoystickUi({ active: false, dx: 0, dy: 0 });
  };

  const visitedSet = useMemo(() => new Set(visitedIds), [visitedIds]);
  const nextMilestone = useMemo(
    () =>
      MILESTONE_STATIONS.slice(0, 12).find((s) => !visitedSet.has(s.id)) ??
      (!visitedSet.has(MILESTONE_STATIONS[12].id)
        ? MILESTONE_STATIONS[12]
        : null),
    [visitedSet]
  );

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full overflow-hidden bg-[#c5d892] select-none"
    >
      <canvas
        ref={canvasRef}
        onPointerDown={handleCanvasPointerDown}
        className="block h-full w-full touch-none"
      />

      {!assetsReady && (
        <div className="absolute inset-0 z-[30] flex flex-col items-center justify-center bg-[var(--card-paper)]/92 backdrop-blur-xs">
          <div className="h-7 w-7 animate-spin rounded-full border-2 border-[var(--leaf-moss)] border-t-transparent" />
          <p className="mt-2.5 text-xs font-medium tracking-[0.18em] text-[var(--ink-charcoal)] uppercase">
            Unfolding Expedition Map...
          </p>
        </div>
      )}

      {/* Top-Left HUD: Invite + Album + Progress */}
      <div className="pointer-events-none absolute top-[max(14px,env(safe-area-inset-top))] left-[max(14px,env(safe-area-inset-left))] z-[20] flex flex-col items-start gap-1.5">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onExit}
            className="pointer-events-auto flex h-9 cursor-pointer items-center gap-1 rounded-full border border-[oklch(0.75_0.018_120/0.6)] bg-[oklch(0.985_0.008_90/0.88)] px-3 text-[11px] font-medium tracking-[0.12em] text-[var(--ink-charcoal)] uppercase shadow-xs backdrop-blur-sm transition-colors hover:bg-[var(--card-paper)]"
          >
            &lsaquo; Invite
          </button>

          <button
            type="button"
            onClick={() => setAlbumOpen(true)}
            className="pointer-events-auto flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#b38a30]/55 bg-[#fbf4dc]/92 px-3 text-[11px] font-semibold tracking-[0.08em] text-[#5c4311] uppercase shadow-xs backdrop-blur-sm transition-colors hover:bg-[#fdf8e8]"
          >
            <span>📖</span>
            <span>
              Album {visitedIds.length}/{MILESTONE_STATIONS.length}
            </span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 rounded-full border border-[oklch(0.75_0.018_120/0.5)] bg-[oklch(0.985_0.008_90/0.86)] px-2.5 py-1 text-[10px] font-medium tracking-[0.05em] text-[var(--ink-charcoal)] shadow-xs backdrop-blur-sm">
          <span>
            {summitUnlocked
              ? "🏛️ Golden Temple Open!"
              : nextMilestone
                ? `Next: #${nextMilestone.stationNumber} ${nextMilestone.monthLabel}`
                : "All 13 Complete!"}
          </span>
          <span className="text-[var(--sage-rule)]">&middot;</span>
          <span>★ {collectedTreats.length}/{COLLECTIBLE_TREATS.length}</span>
        </div>
      </div>

      {/* Top-Right Minimap + Compass Rose */}
      <div className="pointer-events-none absolute top-[calc(max(14px,env(safe-area-inset-top))+44px)] right-[max(14px,env(safe-area-inset-right))] z-[20] flex flex-col items-end gap-1.5">
        <div className="overflow-hidden rounded-xl border border-[#8a6d43]/60 bg-[#e3ebd2]/90 p-1 shadow-sm backdrop-blur-xs">
          <canvas
            ref={minimapRef}
            width={82}
            height={66}
            aria-label="Expedition minimap"
            className="block rounded-lg"
          />
        </div>
        <button
          type="button"
          onClick={() => setCompassEnabled((v) => !v)}
          className="pointer-events-auto flex cursor-pointer items-center gap-1 rounded-full border border-[#8a6d43]/55 bg-[oklch(0.985_0.008_90/0.88)] px-2 py-0.5 text-[10px] font-medium tracking-[0.08em] text-[var(--ink-charcoal)] uppercase shadow-xs backdrop-blur-xs"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/landmarks/compass-rose.webp"
            alt=""
            className="h-4 w-4 object-contain"
          />
          <span>{compassEnabled ? "Guide On" : "Guide Off"}</span>
        </button>
      </div>

      {/* Toast Banner */}
      {toast && !activeStation && !albumOpen && (
        <div className="pointer-events-none absolute inset-x-3 bottom-[calc(max(14px,env(safe-area-inset-bottom))+108px)] z-[22] flex justify-center">
          <div className="pointer-events-auto relative w-full max-w-[390px] rounded-2xl border border-[#8a6d43]/45 bg-[oklch(0.985_0.008_90/0.94)] px-4 py-2.5 text-left shadow-md backdrop-blur-md">
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Close hint"
              className="absolute top-2 right-2.5 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-[var(--ink-muted)] hover:bg-black/5"
            >
              &times;
            </button>
            <p className="pr-6 text-[11px] font-semibold tracking-[0.14em] text-[var(--leaf-moss)] uppercase">
              {toast.title}
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-[var(--ink-charcoal)]">
              {toast.body}
            </p>
          </div>
        </div>
      )}

      {/* Bottom Controls */}
      <div className="pointer-events-none absolute inset-x-0 bottom-[max(14px,env(safe-area-inset-bottom))] z-[25] flex items-end justify-between px-4">
        <div
          onPointerDown={handleJoystickDown}
          onPointerMove={handleJoystickMove}
          onPointerUp={handleJoystickEnd}
          onPointerCancel={handleJoystickEnd}
          aria-label="Movement thumbstick"
          className="pointer-events-auto relative flex h-24 w-24 touch-none items-center justify-center rounded-full border border-[oklch(0.75_0.018_120/0.55)] bg-[oklch(0.985_0.008_90/0.48)] shadow-xs backdrop-blur-xs"
        >
          <div
            className="h-10 w-10 rounded-full border border-white/80 bg-[var(--leaf-moss)]/85 shadow-sm transition-transform duration-75"
            style={{
              transform: joystickUi.active
                ? `translate3d(${joystickUi.dx}px, ${joystickUi.dy}px, 0) scale(1.06)`
                : "translate3d(0, 0, 0)",
            }}
          />
        </div>

        <div className="pointer-events-auto flex flex-col items-end gap-1.5">
          <button
            type="button"
            onClick={() => triggerInteract(nearby)}
            className={`cursor-pointer rounded-full border px-4 py-2.5 text-xs font-semibold tracking-[0.12em] uppercase shadow-sm backdrop-blur-sm transition-transform active:scale-95 ${
              nearby
                ? "border-[#b38a30]/75 bg-[#f5e6a6]/95 text-[#4a3710]"
                : "border-[oklch(0.75_0.018_120/0.6)] bg-[oklch(0.985_0.008_90/0.88)] text-[var(--ink-charcoal)]"
            }`}
          >
            {nearby ? nearby.label : "Jump & Cheer"}
          </button>
          <span className="hidden pr-1 text-[10px] tracking-[0.08em] text-[var(--ink-muted)] sm:block">
            WASD / Arrows &middot; Space to Interact
          </span>
        </div>
      </div>

      {/* Milestone Card & Scrapbook Album Modal */}
      <MilestoneModal
        station={activeStation}
        albumOpen={albumOpen}
        visitedIds={visitedSet}
        onSelectStation={(st) => {
          setActiveStation(st);
          setAlbumOpen(false);
        }}
        onClose={() => {
          setActiveStation(null);
          setAlbumOpen(false);
        }}
      />
    </div>
  );
}
