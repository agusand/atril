import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { isInside } from "./folders.ts";

type Environment = Readonly<Record<string, string | undefined>>;

const REPOSITORY = fileURLToPath(new URL("../../..", import.meta.url));

/** The folder of the user for data of applications, which on Windows OneDrive does not synchronize. An empty variable is as if it were not set. */
export function defaultDataDirectory(platform: string, environment: Environment, home: string): string {
  if (platform === "win32") return join(environment["LOCALAPPDATA"] || join(home, "AppData", "Local"), "Atril");
  if (platform === "darwin") return join(home, "Library", "Application Support", "Atril");
  return join(environment["XDG_DATA_HOME"] || join(home, ".local", "share"), "atril");
}

/** Why personal data should not be written in a folder. Undefined when there is no reason. */
export function whyInRepository(folder: string): string | undefined {
  return isInside(folder, REPOSITORY) ? `${folder} is inside the repository, where personal data does not belong.` : undefined;
}

/** Why the databases should not live in a folder. Undefined when there is no reason. */
export function whyUnsafe(folder: string, environment: Environment): string | undefined {
  const cloud = ["OneDrive", "OneDriveConsumer", "OneDriveCommercial"].map((name) => environment[name]).filter((path) => path !== undefined && path !== "");
  if (cloud.some((path) => path !== undefined && isInside(folder, path))) {
    return `${folder} is inside OneDrive, which can damage a database that is in use. Copies can go there, with --second.`;
  }
  return whyInRepository(folder);
}
