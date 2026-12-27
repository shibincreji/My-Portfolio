// The hero network: presets, the seeded layout and the maths shared by the
// static poster (SVG) and the 3D scene (WebGL).
//
// This file has no three.js import on purpose. The poster is rendered on the
// server from it, and the 3D scene imports it from its own lazy chunk.

export type HeroPresetName = "calm" | "bold";

/**
 * The one constant that picks the hero preset.
 * Adding `?hero=bold` or `?hero=calm` to the address overrides it for a visit.
 */
export const HERO_PRESET: HeroPresetName = "calm";

export type HeroPreset = {
  /** Seed for the layout. The same seed always gives the same network. */
  seed: number;
  nodeCount: number;
  /** How many of the best-connected nodes use the accent colour. */
  accentCount: number;
  /** Depth range of the nodes. The camera sits at z = CAMERA.distance. */
  zMin: number;
  zMax: number;
  /** How much of the view the layout fills. 1 fills the poster frame. */
  spread: number;
  /** Smallest distance between two nodes, in world units. */
  minGap: number;
  /** Nodes closer than this are joined by a line, in world units. */
  linkDistance: number;
  /** Far nodes lose this share of their opacity. 0 turns depth fading off. */
  depthFade: number;
  /** Slow wandering of each node around its home position. */
  drift: { amplitude: number; minRate: number; maxRate: number };
  pointer: {
    /** Reach of the cursor, where 1 is half the height of the canvas. */
    radius: number;
    /** How far nodes move away from the cursor, in world units. */
    push: number;
    /** How far the camera slides toward the cursor, in world units. */
    parallax: number;
    /** How much nodes near the cursor grow and take the accent colour, 0 to 1. */
    highlight: number;
    /** Draw lines from the cursor to the nodes within reach. */
    links: boolean;
  };
  /** Camera movement over the first screen of scrolling, in world units. */
  scroll: { dolly: number; lift: number };
  /** Upper limit for the device pixel ratio. */
  maxDpr: number;
};

export const presets: Record<HeroPresetName, HeroPreset> = {
  // Few nodes, slow drift, a light touch from the cursor, nothing else.
  calm: {
    seed: 20261227,
    nodeCount: 38,
    accentCount: 4,
    zMin: -0.6,
    zMax: 0.6,
    spread: 0.91,
    minGap: 0.7,
    linkDistance: 1.43,
    depthFade: 0,
    drift: { amplitude: 0.2, minRate: 0.1, maxRate: 0.26 },
    pointer: { radius: 0.5, push: 0.16, parallax: 0.1, highlight: 0, links: false },
    scroll: { dolly: 0, lift: 0 },
    maxDpr: 1.5,
  },
  // Denser and deeper, with a stronger cursor reaction and a camera that
  // moves into the network as the page scrolls.
  bold: {
    seed: 20261227,
    nodeCount: 110,
    accentCount: 7,
    zMin: -7,
    zMax: 2,
    spread: 1.25,
    minGap: 0.8,
    linkDistance: 2,
    depthFade: 0.72,
    drift: { amplitude: 0.34, minRate: 0.14, maxRate: 0.36 },
    pointer: { radius: 0.62, push: 0.42, parallax: 0.55, highlight: 1, links: true },
    scroll: { dolly: 4.2, lift: 1.4 },
    maxDpr: 2,
  },
};

export function isHeroPresetName(value: unknown): value is HeroPresetName {
  return value === "calm" || value === "bold";
}

/** Camera used by the poster. The 3D scene starts from the same place. */
export const CAMERA = { fov: 35, distance: 10 } as const;

/** Size of the poster drawing. The 3D canvas overlays this box. */
export const POSTER = { width: 560, height: 520 } as const;

/**
 * The 3D canvas is larger than the poster by this share on every side, so
 * nodes can wander past the poster frame without being cut off.
 */
export const BLEED = 0.15;

const TAN_HALF_FOV = Math.tan((CAMERA.fov * Math.PI) / 360);

/** Tangent of half the vertical field of view of the 3D canvas. */
export const SCENE_TAN_HALF_FOV = TAN_HALF_FOV * (1 + 2 * BLEED);

