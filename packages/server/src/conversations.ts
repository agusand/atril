import type { ContentStore } from "./content-store.ts";
import { nameIn } from "./journal-rows.ts";
import type { PersonalStore } from "./personal-store.ts";
import type { Conversation, ConversationMessage, ConversationsPage, ConversationsQuery } from "./protocol.ts";
import type { ConversationState, Recorded } from "./study-state.ts";
import { newestFirst, ownersByProgram, pointIn, whereaboutsIn } from "./text-list.ts";

// The conversations with the tutor, as they are read. Each message is a change of the journal, with what was open when it was written, so
// one conversation can go through several places.

const LONGEST_BEGINNING = 200;

type Message = Recorded<ConversationState>;
type Described = Omit<Conversation, "messages">;

/** Those that a query asks for, the one with the last message first. */
export function listConversations({ program, about, book, before, limit }: ConversationsQuery, content: ContentStore, personal: PersonalStore): ConversationsPage {
  const last = before === undefined ? undefined : pointIn(before);
  const all = personal.conversations();
  const describe = describerOf(all.flat(), content, personal);
  const found = all.flatMap((messages) => {
    const end = messages.at(-1);
    return end === undefined || (last !== undefined && newestFirst(last, end) >= 0) ? [] : [{ messages, end }];
  }).sort((one, other) => newestFirst(one.end, other.end)).map(({ messages, end }) => ({ ...describe(messages), messages: messages.length, end }))
    .filter(({ owners, programs, books }) => (about === undefined || owners.includes(about)) && (program === undefined || programs.includes(program))
      && (book === undefined || books.includes(book)));
  const page = found.slice(0, limit);
  const end = found.length > limit ? page.at(-1)?.end : undefined;
  return { conversations: page.map(({ end: _end, ...each }) => each), next: end === undefined ? null : `${end.occurredAt}-${end.source}` };
}

/** Undefined when there is no such one, or it was deleted. */
export function conversationOf(id: string, content: ContentStore, personal: PersonalStore): Conversation | undefined {
  const messages = personal.messagesOf(id) ?? [];
  if (messages.length === 0) return undefined;
  return { ...describerOf(messages, content, personal)(messages), messages: messages.flatMap((message) => messageOf(message) ?? []) };
}

/** Undefined for what is not a message, but that the conversation was deleted. */
function messageOf({ state: { reference, message, value }, titles, occurredAt, utcOffset }: Message): ConversationMessage | undefined {
  if (message === null || "deleted" in value) return undefined;
  return { ...value, message, about: reference, title: nameIn(titles, reference) ?? null, occurredAt, utcOffset };
}

function describerOf(all: readonly Message[], content: ContentStore, personal: PersonalStore): (messages: readonly Message[]) => Described {
  const whereIs = whereaboutsIn(content, personal, [...new Set(all.map(({ state }) => state.reference))]);
  const programsOf = ownersByProgram(content);
  return (messages) => {
    const [first, end] = [messages[0], messages.at(-1)];
    if (first === undefined || end === undefined || end.state.message === null) throw new Error("A conversation has at least one message.");
    const places = [...new Map(messages.map((message) => [message.state.reference, message])).values()];
    const ownersOf = ({ state, source }: Message) => whereIs({ state, firstSource: source }).owners;
    const owners = [...new Set(places.flatMap(ownersOf))];
    const { conversation, reference, value } = first.state;
    const [now = reference] = ownersOf(first);
    const today = [...content.titlesOf([now])].map(([of, title]) => ({ reference: of, title }));
    return {
      conversation, reference, title: nameIn(today, now) ?? nameIn(first.titles, reference) ?? null,
      question: "text" in value ? value.text.trim().replace(/\s+/g, " ").slice(0, LONGEST_BEGINNING) : "", begunAt: first.occurredAt,
      occurredAt: end.occurredAt, utcOffset: end.utcOffset, last: end.state.message, owners, programs: programsOf(owners),
      books: [...new Set(owners.flatMap((owner) => booksOf(owner, content)))],
    };
  };
}

function booksOf(owner: string, content: ContentStore): string[] {
  const [kind, id = ""] = owner.split(":");
  const source = kind === "exercise" ? content.exercise(id)?.source : undefined;
  const editions = kind === "activity" ? content.activity(id)?.resources?.map(({ edition }) => edition) : [source?.edition];
  return (editions ?? []).flatMap((edition) => (edition === undefined ? [] : [`edition:${edition}`]));
}
