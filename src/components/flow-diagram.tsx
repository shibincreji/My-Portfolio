import { useId } from "react";

// Architecture diagrams for the case studies, drawn as inline SVG from a
// small data description. Each diagram is rendered twice: left to right for
// wide screens and top to bottom for phones, so the text stays readable at
// 360px. Colours come from the theme variables, so both themes work.

export type FlowNode = {
  /** One or two short lines of text. */
  label: string[];
  /** Draws the box with the accent colour. Use for one node at most. */
  accent?: boolean;
};

export type FlowStage = {
  nodes: FlowNode[];
  /** Label for the arrows leaving this stage, as one or two short lines. */
  edge?: string[];
};

type Box = { x: number; y: number; w: number; h: number; node: FlowNode };

const NODE_FONT = 14;
const EDGE_FONT = 12;
const LINE_HEIGHT = 17;

function NodeBox({ box }: { box: Box }) {
  const { x, y, w, h, node } = box;
  const cx = x + w / 2;
  const cy = y + h / 2;
  const first = cy - ((node.label.length - 1) * LINE_HEIGHT) / 2;
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={8}
        fill="var(--bg)"
        stroke={node.accent ? "var(--accent)" : "var(--line-strong)"}
        strokeWidth={node.accent ? 1.75 : 1}
      />
      {node.label.map((line, i) => (
        <text
          key={line}
          x={cx}
          y={first + i * LINE_HEIGHT}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={NODE_FONT}
          fontWeight={500}
          fill="var(--fg)"
          className="font-sans"
        >
          {line}
        </text>
      ))}
    </g>
  );
}

function ArrowMarker({ id }: { id: string }) {
  return (
    <defs>
      <marker
        id={id}
        viewBox="0 0 8 8"
        refX="7"
        refY="4"
        markerWidth="7"
        markerHeight="7"
        orient="auto-start-reverse"
      >
        <path d="M0 0.5 7.5 4 0 7.5z" fill="var(--muted)" />
      </marker>
    </defs>
  );
}

function Horizontal({
  stages,
  labelId,
  className,
}: {
  stages: FlowStage[];
  labelId: string;
  className: string;
}) {
  const markerId = `${labelId}-h-arrow`;
  const PAD = 12;
  const BOX_W = 140;
  const BOX_H = 62;
  const GAP_X = 92;
  const GAP_Y = 14;

  const tallest = Math.max(...stages.map((s) => s.nodes.length));
  const innerH = tallest * BOX_H + (tallest - 1) * GAP_Y;
  const width = PAD * 2 + stages.length * BOX_W + (stages.length - 1) * GAP_X;
  const height = PAD * 2 + innerH;

  const columns: Box[][] = stages.map((stage, i) => {
    const colH = stage.nodes.length * BOX_H + (stage.nodes.length - 1) * GAP_Y;
    const top = PAD + (innerH - colH) / 2;
    return stage.nodes.map((node, j) => ({
      x: PAD + i * (BOX_W + GAP_X),
      y: top + j * (BOX_H + GAP_Y),
      w: BOX_W,
      h: BOX_H,
      node,
    }));
  });

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-labelledby={labelId}
      className={className}
      style={{ maxWidth: width }}
      width="100%"
    >
      <ArrowMarker id={markerId} />
      {columns.slice(0, -1).map((column, i) => {
        const next = columns[i + 1];
        const edge = stages[i].edge;
        const centres = [...column, ...next].map((b) => b.y + b.h / 2);
        const labelBase = Math.min(...centres) - 10;
        const midX = column[0].x + BOX_W + GAP_X / 2;
        return (
          <g key={i}>
            {column.flatMap((a) =>
              next.map((b) => (
                <line
                  key={`${a.y}-${b.y}`}
                  x1={a.x + a.w}
                  y1={a.y + a.h / 2}
                  x2={b.x - 3}
                  y2={b.y + b.h / 2}
                  stroke="var(--muted)"
                  strokeWidth={1}
                  markerEnd={`url(#${markerId})`}
                />
              )),
            )}
            {edge?.map((line, k) => (
              <text
                key={line}
                x={midX}
                y={labelBase - (edge.length - 1 - k) * 14}
                textAnchor="middle"
                fontSize={EDGE_FONT}
                fill="var(--muted)"
                className="font-mono"
              >
                {line}
              </text>
            ))}
          </g>
        );
      })}
      {columns.flat().map((box) => (
        <NodeBox key={`${box.x}-${box.y}`} box={box} />
      ))}
    </svg>
  );
}

