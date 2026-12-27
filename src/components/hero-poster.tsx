// A static picture of a network of connected nodes, drawn as inline SVG.
// In Phase B it is the hero graphic. In Phase C it becomes the fallback shown
// in place of the 3D scene on small screens, touch devices, browsers without
// WebGL and under reduced motion.
//
// The layout is generated once from a fixed seed, so every build produces the
// same picture and the server and client markup match.

const WIDTH = 560;
const HEIGHT = 520;
const NODE_COUNT = 38;
const MIN_GAP = 58;
const LINK_DISTANCE = 118;

type Node = { x: number; y: number; r: number; accent: boolean };

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildNetwork() {
  const random = mulberry32(20261227);
  const nodes: Node[] = [];
  let attempts = 0;
  while (nodes.length < NODE_COUNT && attempts < 4000) {
    attempts += 1;
    const x = 24 + random() * (WIDTH - 48);
    const y = 24 + random() * (HEIGHT - 48);
    if (nodes.some((n) => Math.hypot(n.x - x, n.y - y) < MIN_GAP)) continue;
    nodes.push({
      x: Math.round(x * 10) / 10,
      y: Math.round(y * 10) / 10,
      r: Math.round((1.6 + random() * 2.6) * 10) / 10,
      accent: false,
    });
  }

  const links: [number, number][] = [];
  for (let i = 0; i < nodes.length; i += 1) {
    for (let j = i + 1; j < nodes.length; j += 1) {
      const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
      if (d < LINK_DISTANCE) links.push([i, j]);
    }
  }

  // Highlight the few best-connected nodes with the accent colour.
  const degree = nodes.map(
    (_, i) => links.filter(([a, b]) => a === i || b === i).length,
  );
  [...degree.keys()]
    .sort((a, b) => degree[b] - degree[a])
    .slice(0, 4)
    .forEach((i) => {
      nodes[i].accent = true;
      nodes[i].r = 4.5;
    });

  return { nodes, links };
}

const network = buildNetwork();

export function HeroPoster({ className }: { className?: string }) {
  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <g stroke="var(--line-strong)" strokeWidth="1" opacity="0.55">
        {network.links.map(([a, b]) => (
          <line
            key={`${a}-${b}`}
            x1={network.nodes[a].x}
            y1={network.nodes[a].y}
            x2={network.nodes[b].x}
            y2={network.nodes[b].y}
          />
        ))}
      </g>
      {network.nodes.map((node, i) =>
        node.accent ? (
          <g key={i}>
            <circle
              cx={node.x}
              cy={node.y}
              r={node.r + 6}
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
          />
        ),
      )}
    </svg>
  );
}
