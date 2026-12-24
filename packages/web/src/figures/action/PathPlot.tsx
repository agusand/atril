import type { JSX, KeyboardEvent, PointerEvent } from "react";
import { texts } from "../../texts.ts";
import { bentMotion, HANDLES, LARGEST_BEND, REACH, realMotion, SPAN, type Experiment } from "./action.ts";
import { useSize } from "./use-size.ts";

const words = texts.figure;
const MARGIN = { left: 58, right: 18, top: 30, bottom: 30 };
/** Where the particle itself moves, beside the graph of its motion. */
const TRACK = 24;
const POINTS = 90;

interface Props {
  experiment: Experiment;
  onBend: (bends: Experiment["bends"]) => void;
  time: number | null;
  /** What the action is, for whoever cannot see the meter. Null while it is hidden. */
  measured: string | null;
}

/** Position against time: the real motion, and the path that the person bends by two points. */
export function PathPlot({ experiment, onBend, time, measured }: Props): JSX.Element {
  const [ref, { width, height }] = useSize<SVGSVGElement>();
  const { system, duration, bends } = experiment;
  const right = Math.max(MARGIN.left + 1, width - MARGIN.right);
  const middle = (height - MARGIN.bottom + MARGIN.top) / 2;
  const perMetre = Math.max(0, (height - MARGIN.top - MARGIN.bottom) / (2 * SPAN));
  const h = (t: number): number => MARGIN.left + ((right - MARGIN.left) * t) / duration;
  const v = (x: number): number => middle - x * perMetre;
  const real = (t: number): number => realMotion(system, duration, t).x;
  const mine = (t: number): number => bentMotion(experiment, t).x;
  const line = (x: (t: number) => number): string =>
    Array.from({ length: POINTS + 1 }, (_, i) => (i * duration) / POINTS).map((t, i) => `${i === 0 ? "M" : "L"}${h(t).toFixed(1)} ${v(x(t)).toFixed(1)}`).join("");

  const setBend = (index: number, value: number): void => {
    const limited = Math.round(Math.min(LARGEST_BEND, Math.max(-LARGEST_BEND, value)) * 100) / 100;
    onBend(index === 0 ? [limited, bends[1]] : [bends[0], limited]);
  };
  const places = HANDLES.map((part) => part * duration);
  const seconds = Array.from({ length: Math.floor(duration * 2 + 1e-9) + 1 }, (_, i) => i / 2);
  /** The name of the real motion goes on the side that the path leaves free. */
  const above = mine(duration / 2) >= real(duration / 2);
  const untouched = bends.every((value) => value === 0);

  return (
    <svg ref={ref} className="path-plot" role="group" aria-label={words.name}>
      <g aria-hidden="true">
        <line className="axis" x1={MARGIN.left} x2={right} y1={v(0)} y2={v(0)} />
        {seconds.map((t) => <line key={t} className="axis" x1={h(t)} x2={h(t)} y1={height - MARGIN.bottom} y2={height - MARGIN.bottom + 5} />)}
        <text x={MARGIN.left} y={height - 6}>0</text>
        <text x={right} y={height - 6} textAnchor="end">{words.time}: {words.seconds(duration)}</text>
        <text x={8} y={18}>{words.position}</text>
        <line className="track" x1={TRACK} x2={TRACK} y1={v(SPAN) + 4} y2={v(-SPAN) - 4} />
        {[REACH, -REACH].map((x) => <line key={x} className="axis" x1={TRACK} x2={MARGIN.left} y1={v(x)} y2={v(x)} />)}
        <path className="real" d={line(real)} />
        {HANDLES.map((part, i) => { const t = part * duration; return <line key={i} className="reach" x1={h(t)} x2={h(t)} y1={v(real(t))} y2={v(mine(t))} />; })}
        {!untouched && <text x={h(duration / 2) + (above ? 16 : -16)} y={v(real(duration / 2)) + (above ? 24 : -14)} textAnchor={above ? "start" : "end"}>{words.real}</text>}
        <path className="mine" d={line(mine)} />
        <circle className="pin" cx={h(0)} cy={v(-REACH)} r={6} />
        <circle className="pin" cx={right} cy={v(REACH)} r={6} />
        {time === null && width > 0 && <g className="moving mine"><circle cx={TRACK} cy={v(-REACH)} r={9} /></g>}
        {time !== null && [{ name: "real", x: real }, { name: "mine", x: mine }].map(({ name, x }) => (
          <g key={name} className={`moving ${name}`}>
            <circle cx={h(time)} cy={v(x(time))} r={5} /><circle cx={TRACK} cy={v(x(time))} r={9} />
          </g>
        ))}
        {untouched && width > 0 && <text className="hint" x={(MARGIN.left + right) / 2} y={v(-2.1)} textAnchor="middle">{words.hint}</text>}
      </g>
      {bends.map((bend, i) => (
        <Handle key={i} name={words.handles[i] ?? ""} at={{ x: h(places[i] ?? 0), y: v(mine(places[i] ?? 0)) }} bend={bend} describe={words.bends[i] ?? words.bends[0]} measured={measured}
          onSet={(value) => setBend(i, value)}
          onDrag={(clientY, top) => setBend(i, bend + (middle - (clientY - top)) / perMetre - mine(places[i] ?? 0))} />
      ))}
    </svg>
  );
}

interface HandleProps {
  name: string;
  at: { x: number; y: number };
  bend: number;
  describe: (metres: number) => string;
  measured: string | null;
  onSet: (bend: number) => void;
  onDrag: (clientY: number, top: number) => void;
}

/**
 * Keeps a finger on the handle from scrolling the page, which would end the drag. Browsers do not apply `touch-action`
 * to shapes inside an SVG, and React listens to touches passively, so the listener is added here.
 */
function holdTouch(element: SVGGElement | null): (() => void) | undefined {
  if (element === null) return undefined;
  const hold = (event: TouchEvent): void => event.preventDefault();
  element.addEventListener("touchstart", hold, { passive: false });
  return () => element.removeEventListener("touchstart", hold);
}

function Handle({ name, at, bend, describe, measured, onSet, onDrag }: HandleProps): JSX.Element {
  const drag = (event: PointerEvent<SVGGElement>): void => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const top = event.currentTarget.ownerSVGElement?.getBoundingClientRect().top;
    if (top !== undefined) onDrag(event.clientY, top);
  };
  const press = (event: KeyboardEvent): void => {
    const steps: Record<string, number> = {
      ArrowUp: bend + 0.05, ArrowRight: bend + 0.05, ArrowDown: bend - 0.05, ArrowLeft: bend - 0.05,
      PageUp: bend + 0.25, PageDown: bend - 0.25, Home: -LARGEST_BEND, End: LARGEST_BEND,
    };
    const next = steps[event.key];
    if (next === undefined) return;
    event.preventDefault();
    onSet(next);
  };
  return (
    <g
      ref={holdTouch} className="handle" role="slider" tabIndex={0} aria-orientation="vertical" aria-label={name}
      aria-valuemin={-LARGEST_BEND} aria-valuemax={LARGEST_BEND} aria-valuenow={bend}
      aria-valuetext={measured === null ? describe(bend) : `${describe(bend)}. ${measured}`}
      onKeyDown={press} onPointerMove={drag}
      onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); }}
    >
      <circle className="grip" cx={at.x} cy={at.y} r={26} />
      <circle className="ring" cx={at.x} cy={at.y} r={17} />
      <circle className="knob" cx={at.x} cy={at.y} r={10} />
    </g>
  );
}
