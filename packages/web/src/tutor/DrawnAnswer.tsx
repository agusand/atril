import { Fragment, memo, useId, useState, type JSX } from "react";
import { Formula } from "../shell/Formula.tsx";
import { Button } from "../shell/Tool.tsx";
import { texts } from "../texts.ts";
import { arrived, blocksOf, type Block, type Inline } from "./answer-text.ts";
import { noteFrom } from "./note-from.ts";

const words = texts.tutor;

/** What to do with the part of an answer that the person chooses to keep. */
export interface Keeping { onKeep: (note: string) => void; onCancel: () => void }

/** An answer with its paragraphs, lists, tables and formulas. */
export default function DrawnAnswer({ text, isArriving = false, keeping }: { text: string; isArriving?: boolean; keeping?: Keeping | undefined }): JSX.Element {
  const blocks = blocksOf(isArriving ? arrived(text) : text);
  return keeping === undefined ? <>{blocks.map((block, i) => <Drawn key={i} block={block} />)}</> : <Choice blocks={blocks} {...keeping} />;
}

/** The same, to choose what is worth keeping. A single block needs no choice. */
function Choice({ blocks, onKeep, onCancel }: Keeping & { blocks: readonly Block[] }): JSX.Element {
  const [chosen, choose] = useState<ReadonlySet<number>>(new Set(blocks.length === 1 ? [0] : []));
  const toggle = (i: number): void => choose(new Set(chosen.has(i) ? [...chosen].filter((each) => each !== i) : [...chosen, i]));
  const name = useId();
  return (
    <div role="group" aria-labelledby={name}>
      <p className="faint" id={name}>{words.choose}</p>
      {blocks.map((block, i) => <label key={i} className="block-to-keep"><input type="checkbox" autoFocus={i === 0} checked={chosen.has(i)} onChange={() => toggle(i)} /><span><Drawn block={block} /></span></label>)}
      <p className="actions">
        <Button disabled={chosen.size === 0} onClick={() => onKeep(noteFrom(blocks.filter((_, i) => chosen.has(i)).map(({ raw }) => raw)))}>{words.chooseThis}</Button>
        <Button kind="quiet" onClick={onCancel}>{words.cancel}</Button>
      </p>
    </div>
  );
}

/** While an answer arrives only its last block changes, and the formulas of the others are not drawn again. */
const Drawn = memo(DrawnBlock, (before, now) => before.block.raw === now.block.raw && before.block.kind === now.block.kind);

function DrawnBlock({ block }: { block: Block }): JSX.Element {
  switch (block.kind) {
    case "paragraph": return <p><Line pieces={block.inside} /></p>;
    case "heading": return <h3><Line pieces={block.inside} /></h3>;
    case "formula": return <Formula tex={block.tex} isDisplayed />;
    case "code": return <pre tabIndex={0}><code>{block.text}</code></pre>;
    case "quote": return <blockquote><Blocks blocks={block.inside} /></blockquote>;
    case "list": {
      const items = block.items.map((item, i) => <li key={i}><Blocks blocks={item} /></li>);
      return block.start === null ? <ul>{items}</ul> : <ol start={block.start}>{items}</ol>;
    }
    case "table": return (
      <table>
        <thead><tr>{block.head.map((cell, i) => <th key={i}><Line pieces={cell} /></th>)}</tr></thead>
        <tbody>{block.rows.map((row, i) => <tr key={i}>{row.map((cell, n) => <td key={n}><Line pieces={cell} /></td>)}</tr>)}</tbody>
      </table>
    );
    case "rule": return <hr />;
    case "plain": return <p className="my-words">{block.text}</p>;
  }
}

function Blocks({ blocks }: { blocks: readonly Block[] }): JSX.Element {
  return <>{blocks.map((block, i) => <DrawnBlock key={i} block={block} />)}</>;
}

function Line({ pieces }: { pieces: readonly Inline[] }): JSX.Element {
  return <>{pieces.map((piece, i) => <Fragment key={i}><Piece piece={piece} /></Fragment>)}</>;
}

function Piece({ piece }: { piece: Inline }): JSX.Element {
  switch (piece.kind) {
    case "text": return <>{piece.text}</>;
    case "code": return <code>{piece.text}</code>;
    case "strong": return <strong><Line pieces={piece.inside} /></strong>;
    case "emphasis": return <em><Line pieces={piece.inside} /></em>;
    case "formula": return <Formula tex={piece.tex} isDisplayed={piece.isDisplayed} />;
    case "break": return <br />;
  }
}
