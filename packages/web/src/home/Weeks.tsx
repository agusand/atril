import type { JSX } from "react";
import type { SummaryAnswer } from "../saving/reader.ts";
import { useBench } from "../shell/bench.ts";
import { nameOf } from "../shell/places.ts";
import { Sign } from "../shell/Sign.tsx";
import { apart, mondayOf, weeksOf } from "../study/dates.ts";
import { statusOf } from "../study/route.ts";
import { keyOf } from "../study/studies.ts";
import { texts } from "../texts.ts";

const words = texts.inicio;
const [MOST_WEEKS, MOST_IN_ONE] = [4, 6];

/** What was finished in the last weeks. What was marked at once is not work of that day, so it is only said that it is not here. */
export function Weeks({ done }: { done: SummaryAnswer["programs"][number]["done"] }): JSX.Element {
  const { programs, view: { studies }, now, toSubject } = useBench();
  const { single, atOnce } = apart(done);
  const weeks = weeksOf(programs, studies, single).slice(0, MOST_WEEKS);
  const current = mondayOf(Date.now());
  const last = mondayOf(current - 1);
  return (
    <section>
      <h3>{words.weeks}</h3>
      {weeks.length === 0 && <p className="empty">{words.noWeeks}</p>}
      {weeks.map(({ monday, subjects }) => (
        <div className="week" key={monday}>
          <h4 className="faint">{monday === current ? words.week.this : monday === last ? words.week.last : words.week.of(monday)}</h4>
          <ul>{subjects.slice(0, MOST_IN_ONE).map((subject) => (
            <li key={keyOf(subject)}><a {...toSubject(subject)}>
              <Sign isProblem={"exercise" in subject} status={statusOf(subject, studies, now)} />
              <span>{nameOf(subject)}{"activity" in subject && <span className="faint"> {subject.title}</span>}</span>
            </a></li>
          ))}</ul>
          {subjects.length > MOST_IN_ONE && <p className="faint">{words.more(subjects.length - MOST_IN_ONE)}</p>}
        </div>
      ))}
      {atOnce > 0 && <p className="faint at-once">{words.atOnce(atOnce)}</p>}
    </section>
  );
}
