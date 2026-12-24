import type { JSX } from "react";
import type { Link } from "../navigation.ts";
import { Icon } from "../shell/Icon.tsx";
import { Rich } from "../shell/Rich.tsx";
import { trunkOf } from "../study/shelves.ts";
import type { Program } from "../study/study-session.ts";
import { texts } from "../texts.ts";

/** How long the career is, and which of its stages can be studied. Said once, without listing them. */
export function Career({ program, described = false, toRoute }: { program: Program; described?: boolean; toRoute: Link }): JSX.Element {
  const { trunk, ready } = trunkOf(program);
  return (
    <section className="career">
      <h2>{texts.inicio.career}</h2>
      {described && <Rich as="p" html={program.description} />}
      <div className="stages" aria-hidden="true">{trunk.map(({ id }) => <i key={id} data-ready={ready.some((stage) => stage.id === id) || undefined} />)}</div>
      <p>{described ? texts.inicio.stageOf(trunk.length, ready) : texts.inicio.written(trunk.length, ready)}</p>
      <a className="tool" {...toRoute}><Icon name="route" /><span>{texts.toRoute}</span></a>
    </section>
  );
}
