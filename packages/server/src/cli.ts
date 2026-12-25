import { homedir } from "node:os";
import { basename, join, resolve } from "node:path";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { adviceFor, dateOf, sayAhead, sayApart, sayChanges, sayNewer, type Places } from "./advice.ts";
import { backupState, keepStudy, makeBackups, type BackupReport } from "./backup.ts";
import type { Comparison, NewerCopy } from "./copies.ts";
import { defaultDataDirectory, whyInRepository, whyUnsafe } from "./data-folder.ts";
import { exportStudy } from "./export.ts";
import { aheadOf } from "./protocol.ts";
import { planRecovery, restoreBackup, type Restored } from "./restore.ts";
import { sayInFile } from "./service-log.ts";
import { startService, type Service } from "./service.ts";
import { StorageError } from "./storage.ts";

/** Fixed, because browsers keep what they store for each address. */
const PORT = 5287;
const LOG = "service.log";
const SAME_VOLUME = "The second folder is on the same volume as the study: one failure can take both. Another disk or device is better.";

const options = {
  data: { type: "string", value: "<folder>", says: "Where the study lives" },
  second: { type: "string", value: "<folder>", says: "Another folder for the copies, better on another disk or device" },
  create: { type: "boolean", says: "The first time: creates the folder and the database" },
  "start-over": { type: "boolean", says: "With --create: begins again although it seems that there was a database" },
  port: { type: "string", value: "<number>", says: `Port of this computer (${PORT})` },
  public: { type: "string", value: "<address>", says: "The only other address that leads here, such as https://name.example.ts.net:8443" },
  content: { type: "string", value: "<folder>", says: "The content files (content, in the repository)" },
  web: { type: "string", value: "<folder>", says: "The built application (packages/web/dist)" },
  "recover-command": { type: "string", value: "<text>", says: "What to tell the person to write to recover, instead of the command of this program" },
  "outside-copies": { type: "string", value: "<file>", says: "Where whoever sends the copies to another place writes how it went" },
  tutor: { type: "string", value: "<folder>", says: "Turns the tutor on. Its engine, the Gentle Shell of this computer, works in that folder, which holds nothing of the study" },
  unattended: { type: "boolean", says: `Writes what it says in ${LOG}, in the data folder, instead of the screen` },
  replace: { type: "boolean", says: "Puts aside the database that is there. It is renamed, not deleted" },
} as const;
type Option = keyof typeof options;

const parsed = { ...options, help: { type: "boolean", short: "h" } } as const;

/** Something wrong in what was typed. */
class UsageError extends Error {}

type Values = ReturnType<typeof read>["values"];

interface Command {
  says: string;
  /** Name of its only argument. */
  argument?: string;
  options: readonly Option[];
  run: (values: Values, argument: string) => void | Promise<void>;
}

const commands: Readonly<Record<string, Command>> = {
  start: {
    says: "Starts the study service on this computer, and makes a copy each day",
    options: ["data", "create", "start-over", "second", "port", "public", "content", "web", "recover-command", "outside-copies", "tutor", "unattended"], run: start,
  },
  backup: { says: "Makes a copy now. The service can be running", options: ["data", "second"], run: backUp },
  recover: {
    says: "Puts back the last good copy, after saying what it has and asking. The service must be stopped", options: ["data", "second"], run: recover,
  },
  keep: {
    says: "Keeps the study although that copy has changes that it does not have, and does not warn about them again. The service can be running",
    argument: "copy", options: ["data", "second"], run: keep,
  },
  restore: { says: "Puts a copy in the place of the study. The service must be stopped", argument: "copy", options: ["data", "replace"], run: restore },
  export: { says: "Writes everything as text in a new folder. The service can be running", argument: "folder", options: ["data"], run: writeExport },
};

