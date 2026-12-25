import { useState, type JSX, type ReactNode } from "react";
import type { Link, Navigation } from "../navigation.ts";
import { addressOfProgram, HOME } from "../study/address.ts";
import { notesOf } from "../study/notes.ts";
import type { Undoable } from "../study/undo.ts";
import { texts } from "../texts.ts";
import { PHONE, useMedia } from "./use-media.ts";
import { useBench } from "./bench.ts";
import { Dialogue } from "./Dialogue.tsx";
import { Icon } from "./Icon.tsx";
import { Mark } from "./Mark.tsx";
import type { Mood } from "./mood.ts";
import { sections, type Section, type SectionLink } from "./sections.ts";
import { Shortcuts } from "./Shortcuts.tsx";
import { Keys, Tool } from "./Tool.tsx";

const words = texts.shell;

/** On the phone there is room for these; the others are behind the last one. */
const ON_THE_PHONE = 4;

export type Layer = "palette" | "shortcuts" | "more" | null;
/** Where one is, from the largest to the smallest. */
export interface Crumb { text: string; path: string }

interface Props {
  section: Section;
  crumbs: readonly Crumb[];
  navigation: Pick<Navigation, "hasBack" | "hasForward">;
  mood: Mood;
  onSwitchMood: () => void;
  layer: Layer;
  onLayer: (layer: Layer) => void;
  onChoose: (program: string) => void;
  /** What was just said, to take it back. */
  said: Undoable | null;
  onUndo: () => void;
  onDismiss: () => void;
  /** Whether it is saved, and what belongs to the session that is open. */
  tools: ReactNode;
  /** The tutor, at the side, or null while it is closed. */
  tutor: ReactNode;
  /** What has to be known on any screen. */
  notices: ReactNode;
  children: ReactNode;
}

/** What stays: the bar with where one can go, the header with where one is, and between them the screen. */
export function Shell(props: Props): JSX.Element {
  const { section, crumbs, navigation, mood, onSwitchMood, layer, onLayer, onChoose, said, onUndo, onDismiss, tools, tutor, notices, children } = props;
  const { programs, program, view, to } = useBench();
  const close = (): void => onLayer(null);
  const doubts = notesOf([program], view.studies).filter(({ isOpenDoubt }) => isOpenDoubt).length;
  const moodTip = texts.mood[mood === "day" ? "night" : "day"];
  const moodIcon = mood === "day" ? "moon" : "sun";
  const entry = (each: SectionLink): JSX.Element => <Entry key={each.section} {...each} link={to(each.path)} isHere={each.section === section} doubts={each.section === "notes" ? doubts : 0} onGo={close} />;
  // On the phone the tutor takes the whole screen, and what is behind it takes no focus.
  const isBehind = useMedia(PHONE) && tutor !== null;
  const up = crumbs.length > 2 ? crumbs.at(-2) : undefined;
  return (
    <div className="shell" data-with-tutor={tutor !== null || undefined}>
      <nav className="bar" aria-label={words.main}>
        <a className="brand" {...to(HOME)}><Mark />{texts.brand}</a>
        <button type="button" className="search" onClick={() => onLayer("palette")}><Icon name="search" /><span>{words.search}</span><Keys>Ctrl K</Keys></button>
        {sections.slice(0, 1).map(entry)}
        <p className="group">{words.programs}</p>
        {programs.map((each) => (
          <ProgramEntry key={each.id} title={each.title} link={to(addressOfProgram(each.id))} onChoose={() => onChoose(each.id)}>{each === program && <div className="inside-program">{sections.slice(1).map(entry)}</div>}</ProgramEntry>
        ))}
        <div className="bar-foot">
          <Tool icon={moodIcon} tip={moodTip} side="up" onClick={onSwitchMood} />
          <Tool icon="keyboard" tip={words.shortcuts} keys="?" side="up" onClick={() => onLayer("shortcuts")} />
        </div>
      </nav>

      <div className="panel" inert={isBehind}>
        <header className="top">
          <div className="arrows">
            <Tool icon="back" tip={words.back} keys="Alt ←" disabled={!navigation.hasBack} onClick={() => history.back()} />
            <Tool icon="forward" tip={words.forward} keys="Alt →" disabled={!navigation.hasForward} onClick={() => history.forward()} />
          </div>
          {up === undefined ? <span className="small-mark"><Mark /></span> : <a className="tool up" {...to(up.path)} aria-label={words.up}><Icon name="back" /></a>}
          <ol className="crumbs" aria-label={words.where}>{crumbs.map(({ text, path }, i) => (
            <li key={path}>{i === crumbs.length - 1 ? <span aria-current="page">{text}</span> : <a {...to(path)}>{text}</a>}</li>
          ))}</ol>
          {tools}
          <Tool icon="search" tip={words.search} side="left" className="small-search" onClick={() => onLayer("palette")} />
        </header>
        <div className="notices">{notices}</div>
        {children}
        <Toast said={said} onUndo={onUndo} onDismiss={onDismiss} />
      </div>

      <nav className="tabs" aria-label={words.main} inert={isBehind}>
        {sections.slice(0, ON_THE_PHONE).map(entry)}
        <button type="button" className="entry" aria-current={sections.slice(ON_THE_PHONE).some((each) => each.section === section) ? "page" : undefined} onClick={() => onLayer("more")}><Icon name="others" /><span>{words.others}</span></button>
      </nav>
      {tutor}

      <Dialogue isOpen={layer === "more"} onClose={close} name={words.others} className="tray">
        {sections.slice(ON_THE_PHONE).map(entry)}
        <button type="button" className="entry" onClick={onSwitchMood}><Icon name={moodIcon} /><span>{moodTip}</span></button>
        <button type="button" className="entry" onClick={() => onLayer("palette")}><Icon name="search" /><span>{words.search}</span></button>
      </Dialogue>
      <Dialogue isOpen={layer === "shortcuts"} onClose={close} name={words.shortcuts} className="shortcuts"><Shortcuts onClose={close} /></Dialogue>
    </div>
  );
}

