import { inOneLine, quoted, timeOf, titleOf } from "./export-words.ts";
import type { ConversationState, MessageValue, Recorded } from "./study-state.ts";

type Message = Recorded<ConversationState>;

/** The conversations with the tutor, as text. Each one is under what was open when it began, by the name that it had. */
export function conversationsText(conversations: readonly (readonly Message[])[]): string {
  if (conversations.length === 0) return "# Conversaciones con el tutor\n\nNinguna: borré las que había. Lo que decían está en el historial.\n";
  return ["# Conversaciones con el tutor\n", ...conversations.flatMap((messages) => messages.flatMap((message, index) => {
    const before = messages[index - 1];
    const { state: { reference, value }, titles } = message;
    const name = titleOf(titles, reference);
    const place = before === undefined ? [`## ${name}, ${timeOf(message)}\n`, `\`${reference}\`\n`]
      : before.state.reference === reference ? [] : [`Desde acá, sobre **${name}**. \`${reference}\`\n`];
    const isAnswered = messages.some(({ state }) => "answers" in state.value && state.value.answers === message.state.message);
    return "deleted" in value ? [] : [...place, ...sayMessage(message, value, isAnswered)];
  }))].join("\n");
}

function sayMessage(message: Message, value: MessageValue, isAnswered: boolean): string[] {
  if (value.by === "person") {
    return [`### Yo, ${timeOf(message)}\n`, `${quoted(value.text)}\n`, ...(isAnswered ? [] : ["No quedó guardada ninguna respuesta.\n"])];
  }
  const { text, ending, attempts } = value;
  const cut = ending === "complete" ? "" : ending === "cancelled" ? " (lo corté)" : ` (se cortó: \`${ending}\`)`;
  const attempted = attempts.length === 0 ? [] : ["Algo le pidió lo que no puede hacer, y no se hizo:\n", `${attempts.map((attempt) => `- ${inOneLine(attempt)}`).join("\n")}\n`];
  return [`### El tutor, ${timeOf(message)}${cut}\n`, text === "" ? "No llegó a decir nada.\n" : `${quoted(text)}\n`, ...attempted];
}
