import { spawnSync } from "node:child_process";
import { once } from "node:events";
import { mkdirSync } from "node:fs";
import { createServer } from "node:http";
import { join } from "node:path";
import type { TestContext } from "node:test";
import type { Gh, GhAnswer } from "../src/github/gh.ts";

export function git(folder: string, ...args: string[]): string {
  const { status, stdout, stderr } = spawnSync("git", ["-C", folder, "-c", "user.name=a", "-c", "user.email=a@example.com", ...args], { encoding: "utf8" });
  if (status !== 0) throw new Error(stderr);
  return stdout.trim();
}

/** Leaves a branch with one file that Atril did not write. */
export function putSomethingElse(folder: string, branch: string, file: string): void {
  const write = (input: string, ...args: string[]) => spawnSync("git", ["-C", folder, ...args], { input, encoding: "utf8" }).stdout.trim();
  const tree = write(`100644 blob ${write("{}", "hash-object", "-w", "--stdin")}\t${file}\n`, "mktree");
  git(folder, "update-ref", `refs/heads/${branch}`, git(folder, "commit-tree", "-m", "x", tree));
}

interface PretendedRepository {
  isPrivate: boolean;
  /** The bare repository that stands for it. */
  folder: string;
  /** The numbers of the computers that can write in it. */
  accesses: number[];
}

/** A GitHub of this computer: `gh` for whoever is logged in, an address that anyone can ask, and bare repositories. */
export async function pretendGithub(t: TestContext, root: string) {
  const repositories = new Map<string, PretendedRepository>();
  const calls: string[] = [];
  const others: string[] = [];
  const github = {
    repositories, calls, others, isLoggedIn: true, isOnline: true,
    /** It does not answer to somebody without an account, who asked too many times. */
    isLimited: false,
    /** What happens after somebody without an account asks, to change something just then. */
    afterAsking: (): void => undefined,
  };
  let lastAccess = 0;
  /** What each access opens with, as GitHub shows it: without the comment. */
  const keys = new Map<number, string>();
  const server = createServer((request, response) => {
    if (!github.isOnline) return void request.socket.destroy();
    const found = repositories.get((request.url ?? "").replace("/repos/", ""));
    response.statusCode = github.isLimited ? 403 : found === undefined || found.isPrivate ? 404 : 200;
    response.end("{}", () => { github.afterAsking(); });
  }).listen(0, "127.0.0.1");
  await once(server, "listening");
  // If another cleaning fails, nobody closes it, and it must not keep the tests waiting for ever.
  server.unref();
  t.after(() => { server.closeAllConnections(); server.close(); });
  const address = server.address();
  if (address === null || typeof address === "string") throw new Error("There is no port.");

  const create = (name: string, isPrivate = true): PretendedRepository => {
    const folder = join(root, "github", `${name}.git`);
    mkdirSync(folder, { recursive: true });
    git(folder, "init", "--bare", "--quiet");
    const made: PretendedRepository = { isPrivate, folder, accesses: [] };
    repositories.set(`ana/${name}`, made);
    return made;
  };
  const well = (value: unknown): GhAnswer => ({ isWell: true, stdout: typeof value === "string" ? value : JSON.stringify(value), stderr: "" });
  const missing: GhAnswer = { isWell: false, stdout: '{"message":"Not Found","status":"404"}', stderr: "gh: Not Found (HTTP 404)" };
  const about = (name: string, { isPrivate, folder }: PretendedRepository) => ({
    full_name: name, private: isPrivate, ssh_url: folder, url: `http://127.0.0.1:${address.port}/repos/${name}`, html_url: `https://github.com/${name}`,
  });

  const gh: Gh = (...args) => {
    calls.push(args.join(" "));
    if (!github.isLoggedIn) return { isWell: false, stdout: "", stderr: "To get started with GitHub CLI, please run:  gh auth login" };
    const method = args.includes("--method") ? args[args.indexOf("--method") + 1] : "GET";
    const path = args.find((arg) => arg === "user" || arg.startsWith("user/") || arg.startsWith("repos/")) ?? "";
    const given = (name: string) => args.find((arg) => arg.startsWith(`${name}=`))?.slice(name.length + 1) ?? "";
    if (path === "user") return well({ login: "ana" });
    if (args.includes("meta")) return well({ ssh_keys: ["ssh-ed25519 AAAA"] });
    if (path === "user/repos") return well(about(`ana/${given("name")}`, create(given("name"), given("private") === "true")));
    const [, name = "", rest = ""] = /^repos\/([^/]+\/[^/]+)\/?(.*)$/.exec(path) ?? [];
    const found = repositories.get(name);
    if (found === undefined) return missing;
    if (rest === "") return well(about(name, found));
    if (rest === "branches") {
      const branches = git(found.folder, "for-each-ref", "--format=%(refname:short)", "refs/heads").split("\n").filter((branch) => branch !== "");
      return well(branches.map((branch) => ({ name: branch })));
    }
    if (rest === "collaborators") return well(["ana", ...others].map((login) => ({ login })));
    if (rest === "contents/atril.json?ref=copias") {
      const { status, stdout } = spawnSync("git", ["-C", found.folder, "show", "copias:atril.json"], { encoding: "utf8" });
      return status === 0 ? well(stdout) : missing;
    }
    if (rest === "keys" && method === "GET") return well(found.accesses.map((id) => ({ id, key: keys.get(id) })));
    if (rest === "keys" && method === "POST") {
      lastAccess += 1;
      found.accesses.push(lastAccess);
      keys.set(lastAccess, given("key").split(" ").slice(0, 2).join(" "));
      return well({ id: lastAccess });
    }
    if (rest.startsWith("keys/") && method === "DELETE") {
      found.accesses = found.accesses.filter((id) => String(id) !== rest.slice("keys/".length));
      return well("");
    }
    return missing;
  };
  return Object.assign(github, { gh, create });
}