function ProgramEntry({ title, link, onChoose, children }: { title: string; link: Link; onChoose: () => void; children: ReactNode }): JSX.Element {
  return <><a className="entry program-entry" {...link} onClick={(event) => { onChoose(); link.onClick(event); }}><Icon name="program" /><span>{title}</span></a>{children}</>;
}

function Entry({ section, icon, keys, link, isHere, doubts, onGo }: SectionLink & { link: Link; isHere: boolean; doubts: number; onGo: () => void }): JSX.Element {
  return (
    <a className="entry" {...link} aria-current={isHere ? "page" : undefined} onClick={(event) => { onGo(); link.onClick(event); }}>
      <Icon name={icon} /><span>{words.sections[section]}</span>
      {doubts > 0 && <span className="tally" aria-label={words.doubts(doubts)}>{doubts}</span>}
      <Keys>{keys}</Keys>
    </a>
  );
}

const SHOWN_MS = 7000;

/** What was just said. Its place is always there, so that whoever listens hears each one. */
function Toast({ said, onUndo, onDismiss }: Pick<Props, "said" | "onUndo" | "onDismiss">): JSX.Element {
  return <div className="toast-place" role="status">{said !== null && <Told key={said.id} said={said} onUndo={onUndo} onDismiss={onDismiss} />}</div>;
}

/** One of them, for a moment, with the way to take it back. Its clock is its own, and stops while one is on it. */
function Told({ said, onUndo, onDismiss }: { said: Undoable; onUndo: () => void; onDismiss: () => void }): JSX.Element {
  const [isHeld, hold] = useState(false);
  return (
    <div className="toast" onPointerEnter={() => hold(true)} onPointerLeave={() => hold(false)} onFocus={() => hold(true)} onBlur={() => hold(false)}>
      <Icon name="check" /><span>{said.says}</span>
      <button type="button" className="button quiet" onClick={onUndo}>{words.undo}<Keys>Ctrl Z</Keys></button>
      <Tool icon="close" tip={words.dismiss} side="up" onClick={onDismiss} />
      <i className="clock" data-held={isHeld || undefined} style={{ animationDuration: `${SHOWN_MS}ms` }} onAnimationEnd={onDismiss} aria-hidden="true" />
    </div>
  );
}
