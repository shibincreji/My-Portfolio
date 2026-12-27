"use client";

// Decides whether the hero shows the 3D scene or the static poster, and loads
// the 3D code only when it will be used.
//
// The poster is passed in as children. It is server-rendered HTML, so it is on
// screen from the first paint and stays there until the 3D scene has drawn its
// first frame. The hero text and buttons live outside this component and never
// wait for any of this.
//
// The 3D scene runs only when all of these hold:
//   - the screen is at least 768px wide
//   - the main pointer is a mouse or trackpad (not a touch device)
//   - the visitor has not asked for reduced motion or reduced data
//   - the browser has hardware-accelerated WebGL 2

import {
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
  type ComponentType,
  type ReactNode,
} from "react";
import type { HeroSceneProps } from "./hero-scene";
import { BLEED, HERO_PRESET, isHeroPresetName } from "./network";

const QUERIES = {
  wideScreen: "(min-width: 768px)",
  finePointer: "(hover: hover) and (pointer: fine)",
  reducedMotion: "(prefers-reduced-motion: reduce)",
} as const;

let webglSupport: boolean | undefined;

/** True when the browser offers WebGL 2 on real graphics hardware. */
function hasWebGL() {
  if (webglSupport === undefined) {
    try {
      const context = document
        .createElement("canvas")
        .getContext("webgl2", { failIfMajorPerformanceCaveat: true });
      webglSupport = context !== null;
      context?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      webglSupport = false;
    }
  }
  return webglSupport;
}

function subscribeToDevice(onChange: () => void) {
  const lists = Object.values(QUERIES).map((query) => window.matchMedia(query));
  lists.forEach((list) => list.addEventListener("change", onChange));
  return () => {
    lists.forEach((list) => list.removeEventListener("change", onChange));
  };
}

function canRun3D() {
  const saveData =
    (navigator as Navigator & { connection?: { saveData?: boolean } })
      .connection?.saveData === true;
  return (
    window.matchMedia(QUERIES.wideScreen).matches &&
    window.matchMedia(QUERIES.finePointer).matches &&
    !window.matchMedia(QUERIES.reducedMotion).matches &&
    !saveData &&
    hasWebGL()
  );
}

const subscribeToNothing = () => () => {};

/** The preset constant, unless the address says `?hero=bold` or `?hero=calm`. */
function readPreset() {
  const requested = new URLSearchParams(window.location.search).get("hero");
  return isHeroPresetName(requested) ? requested : HERO_PRESET;
}

/** Runs `task` once the page has loaded and the browser has a quiet moment. */
function whenPageIsInteractive(task: () => void) {
  let idleHandle: number | undefined;
  let timer: number | undefined;
  const schedule = () => {
    if (typeof window.requestIdleCallback === "function") {
      idleHandle = window.requestIdleCallback(task, { timeout: 2000 });
    } else {
      timer = window.setTimeout(task, 300);
    }
  };
  if (document.readyState === "complete") schedule();
  else window.addEventListener("load", schedule, { once: true });
  return () => {
    window.removeEventListener("load", schedule);
    if (idleHandle !== undefined) window.cancelIdleCallback(idleHandle);
    if (timer !== undefined) window.clearTimeout(timer);
  };
}

type SceneComponent = ComponentType<HeroSceneProps>;

export function HeroVisual({ children }: { children: ReactNode }) {
  // Both are false / the default on the server and during hydration.
  const capable = useSyncExternalStore(subscribeToDevice, canRun3D, () => false);
  const preset = useSyncExternalStore(
    subscribeToNothing,
    readPreset,
    () => HERO_PRESET,
  );

  const [Scene, setScene] = useState<SceneComponent | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const enabled = capable && !failed;

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    const cancel = whenPageIsInteractive(() => {
      import("./hero-scene").then(
        (module) => {
          if (!cancelled) setScene(() => module.default);
        },
        () => {
          if (!cancelled) setFailed(true);
        },
      );
    });
    return () => {
      cancelled = true;
      cancel();
      // The scene is unmounted when this turns off, so the poster must show.
      setReady(false);
    };
  }, [enabled]);

  const handleReady = useCallback(() => setReady(true), []);
  const handleError = useCallback(() => setFailed(true), []);

  const showScene = enabled && Scene !== null;
  const live = showScene && ready;

  return (
    <div
      className="relative"
      data-hero={live ? "3d" : showScene ? "starting" : "poster"}
      data-hero-preset={preset}
    >
      <div
        className={`transition-opacity duration-500 ease-out ${live ? "opacity-0" : "opacity-100"}`}
      >
        {children}
      </div>
      {showScene ? (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute transition-opacity duration-500 ease-out ${live ? "opacity-100" : "opacity-0"}`}
          style={{ inset: `${-BLEED * 100}%` }}
        >
          <Scene
            key={preset}
            preset={preset}
            onReady={handleReady}
            onError={handleError}
          />
        </div>
      ) : null}
    </div>
  );
}
