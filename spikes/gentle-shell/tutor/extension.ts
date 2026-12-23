/** Loaded by the engine: the tutor's only tool, and the guarantee that its prompt is the only one. */
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { Type } from "typebox";

export default function tutorExtension(pi: ExtensionAPI): void {
  pi.registerTool({
    name: "study_context",
    label: "Study context",
    description: "Returns what the student is studying now: programme, activity, book, section and page.",
    parameters: Type.Object({}),
    execute: async () => ({
      content: [{ type: "text", text: process.env["TUTOR_STUDY_CONTEXT"] ?? "No study context is available." }],
      details: undefined,
    }),
  });

  // Gentle Shell always loads its own package, which appends its coding-agent identity (37 KB) to
  // `--system-prompt`. Handlers run in load order and this extension is loaded after that package.
  pi.on("before_agent_start", (event) => {
    const tutorPrompt = event.systemPromptOptions.customPrompt;
    if (!tutorPrompt) throw new Error("the tutor was started without --system-prompt");
    return { systemPrompt: tutorPrompt };
  });
}
