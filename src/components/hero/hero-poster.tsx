// A static picture of the hero network, drawn as inline SVG on the server.
//
// It is the first frame of the "calm" 3D scene, projected with the same
// camera, so the 3D scene can fade in over it without a visible jump. It is
// also what stays on screen whenever the 3D scene does not run: small
// screens, touch devices, no WebGL, reduced motion, or no JavaScript.

import {
  POSTER,
  RING_GAP,
  buildNetwork,
  depthAlpha,
  linkAlpha,
  presets,
  projectToPoster,
} from "./network";

const preset = presets.calm;
const network = buildNetwork(preset);

const round = (value: number) => Math.round(value * 10) / 10;

const nodes = network.nodes.map((node) => {
  const p = projectToPoster(node.x, node.y, node.z);
  return {
    x: round(p.x),
    y: round(p.y),
    r: round(node.radius * p.scale),
    ring: round((node.radius + RING_GAP) * p.scale),
    accent: node.accent,
    opacity: round(depthAlpha(node.z, preset) * 100) / 100,
  };
});

const links = network.links.map(([a, b]) => {
  const from = network.nodes[a];
  const to = network.nodes[b];
  const distance = Math.hypot(from.x - to.x, from.y - to.y, from.z - to.z);
  return {
    key: `${a}-${b}`,
    from: nodes[a],
    to: nodes[b],
    opacity: Math.round(linkAlpha(distance, preset.linkDistance) * 100) / 100,
  };
});

export function HeroPoster({ className }: { className?: string }) {
  return (
    <svg
      viewBox={`0 0 ${POSTER.width} ${POSTER.height}`}
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <g stroke="var(--line-strong)" strokeWidth="1">
        {links.map((link) => (
          <line
            key={link.key}
            x1={link.from.x}
            y1={link.from.y}
            x2={link.to.x}
            y2={link.to.y}
            strokeOpacity={link.opacity}
          />
        ))}
      </g>
      {nodes.map((node, i) =>
        node.accent ? (
          <g key={i}>
            <circle
              cx={node.x}
              cy={node.y}
              r={node.ring}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="1"
              opacity="0.45"
            />
            <circle cx={node.x} cy={node.y} r={node.r} fill="var(--accent)" />
          </g>
        ) : (
          <circle
            key={i}
            cx={node.x}
            cy={node.y}
            r={node.r}
            fill="var(--muted)"
            opacity={node.opacity}
          />
        ),
      )}
    </svg>
  );
}