function Vertical({
  stages,
  labelId,
  className,
}: {
  stages: FlowStage[];
  labelId: string;
  className: string;
}) {
  const markerId = `${labelId}-v-arrow`;
  const WIDTH = 340;
  const PAD = 10;
  const BOX_H = 58;
  const GAP_X = 10;
  const GAP_Y = 70;
  const SINGLE_W = 220;
  const CHAR_W = EDGE_FONT * 0.62;

  const height = PAD * 2 + stages.length * BOX_H + (stages.length - 1) * GAP_Y;

  const rows: Box[][] = stages.map((stage, i) => {
    const n = stage.nodes.length;
    const w = n === 1 ? SINGLE_W : (WIDTH - PAD * 2 - (n - 1) * GAP_X) / n;
    const rowW = n * w + (n - 1) * GAP_X;
    const left = (WIDTH - rowW) / 2;
    return stage.nodes.map((node, j) => ({
      x: left + j * (w + GAP_X),
      y: PAD + i * (BOX_H + GAP_Y),
      w,
      h: BOX_H,
      node,
    }));
  });

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${height}`}
      role="img"
      aria-labelledby={labelId}
      className={className}
      style={{ maxWidth: WIDTH }}
      width="100%"
    >
      <ArrowMarker id={markerId} />
      {rows.slice(0, -1).map((row, i) => {
        const next = rows[i + 1];
        const text = stages[i].edge?.join(" ");
        const midY = row[0].y + BOX_H + GAP_Y / 2;
        const chipW = text ? text.length * CHAR_W + 16 : 0;
        return (
          <g key={i}>
            {row.flatMap((a) =>
              next.map((b) => (
                <line
                  key={`${a.x}-${b.x}`}
                  x1={a.x + a.w / 2}
                  y1={a.y + a.h}
                  x2={b.x + b.w / 2}
                  y2={b.y - 3}
                  stroke="var(--muted)"
                  strokeWidth={1}
                  markerEnd={`url(#${markerId})`}
                />
              )),
            )}
            {text ? (
              <>
                <rect
                  x={WIDTH / 2 - chipW / 2}
                  y={midY - 11}
                  width={chipW}
                  height={22}
                  rx={4}
                  fill="var(--surface)"
                />
                <text
                  x={WIDTH / 2}
                  y={midY}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={EDGE_FONT}
                  fill="var(--muted)"
                  className="font-mono"
                >
                  {text}
                </text>
              </>
            ) : null}
          </g>
        );
      })}
      {rows.flat().map((box) => (
        <NodeBox key={`${box.x}-${box.y}`} box={box} />
      ))}
    </svg>
  );
}

export function FlowDiagram({
  description,
  stages,
  caption,
}: {
  /** Plain-language description of the flow, read by screen readers. */
  description: string;
  stages: FlowStage[];
  caption?: string;
}) {
  const labelId = `flow-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <figure className="my-8">
      <p id={labelId} className="sr-only">
        Architecture diagram. {description}
      </p>
      <div className="flex justify-center rounded-lg border border-line bg-surface p-4 sm:p-6">
        <Horizontal
          stages={stages}
          labelId={labelId}
          className="hidden md:block"
        />
        <Vertical stages={stages} labelId={labelId} className="md:hidden" />
      </div>
      {caption ? (
        <figcaption className="mt-3 text-sm leading-relaxed text-muted">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
