"use client";

// The 3D hero: a slow network of connected nodes that reacts to the cursor.
//
// This file and everything it imports (three.js, React Three Fiber) is loaded
// in its own chunk, only on devices that will show it. See hero-visual.tsx.
//
// React Three Fiber is used through `createRoot` with only the three.js
// classes the scene needs, instead of `<Canvas>`, which registers all of
// three.js and cannot be tree-shaken (see the "Custom Canvas" section of the
// React Three Fiber docs).

import {
  createRoot,
  extend,
  useFrame,
  useThree,
  type RootState,
} from "@react-three/fiber";
import { Component, useEffect, useMemo, useRef, type ReactNode } from "react";
import {
  BufferAttribute,
  BufferGeometry,
  DynamicDrawUsage,
  LineSegments,
  Points,
  ShaderMaterial,
} from "three";
import {
  CAMERA,
  RING_GAP,
  SCENE_FOV,
  SCENE_TAN_HALF_FOV,
  presets,
  type HeroPreset,
  type HeroPresetName,
} from "./network";
import { createSimulation } from "./simulation";

extend({ BufferAttribute, BufferGeometry, LineSegments, Points, ShaderMaterial });

// Colours are passed to the shaders exactly as CSS states them, and written
// out unchanged, so the scene matches the SVG poster and the rest of the page.

const pointVertexShader = /* glsl */ `
  attribute float aRadius;
  attribute float aAccent;
  attribute float aGlow;
  uniform float uPixelsPerUnit;
  uniform float uRingGap;
  uniform float uDepthFade;
  uniform float uZNear;
  uniform float uZFar;
  varying float vAccent;
  varying float vGlow;
  varying float vAlpha;
  varying float vDisc;
  varying float vPixel;

  void main() {
    vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * viewPosition;

    // Sizes are in device pixels from here on.
    float scale = uPixelsPerUnit / -viewPosition.z;
    float disc = max(aRadius * (1.0 + 0.55 * aGlow) * scale, 0.75);
    float sprite = disc + aAccent * uRingGap * scale + 1.5;
    gl_PointSize = 2.0 * sprite;
    vDisc = disc / sprite;
    vPixel = 1.0 / sprite;
    vAccent = aAccent;
    vGlow = aGlow;

    // Fade out toward the canvas edge, and with depth where the preset asks.
    vec2 screen = gl_Position.xy / gl_Position.w;
    float edge = 1.0 - smoothstep(0.82, 1.0, max(abs(screen.x), abs(screen.y)));
    float depth = clamp((uZNear - position.z) / (uZNear - uZFar), 0.0, 1.0);
    vAlpha = edge * (1.0 - uDepthFade * depth);
  }
`;

const pointFragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uAccentColor;
  varying float vAccent;
  varying float vGlow;
  varying float vAlpha;
  varying float vDisc;
  varying float vPixel;

  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float disc = 1.0 - smoothstep(vDisc - 0.5 * vPixel, vDisc + 0.5 * vPixel, d);
    // Accent nodes get a thin ring around them.
    float ringDistance = abs(d - (1.0 - 1.5 * vPixel));
    float ring = vAccent * 0.45 * (1.0 - smoothstep(0.25 * vPixel, 1.25 * vPixel, ringDistance));
    float alpha = max(disc, ring) * vAlpha;
    if (alpha < 0.004) discard;
    vec3 color = mix(uColor, uAccentColor, clamp(vAccent + vGlow, 0.0, 1.0));
    gl_FragColor = vec4(color, alpha);
  }
`;

const lineVertexShader = /* glsl */ `
  attribute float aAlpha;
  uniform float uBoost;
  varying float vAlpha;

  void main() {
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    vec2 screen = gl_Position.xy / gl_Position.w;
    float edge = 1.0 - smoothstep(0.82, 1.0, max(abs(screen.x), abs(screen.y)));
    vAlpha = min(aAlpha * uBoost, 1.0) * edge;
  }
`;

const lineFragmentShader = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;

  void main() {
    gl_FragColor = vec4(uColor, vAlpha);
  }
`;

type Rgb = [number, number, number];

