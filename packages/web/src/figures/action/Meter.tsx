import type { JSX } from "react";
import { texts } from "../../texts.ts";
import { useSize } from "./use-size.ts";

const words = texts.figure;

interface Props {
  /** Action of the path minus that of the real motion, in J·s. */
  value: number;
  limit: number;
  explored: { low: number; high: number };
  veiled: boolean;
}

/** How far the action is from that of the real motion, and how far it has been. */
export function Meter({ value, limit, explored, veiled }: Props): JSX.Element {
  const [ref, { width, height }] = useSize<SVGSVGElement>();
  const middle = height / 2;
  // The names of the two ends go outside the well, above and below.
  const y = (amount: number): number => middle - (amount / limit) * (middle - 30);
  const bar = { x: width - 36, width: 24 };
  return (
    <svg ref={ref} className="meter" aria-hidden="true" data-veiled={veiled || undefined}>
      <rect className="well" x={bar.x} width={bar.width} y={26} height={Math.max(0, height - 52)} rx={2} />
      {!veiled && <rect className="explored" x={bar.x} width={bar.width} y={y(explored.high)} height={Math.max(0, y(explored.low) - y(explored.high))} />}
      <line className="level" x1={0} x2={width} y1={middle} y2={middle} />
      {!veiled && <path className="needle" transform={`translate(${bar.x} ${y(value)})`} d={`M-14 -8L0 0L-14 8Z M0 -1.5H${bar.width}V1.5H0Z`} />}
      {veiled && <text className="unknown" x={bar.x + bar.width / 2} y={middle - 18} textAnchor="middle">?</text>}
      <text x={width - 12} y={18} textAnchor="end">{words.more}</text>
      <text x={width - 12} y={height - 9} textAnchor="end">{words.less}</text>
    </svg>
  );
}