try {
  await main(process.argv.slice(2));
} catch (error) {
  if (error instanceof UsageError) {
    console.error(`${error.message}\nSee --help.`);
    process.exitCode = 2;
  } else {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}

async function main(args: readonly string[]): Promise<void> {
  const { values, positionals: [name, ...rest] } = read(args);
  const command = name !== undefined && Object.hasOwn(commands, name) ? commands[name] : undefined;
  if (values.help && name === undefined) return console.log(generalHelp());
  if (command === undefined || name === undefined) throw new UsageError(name === undefined ? "Say what to do." : `There is no command "${name}".`);
  if (values.help) return console.log(helpOf(name, command));
  const foreign = Object.keys(values).find((option) => !command.options.some((known) => known === option));
  if (foreign !== undefined) throw new UsageError(`"${name}" does not have --${foreign}.`);
  const [argument = ""] = rest;
  if (rest.length !== (command.argument === undefined ? 0 : 1)) {
    throw new UsageError(command.argument === undefined ? `"${name}" does not take "${argument}".` : `"${name}" needs one ${command.argument}.`);
  }
  try {
    await command.run(values, argument);
  } catch (error) {
    throw error instanceof StorageError ? new Error(`${error.message}${adviceFor(error, name, foldersOf(values))}`, { cause: error }) : error;
  }
}

function read(args: readonly string[]) {
  try {
    return parseArgs({ args: [...args], options: parsed, allowPositionals: true });
  } catch (error) {
    throw new UsageError(error instanceof Error ? error.message : String(error));
  }
}

async function start(values: Values): Promise<void> {
  const port = values.port === undefined ? PORT : Number(values.port);
  if (!/^\d+$/.test(values.port ?? "0") || port > 65_535) throw new UsageError(`"${values.port}" is not a port.`);
  const folders = foldersOf(values);
  const { dataDirectory } = folders;
  const say = values.unattended ? sayInFile(join(dataDirectory, LOG)) : console.log;
  const service = await startService({
    port, create: values.create ?? false, startOver: values["start-over"] ?? false, log: say,
    contentDirectory: values.content === undefined ? inRepository("content") : pathOf(values.content),
    webDirectory: values.web === undefined ? inRepository("packages/web/dist") : pathOf(values.web),
    ...(values["outside-copies"] === undefined ? {} : { outsideFile: pathOf(values["outside-copies"]) }),
    ...(values.tutor === undefined ? {} : { tutor: { folder: refuseIf(pathOf(values.tutor), whyInRepository) } }),
    ...folders, ...(values.public === undefined ? {} : { publicAddress: values.public }),
  }).catch((error: unknown) => {
    const advice = error instanceof StorageError ? adviceFor(error, "start", folders) : "";
    if (values.unattended) say(`It did not start. ${error instanceof Error ? error.message : String(error)}${advice}`);
    throw error;
  });
  try {
    for (const signal of ["SIGINT", "SIGTERM", "SIGHUP", "SIGBREAK"]) process.once(signal, () => void service.stop().then(() => say("Stopped.")));
    describeStart(service, folders, values, say);
  } catch (error) {
    await service.stop();
    throw error;
  }
}

function describeStart(service: Service, folders: Places, values: Values, say: (line: string) => void): void {
  const { dataDirectory } = folders;
  if (values.create) say(`Created the study in ${dataDirectory}.`);
  if (service.content.status === "rejected") {
    say(`The content is not valid. ${service.content.serving === "nothing" ? "There is none to use." : "The last valid one is in use."}`);
    for (const { file, path, message, remedy } of service.content.problems) say(`  ${file} ${path}: ${message} ${remedy}`);
  }
  try {
    describeCopies(service, folders, values["outside-copies"] !== undefined, say);
  } catch (error) {
    // The service goes on without them: they are tried again each hour.
    say(`The copies could not be looked at. ${error instanceof Error ? error.message : String(error)}`);
  }
  say(`The data is in ${dataDirectory}.`);
  say(`Open ${service.url}. Ctrl+C stops it.`);
}

function describeCopies(service: Service, folders: Places, hasOutside: boolean, say: (line: string) => void): void {
  const state = service.backups();
  const ahead = aheadOf(state);
  const { second } = state;
  if (ahead !== null) say(sayAhead(ahead, folders));
  for (const line of sayNewer([state.main, ...(second === null ? [] : [second])].flatMap(inFolder))) say(line);
  // If somebody sends them to another place, the application says how that goes.
  if (second === null && !hasOutside) say("The copies are only on this disk. Say another folder with --second, so that one failure does not take everything.");
  if (second?.sameVolume) say(SAME_VOLUME);
}

/** The copies of a newer version, with their folder. */
function inFolder({ folder, newer }: { folder: string; newer: Comparison["newer"] }): NewerCopy[] {
  return newer.map((copy) => ({ ...copy, file: join(folder, copy.file) }));
}

function backUp(values: Values): void {
  const folders = foldersOf(values);
  const report = makeBackups({ ...folders, now: Date.now });
  const state = backupState(folders);
  console.log(sayCopy("Copy", report.main, state.main.folder, folders));
  if (report.second === null) return console.log("There is no second folder. Say one with --second.");
  if (report.second.status === "failed") throw new Error(`The second copy failed. ${report.second.message}`);
  console.log(sayCopy("Second copy", report.second, state.second?.folder ?? "", folders));
  if (state.second?.sameVolume) console.log(SAME_VOLUME);
}

function sayCopy(name: string, outcome: BackupReport["main"], folder: string, folders: Places): string {
  const { status, apart, ahead, newer } = outcome;
  const lines = [
    status === "nothing-recorded" ? `${name}: nothing is recorded yet.`
      : `${name}: ${outcome.file}, with ${sayChanges(outcome.changes)}.${status === "unchanged" ? " It already had everything." : ""}`,
  ];
  if (status === "made" && outcome.notDeleted.length > 0) lines.push(`Old ones that could not be deleted: ${outcome.notDeleted.join(", ")}.`);
  if (ahead !== null) lines.push(sayAhead(ahead, folders));
  else if (apart > 0) lines.push(sayApart(apart));
  return [...lines, ...sayNewer(inFolder({ folder, newer }))].join("\n");
}

async function recover(values: Values): Promise<void> {
  const folders = foldersOf(values);
  const plan = planRecovery(folders);
  const newer = sayNewer(plan.newer);
  if (plan.status === "not-needed") {
    const has = newer.length > 0 ? "" : `, and has everything that the copies have${plan.known === 0 ? "" : ", except what you said to know about"}`;
    console.log(`The study in ${folders.dataDirectory} is as it was written${has}.`);
    for (const line of newer) console.log(line);
    if (plan.known > 0) console.log(`Copies with those changes: ${plan.known}. To put one back anyway, use restore.`);
    return console.log("Nothing was changed.");
  }
  for (const file of plan.damaged) console.log(`${file} is damaged too, so it is not used.`);
  for (const line of newer) console.log(line);
  if (plan.status === "no-copy" && newer.length > 0) {
    throw new Error(`There is no copy that this version can put back in ${folders.dataDirectory}. Nothing was changed. Update Atril to use those of the newer version.`);
  }
  if (plan.status === "no-copy") throw new Error(`There is no good copy to put back in ${folders.dataDirectory}. Nothing was changed. If there is another folder with copies, say it with --second.`);

  const { file, time, changes, missing, later } = plan.copy;
  console.log(`The copy to put back is of ${dateOf(time)} and has ${sayChanges(changes)}: ${file}.`);
  if (missing === null || later === null) console.log("The study cannot be read, so what was recorded after that copy would be missing.");
  else {
    console.log(missing === 0 ? "It has nothing that the study does not have." : `It has ${sayChanges(missing)} that the study does not have. They would come back.`);
    console.log(later === 0 ? "Nothing of what the study has would be missing." : `The study has ${sayChanges(later)} that the copy does not have. They would be missing.`);
  }
  console.log("What is there now is not deleted: it stays in the same folder with another name.");
  if (!await isConfirmed("Write yes to put this copy back: ")) return console.log("Nothing was changed.");
  sayRestored(folders.dataDirectory, restoreBackup({ file, dataDirectory: folders.dataDirectory, replace: true, isLossKnown: true, now: Date.now }));
  console.log("You can start the service again.");
}

/** Anything that is not a clear yes is a no, also when nobody can answer. */
async function isConfirmed(question: string): Promise<boolean> {
  const input = createInterface({ input: process.stdin, output: process.stdout });
  const closed = new Promise<string>((resolve) => { input.once("close", () => resolve("")); });
  try {
    const answer = await Promise.race([input.question(question), closed]);
    return /^\s*(?:yes|y|sí|si|s)\s*$/i.test(answer);
  } finally {
    input.close();
  }
}

function keep(values: Values, copy: string): void {
  const folders = foldersOf(values);
  const name = basename(copy);
  if (!keepStudy(folders, (found) => found.name === name)) {
    const { main, second } = backupState(folders);
    if ([main, second].some((state) => state?.newer.some(({ file }) => file === name))) {
      throw new Error(`${name} is of a newer version of Atril, so this version cannot tell what it has that the study does not. Nothing was changed.`);
    }
    throw new Error(`${name} is not a copy with changes that the study does not have. Nothing was changed.`);
  }
  console.log(`The study in ${folders.dataDirectory} stays as it is, without what ${name} and others like it have. The copies are not deleted.`);
}

function restore(values: Values, copy: string): void {
  const dataDirectory = dataFolder(values);
  sayRestored(dataDirectory, restoreBackup({ file: pathOf(copy), dataDirectory, replace: values.replace ?? false, now: Date.now }));
}

function sayRestored(dataDirectory: string, { changes, kept, later }: Restored): void {
  console.log(`Restored ${sayChanges(changes)} in ${dataDirectory}.`);
  const names = kept.map((name) => join(dataDirectory, name)).join(" and ");
  if (later !== null && later > 0) console.log(`What the copy does not have, ${sayChanges(later)}, is only in ${names}.`);
  else if (kept.length > 0) console.log(`What was there is now ${names}.`);
}

function writeExport(values: Values, argument: string): void {
  const folder = refuseIf(pathOf(argument), whyInRepository);
  exportStudy({ dataDirectory: dataFolder(values), folder });
  console.log(`Written in ${folder}. Begin with LEEME.md.`);
}

function dataFolder({ data }: Values): string {
  const folder = data === undefined ? defaultDataDirectory(process.platform, process.env, homedir()) : pathOf(data);
  return refuseIf(folder, (path) => whyUnsafe(path, process.env));
}

function foldersOf(values: Values): Places {
  const { second, "recover-command": recoverCommand } = values;
  if (recoverCommand?.trim() === "") throw new UsageError("--recover-command is empty.");
  return {
    dataDirectory: dataFolder(values), ...(second === undefined ? {} : { second: refuseIf(pathOf(second), whyInRepository) }),
    ...(recoverCommand === undefined ? {} : { recoverCommand }),
  };
}

function refuseIf(folder: string, reason: (folder: string) => string | undefined): string {
  const why = reason(folder);
  if (why !== undefined) throw new Error(why);
  return folder;
}

/** npm runs this in the folder of the package, and says in which one the person was. */
function pathOf(typed: string): string {
  if (typed.trim() === "") throw new UsageError("A folder or a file has no name.");
  return resolve(process.env["INIT_CWD"] ?? "", typed);
}

function inRepository(path: string): string {
  return join(fileURLToPath(new URL("../../..", import.meta.url)), path);
}

function generalHelp(): string {
  const lines = Object.entries(commands).map(([name, { says }]) => `  ${name.padEnd(8)} ${says}`);
  return `Atril: the study service.\n\nnpm run atril --workspace server -- <command> [options]\n\n${lines.join("\n")}\n\n` +
    `Each command explains its options with --help.\nThe study lives in ${defaultDataDirectory(process.platform, process.env, homedir())}, unless --data says another folder.`;
}

function helpOf(name: string, { says, argument, options: own }: Command): string {
  const lines = own.map((option) => {
    const { says: meaning, ...rest } = options[option];
    return `  ${`--${option} ${"value" in rest ? rest.value : ""}`.padEnd(24)} ${meaning}`;
  });
  return `${says}.\n\natril ${name}${argument === undefined ? "" : ` <${argument}>`} [options]\n\n${lines.join("\n")}`;
}
