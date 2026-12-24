import "./action-figure.css";
import { useState, type JSX } from "react";
import { Icon } from "../../shell/Icon.tsx";
import { Tool } from "../../shell/Tool.tsx";
import { texts } from "../../texts.ts";
import { action, DURATION, excess, largestExcess, MASS, PERIOD, REACH, type Experiment, type System } from "./action.ts";
import type { Suggestion } from "./exploration.ts";
import { Meter } from "./Meter.tsx";
import { PathPlot } from "./PathPlot.tsx";
import { usePlayback } from "./use-playback.ts";

const words = texts.figure;
const systems: readonly System[] = ["free", "oscillator"];

interface Props {
  experiment: Experiment;
  onChange: (experiment: Experiment) => void;
  /** Before a prediction the path bends, but the action is not shown. */
  measuring: boolean;
  onUnveil?: () => void;
  /** What the person has not tried yet. */
  suggestion?: Suggestion | null;
  /** Leaves the choice of the force out. */
  fixedForce?: boolean;
  /** After opening the explanation, the figure can show the cases that it speaks of. */
  explained?: boolean;
}

/** Bend the path of a particle between two fixed ends, and see what its action does. */
export function ActionFigure({ experiment, onChange, measuring, onUnveil, suggestion = null, fixedForce = false, explained = false }: Props): JSX.Element {
  const { system, duration, bends } = experiment;
  const difference = excess(experiment);
  const [explored, setExplored] = useState({ low: Math.min(0, difference), high: Math.max(0, difference) });
  const { time, play, stop } = usePlayback(duration);

  const bend = (next: Experiment["bends"]): void => {
    const reached = excess({ ...experiment, bends: next });
    setExplored({ low: Math.min(explored.low, reached), high: Math.max(explored.high, reached) });
    onChange({ ...experiment, bends: next });
  };
  // Another force or another duration is another question, so what was explored starts again.
  const change = (next: Experiment): void => {
    stop();
    const reached = excess(next);
    setExplored({ low: Math.min(0, reached), high: Math.max(0, reached) });
    onChange(next);
  };
  const isBent = bends.some((value) => value !== 0);

  return (
    <section className="action-figure" aria-label={words.name}>
      <div className="setup">
        {!fixedForce && <fieldset className="switch">
          <legend className="visually-hidden">{words.system}</legend>
          {systems.map((name) => (
            <label key={name}><input type="radio" name="system" checked={system === name} onChange={() => change({ ...experiment, system: name })} /><span>{words.systems[name]}</span></label>
          ))}
        </fieldset>}
        <label className="duration">
          <span>{words.duration}</span>
          <span className="duration-track">
            <input
              type="range" min={DURATION.shortest} max={DURATION.longest} step={0.1} value={duration} aria-valuetext={words.seconds(duration)}
              onChange={(event) => change({ ...experiment, duration: event.target.valueAsNumber })}
            />
            {explained && system === "oscillator" && <small style={{ left: `${(100 * (PERIOD / 2 - DURATION.shortest)) / (DURATION.longest - DURATION.shortest)}%` }}>{words.halfPeriod}</small>}
          </span>
          <output>{words.seconds(duration)}</output>
        </label>
      </div>
      <div className="instrument">
        <PathPlot experiment={experiment} onBend={bend} time={time} measured={measuring ? `${words.action}: ${words.joules(action(experiment))}, ${words.difference(difference)}` : null} />
        <Meter value={difference} limit={largestExcess(system, duration)} explored={explored} veiled={!measuring} />
      </div>
      {measuring ? (
        <p className="readout"><b>{words.action} {words.joules(action(experiment))}</b> <span>{words.difference(difference)}</span></p>
      ) : (
        <p className="readout">{words.veiled} {onUnveil !== undefined && <Tool icon="eye" onClick={onUnveil}>{words.unveil}</Tool>}</p>
      )}
      {suggestion !== null && <p className="next-try" role="status">{words.suggestions[suggestion]}</p>}
      <div className="doing">
        <Tool icon="play" onClick={play}>{words.play}</Tool>
        {isBent && <Tool icon="again" onClick={() => bend([0, 0])}>{words.reset}</Tool>}
        {explained && !fixedForce && ([1, 2] as const).map((k) => (
          <Tool key={k} icon="eye" onClick={() => change({ system: "oscillator", duration: DURATION.longest, bends: k === 1 ? [0.8, 0] : [0, 0.8] })}>{words.example} <i>k</i> = {k}</Tool>
        ))}
      </div>
      <details className="assumptions"><summary className="tool"><Icon name="info" /><span>{words.assumptions}</span></summary><p>{words.assumed(MASS, REACH, PERIOD)}</p></details>
    </section>
  );
}
