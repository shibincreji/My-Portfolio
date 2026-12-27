// The moving network behind the 3D hero, as plain numbers.
//
// It owns the typed arrays the scene draws from and advances them one frame at
// a time. There is no three.js or React in here: the scene copies nothing, it
// hands these same arrays to the GPU.

import {
  CAMERA,
  SCENE_TAN_HALF_FOV,
  buildNetwork,
  depthAlpha,
  linkAlpha,
  type HeroPreset,
} from "./network";

export type FrameInput = {
  /** Seconds since the last frame. */
  dt: number;
  /** Cursor over the canvas: -1 to 1 on each axis, beyond that outside it. */
  pointerX: number;
  pointerY: number;
  /** False once the cursor has left the window. */
  pointerActive: boolean;
  /** How far the page has scrolled through its first screen, 0 to 1. */
  scroll: number;
  /** Canvas width divided by height. */
  aspect: number;
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export function createSimulation(preset: HeroPreset) {
  const { nodes } = buildNetwork(preset);
  const count = nodes.length;
  const maxLinks = count * 6 + (preset.pointer.links ? count : 0);

  // Drawn by the scene.
  const positions = new Float32Array(count * 3);
  const radii = Float32Array.from(nodes, (node) => node.radius);
  const accents = Float32Array.from(nodes, (node) => (node.accent ? 1 : 0));
  const glows = new Float32Array(count);
  const linePositions = new Float32Array(maxLinks * 6);
  const lineAlphas = new Float32Array(maxLinks * 2);
  const camera = { x: 0, y: 0, z: CAMERA.distance as number };

  // Internal state.
  const pushX = new Float32Array(count);
  const pushY = new Float32Array(count);
  const reach = new Float32Array(count);
  const fade = new Float32Array(count);
  const startOffset = nodes.map((node) => node.phase.map(Math.sin));
  let time = 0;
  let strength = 0;
  let pointerX = 0;
  let pointerY = 0;
  let scroll = 0;
  let lineVertexCount = 0;

  function addLine(
    slot: number,
    ax: number,
    ay: number,
    az: number,
    aAlpha: number,
    bx: number,
    by: number,
    bz: number,
    bAlpha: number,
  ) {
    const p = slot * 6;
    linePositions[p] = ax;
    linePositions[p + 1] = ay;
    linePositions[p + 2] = az;
    linePositions[p + 3] = bx;
    linePositions[p + 4] = by;
    linePositions[p + 5] = bz;
    lineAlphas[slot * 2] = aAlpha;
    lineAlphas[slot * 2 + 1] = bAlpha;
  }

  function step(input: FrameInput) {
    // A long pause (hidden tab, off screen) must not turn into one big jump.
    const dt = Math.min(Math.max(input.dt, 0), 1 / 30);
    time += dt;

    // Everything that follows the cursor or the scroll position eases toward
    // its target, so nothing snaps.
    const easeSlow = 1 - Math.exp(-2.5 * dt);
    const easeMid = 1 - Math.exp(-4.5 * dt);
    const easeFast = 1 - Math.exp(-7 * dt);
    strength += ((input.pointerActive ? 1 : 0) - strength) * easeSlow;
    pointerX += (clamp(input.pointerX, -1.6, 1.6) - pointerX) * easeFast;
    pointerY += (clamp(input.pointerY, -1.6, 1.6) - pointerY) * easeFast;
    scroll += (clamp(input.scroll, 0, 1) - scroll) * easeMid;

    // The camera only ever slides, it never turns. That keeps the cursor
    // maths below exact.
    camera.x = pointerX * strength * preset.pointer.parallax;
    camera.y =
      pointerY * strength * preset.pointer.parallax -
      scroll * preset.scroll.lift;
    camera.z = CAMERA.distance - scroll * preset.scroll.dolly;

    // Cursor position in "half canvas heights", the unit the reach uses.
    const cursorX = pointerX * input.aspect;
    const cursorY = pointerY;
    const { amplitude } = preset.drift;
    const { radius, push, highlight } = preset.pointer;

    for (let i = 0; i < count; i += 1) {
      const node = nodes[i];
      const start = startOffset[i];
      // Slow wander around home. It starts at zero so the first frame is
      // exactly the poster.
      const x =
        node.x +
        amplitude * (Math.sin(time * node.rate[0] + node.phase[0]) - start[0]);
      const y =
        node.y +
        amplitude * (Math.sin(time * node.rate[1] + node.phase[1]) - start[1]);
      const z =
        node.z +
        amplitude *
          0.6 *
          (Math.sin(time * node.rate[2] + node.phase[2]) - start[2]);

      // Where the node appears on screen, to compare with the cursor.
      const depth = (camera.z - z) * SCENE_TAN_HALF_FOV;
      const dx = (x + pushX[i] - camera.x) / depth - cursorX;
      const dy = (y + pushY[i] - camera.y) / depth - cursorY;
      const distance = Math.hypot(dx, dy);

      let targetX = 0;
      let targetY = 0;
      let near = 0;
      if (distance < radius && strength > 0.001) {
        near = (1 - distance / radius) * strength;
        const away = distance > 0.0001 ? (near * near * push) / distance : 0;
        targetX = dx * away;
        targetY = dy * away;
      }
      pushX[i] += (targetX - pushX[i]) * easeMid;
      pushY[i] += (targetY - pushY[i]) * easeMid;
      reach[i] = near;
      glows[i] += (near * highlight - glows[i]) * easeFast;
      fade[i] = depthAlpha(z, preset);

      positions[i * 3] = x + pushX[i];
      positions[i * 3 + 1] = y + pushY[i];
      positions[i * 3 + 2] = z;
    }

    // Join every pair of nodes that is close enough.
    const limit = preset.linkDistance;
    const limitSquared = limit * limit;
    let links = 0;
    pairs: for (let i = 0; i < count; i += 1) {
      const ax = positions[i * 3];
      const ay = positions[i * 3 + 1];
      const az = positions[i * 3 + 2];
      for (let j = i + 1; j < count; j += 1) {
        const bx = positions[j * 3];
        const by = positions[j * 3 + 1];
        const bz = positions[j * 3 + 2];
        const squared = (ax - bx) ** 2 + (ay - by) ** 2 + (az - bz) ** 2;
        if (squared >= limitSquared) continue;
        const alpha = linkAlpha(Math.sqrt(squared), limit);
        if (alpha <= 0.003) continue;
        addLine(links, ax, ay, az, alpha * fade[i], bx, by, bz, alpha * fade[j]);
        links += 1;
        if (links === maxLinks) break pairs;
      }
    }

    // Bold only: the cursor acts as one more node.
    if (preset.pointer.links) {
      for (let i = 0; i < count && links < maxLinks; i += 1) {
        if (reach[i] <= 0.02) continue;
        const x = positions[i * 3];
        const y = positions[i * 3 + 1];
        const z = positions[i * 3 + 2];
        // The point under the cursor at this node's depth.
        const depth = (camera.z - z) * SCENE_TAN_HALF_FOV;
        const alpha = reach[i] * 0.55 * fade[i];
        addLine(
          links,
          x,
          y,
          z,
          alpha,
          camera.x + cursorX * depth,
          camera.y + cursorY * depth,
          z,
          alpha,
        );
        links += 1;
      }
    }

    lineVertexCount = links * 2;
  }

  // Fill the arrays with the first frame.
  step({
    dt: 0,
    pointerX: 0,
    pointerY: 0,
    pointerActive: false,
    scroll: 0,
    aspect: 1,
  });

  return {
    count,
    positions,
    radii,
    accents,
    glows,
    linePositions,
    lineAlphas,
    camera,
    get lineVertexCount() {
      return lineVertexCount;
    },
    step,
  };
}

export type Simulation = ReturnType<typeof createSimulation>;