/** Reads a `#rrggbb` design token from the page, as 0 to 1 values. */
function readToken(name: string, fallback: Rgb): Rgb {
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  const match = /^#([0-9a-f]{6})$/i.exec(value);
  if (!match) return fallback;
  const hex = parseInt(match[1], 16);
  return [(hex >> 16) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255];
}

function Network({
  preset,
  onFirstFrame,
}: {
  preset: HeroPreset;
  onFirstFrame: () => void;
}) {
  const simulation = useMemo(() => createSimulation(preset), [preset]);
  const canvas = useThree((state) => state.gl.domElement);

  const pointGeometry = useRef<BufferGeometry>(null);
  const lineGeometry = useRef<BufferGeometry>(null);
  const pointMaterial = useRef<ShaderMaterial>(null);
  const lineMaterial = useRef<ShaderMaterial>(null);
  // Cursor position in the window. It is compared with where the canvas is on
  // every frame, so it stays right while the page scrolls under a still cursor.
  const pointer = useRef({ clientX: 0, clientY: 0, active: false });
  const frames = useRef(0);

  const pointMaterialOptions = useMemo(
    () => ({
      vertexShader: pointVertexShader,
      fragmentShader: pointFragmentShader,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uColor: { value: [0.6, 0.6, 0.6] },
        uAccentColor: { value: [0.8, 0.9, 0.3] },
        uPixelsPerUnit: { value: 1 },
        uRingGap: { value: RING_GAP },
        uDepthFade: { value: preset.depthFade },
        uZNear: { value: preset.zMax },
        uZFar: { value: preset.zMin },
      },
    }),
    [preset],
  );

  const lineMaterialOptions = useMemo(
    () => ({
      vertexShader: lineVertexShader,
      fragmentShader: lineFragmentShader,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uColor: { value: [0.4, 0.4, 0.45] },
        uBoost: { value: 1 },
      },
    }),
    [],
  );

  // Follow the cursor anywhere in the window, not just over the canvas, so the
  // scene also reacts while the cursor is over the hero text.
  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      pointer.current.clientX = event.clientX;
      pointer.current.clientY = event.clientY;
      pointer.current.active = true;
    };
    const onLeave = () => {
      pointer.current.active = false;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
    };
  }, []);

  // Take the colours from the page's design tokens, and again whenever the
  // theme changes.
  useEffect(() => {
    const apply = () => {
      const points = pointMaterial.current;
      const lines = lineMaterial.current;
      if (!points || !lines) return;
      points.uniforms.uColor.value = readToken("--muted", [0.6, 0.6, 0.6]);
      points.uniforms.uAccentColor.value = readToken("--accent", [0.8, 0.9, 0.3]);
      lines.uniforms.uColor.value = readToken("--line-strong", [0.4, 0.4, 0.45]);
    };
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, []);

  useFrame((state, delta) => {
    const points = pointGeometry.current;
    const lines = lineGeometry.current;
    if (!points || !lines || !pointMaterial.current || !lineMaterial.current) {
      return;
    }

    const rect = canvas.getBoundingClientRect();
    const hasSize = rect.width > 0 && rect.height > 0;
    simulation.step({
      dt: delta,
      pointerX: hasSize
        ? ((pointer.current.clientX - rect.left) / rect.width) * 2 - 1
        : 0,
      pointerY: hasSize
        ? 1 - ((pointer.current.clientY - rect.top) / rect.height) * 2
        : 0,
      pointerActive: hasSize && pointer.current.active,
      scroll: window.scrollY / Math.max(window.innerHeight, 1),
      aspect: state.size.width / Math.max(state.size.height, 1),
    });

    points.attributes.position.needsUpdate = true;
    points.attributes.aGlow.needsUpdate = true;
    lines.attributes.position.needsUpdate = true;
    lines.attributes.aAlpha.needsUpdate = true;
    lines.setDrawRange(0, simulation.lineVertexCount);

    state.camera.position.set(
      simulation.camera.x,
      simulation.camera.y,
      simulation.camera.z,
    );

    const dpr = state.viewport.dpr;
    pointMaterial.current.uniforms.uPixelsPerUnit.value =
      (state.size.height * dpr) / (2 * SCENE_TAN_HALF_FOV);
    // WebGL lines are one device pixel wide, so they look fainter on dense
    // screens. Make up for it with opacity.
    lineMaterial.current.uniforms.uBoost.value = Math.min(dpr, 1.6);

    // The second frame runs after the first one has been drawn.
    frames.current += 1;
    if (frames.current === 2) onFirstFrame();
  });

  return (
    <>
      <lineSegments frustumCulled={false} renderOrder={0}>
        <bufferGeometry ref={lineGeometry}>
          <bufferAttribute
            attach="attributes-position"
            args={[simulation.linePositions, 3]}
            usage={DynamicDrawUsage}
          />
          <bufferAttribute
            attach="attributes-aAlpha"
            args={[simulation.lineAlphas, 1]}
            usage={DynamicDrawUsage}
          />
        </bufferGeometry>
        <shaderMaterial ref={lineMaterial} args={[lineMaterialOptions]} />
      </lineSegments>
      <points frustumCulled={false} renderOrder={1}>
        <bufferGeometry ref={pointGeometry}>
          <bufferAttribute
            attach="attributes-position"
            args={[simulation.positions, 3]}
            usage={DynamicDrawUsage}
          />
          <bufferAttribute
            attach="attributes-aRadius"
            args={[simulation.radii, 1]}
          />
          <bufferAttribute
            attach="attributes-aAccent"
            args={[simulation.accents, 1]}
          />
          <bufferAttribute
            attach="attributes-aGlow"
            args={[simulation.glows, 1]}
            usage={DynamicDrawUsage}
          />
        </bufferGeometry>
        <shaderMaterial ref={pointMaterial} args={[pointMaterialOptions]} />
      </points>
    </>
  );
}