/** Vertical field of view of the 3D canvas, in degrees. */
export const SCENE_FOV = (Math.atan(SCENE_TAN_HALF_FOV) * 360) / Math.PI;

/** World size the poster frame covers at z = 0. */
export const VIEW_HEIGHT = 2 * CAMERA.distance * TAN_HALF_FOV;
export const VIEW_WIDTH = VIEW_HEIGHT * (POSTER.width / POSTER.height);

/** World units per poster pixel at z = 0. */
const UNIT = VIEW_HEIGHT / POSTER.height;

/** Gap between an accent node and the ring around it, in world units. */
export const RING_GAP = 6 * UNIT;

const LINK_OPACITY = 0.6;

export type NetworkNode = {
  x: number;
  y: number;
  z: number;
  radius: number;
  accent: boolean;
  /** Per-axis phase and speed of the drift. */
  phase: [number, number, number];
  rate: [number, number, number];
};

export type Network = { nodes: NetworkNode[]; links: [number, number][] };

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/** Opacity of a link of length `distance`. Fades out toward the link limit. */
export function linkAlpha(distance: number, linkDistance: number) {
  return (
    LINK_OPACITY * (1 - smoothstep(0.72 * linkDistance, linkDistance, distance))
  );
}

/** Opacity of something at depth `z`. Far things fade when the preset says so. */
export function depthAlpha(z: number, preset: HeroPreset) {
  if (preset.depthFade === 0) return 1;
  const t = (preset.zMax - z) / (preset.zMax - preset.zMin);
  return 1 - preset.depthFade * Math.min(1, Math.max(0, t));
}

/** Where a world position lands on the poster, and its scale there. */
export function projectToPoster(x: number, y: number, z: number) {
  const perspective = CAMERA.distance / (CAMERA.distance - z);
  return {
    x: ((x * perspective) / VIEW_WIDTH + 0.5) * POSTER.width,
    y: (0.5 - (y * perspective) / VIEW_HEIGHT) * POSTER.height,
    scale: perspective / UNIT,
  };
}

/** Builds the network for a preset. Same preset, same network, every time. */
export function buildNetwork(preset: HeroPreset): Network {
  const random = mulberry32(preset.seed);
  const nodes: NetworkNode[] = [];
  const minGapSquared = preset.minGap * preset.minGap;
  const TAU = Math.PI * 2;

  let attempts = 0;
  while (nodes.length < preset.nodeCount && attempts < 40000) {
    attempts += 1;
    const z = preset.zMin + random() * (preset.zMax - preset.zMin);
    // Wider the further back it sits, so every depth fills the view.
    const reach =
      (preset.spread * (CAMERA.distance - z)) / CAMERA.distance / 2;
    const x = (random() * 2 - 1) * VIEW_WIDTH * reach;
    const y = (random() * 2 - 1) * VIEW_HEIGHT * reach;
    const tooClose = nodes.some(
      (n) => (n.x - x) ** 2 + (n.y - y) ** 2 + (n.z - z) ** 2 < minGapSquared,
    );
    if (tooClose) continue;
    const span = preset.drift.maxRate - preset.drift.minRate;
    nodes.push({
      x,
      y,
      z,
      radius: (1.6 + random() * 2.6) * UNIT,
      accent: false,
      phase: [random() * TAU, random() * TAU, random() * TAU],
      rate: [
        preset.drift.minRate + random() * span,
        preset.drift.minRate + random() * span,
        preset.drift.minRate + random() * span,
      ],
    });
  }

  const links: [number, number][] = [];
  const degree = new Array<number>(nodes.length).fill(0);
  for (let i = 0; i < nodes.length; i += 1) {
    for (let j = i + 1; j < nodes.length; j += 1) {
      const a = nodes[i];
      const b = nodes[j];
      const d = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
      if (d < preset.linkDistance) {
        links.push([i, j]);
        degree[i] += 1;
        degree[j] += 1;
      }
    }
  }

  // The best-connected nodes carry the accent colour.
  [...degree.keys()]
    .sort((a, b) => degree[b] - degree[a])
    .slice(0, preset.accentCount)
    .forEach((i) => {
      nodes[i].accent = true;
      nodes[i].radius = 4.5 * UNIT;
    });

  return { nodes, links };
}
