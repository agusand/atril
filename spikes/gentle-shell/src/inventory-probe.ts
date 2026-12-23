/**
 * Loaded by the engine only during the proof. `/spike-inventory` reports what the session really
 * has, without calling the model. Context files and skills are reported by name, never by content.
 */
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import type { Inventory } from "./inventory.ts";

export default function inventoryProbe(pi: ExtensionAPI): void {
  pi.registerCommand("spike-inventory", {
    description: "Report the tools, commands and prompt inputs of this session",
    handler: async (_args, ctx) => {
      const prompt = ctx.getSystemPromptOptions();
      const inventory: Inventory = {
        declaredTools: pi.getActiveTools(),
        registeredTools: pi.getAllTools().map((tool) => tool.name),
        commands: pi.getCommands().map((command) => `${command.source}:${command.name}`),
        contextFiles: (prompt.contextFiles ?? []).map((file) => file.path),
        skills: (prompt.skills ?? []).map((skill) => skill.name),
        promptStart: ctx.getSystemPrompt().slice(0, 80),
      };
      ctx.ui.notify(JSON.stringify(inventory), "info");
    },
  });
}