/** Reports a crash inside the scene instead of taking the page down. */
class SceneBoundary extends Component<
  { onError: () => void; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export type HeroSceneProps = {
  preset: HeroPresetName;
  /** Called once the first frame is on screen. */
  onReady: () => void;
  /** Called if WebGL fails or the scene crashes. The poster takes over. */
  onError: () => void;
};

export default function HeroScene({ preset, onReady, onError }: HeroSceneProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const config = presets[preset];

    // A fresh canvas per mount: a canvas whose WebGL context was released
    // cannot be used again.
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "display:block;width:100%;height:100%";
    host.appendChild(canvas);

    let closed = false;
    const fail = () => {
      if (!closed) onError();
    };
    canvas.addEventListener("webglcontextlost", fail);

    const measure = () => {
      const rect = host.getBoundingClientRect();
      return {
        width: rect.width,
        height: rect.height,
        top: rect.top,
        left: rect.left,
      };
    };

    const root = createRoot(canvas);
    let getState: (() => RootState) | undefined;
    let onScreen = true;

    // Draw only while the hero is on screen and the tab is visible.
    const syncLoop = () => {
      if (!getState) return;
      const next = onScreen && !document.hidden ? "always" : "never";
      const state = getState();
      if (state.frameloop !== next) state.setFrameloop(next);
    };

    try {
      root
        .configure({
          size: measure(),
          dpr: [1, config.maxDpr],
          flat: true,
          gl: { antialias: true, alpha: true, powerPreference: "low-power" },
          camera: {
            fov: SCENE_FOV,
            near: 0.1,
            far: 100,
            position: [0, 0, CAMERA.distance],
          },
        })
        .catch(fail);
      getState = root.render(
        <SceneBoundary onError={fail}>
          <Network preset={config} onFirstFrame={onReady} />
        </SceneBoundary>,
      ).getState;
    } catch {
      fail();
    }

    const resizeObserver = new ResizeObserver(() => {
      const size = measure();
      if (size.width > 0 && size.height > 0) {
        getState?.().setSize(size.width, size.height, size.top, size.left);
      }
    });
    resizeObserver.observe(host);

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      syncLoop();
    });
    intersectionObserver.observe(host);
    document.addEventListener("visibilitychange", syncLoop);
    syncLoop();

    return () => {
      closed = true;
      canvas.removeEventListener("webglcontextlost", fail);
      document.removeEventListener("visibilitychange", syncLoop);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      root.unmount();
      canvas.remove();
    };
  }, [preset, onReady, onError]);

  return <div ref={hostRef} className="h-full w-full" />;
}
