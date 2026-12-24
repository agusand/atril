import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { hostname } from "node:os";
import { join } from "node:path";
import { howTo } from "../command.ts";
import { alone } from "../control.ts";
import { fieldsOf, Problem, type Home } from "../home.ts";
import { filesOf, readConnection, writeConnection, type Connection } from "./connection.ts";
import { NOT_INSTALLED, type Gh, type GhAnswer } from "./gh.ts";
import { BRANCH, NO_CONNECTION } from "./remote.ts";
import { INDEX, readShelf } from "./shelf.ts";

export interface Asking {
  gh: Gh;
  confirm: () => Promise<boolean>;
  say: (line: string) => void;
  /** Of the repository, without the account. */
  name?: string;
  /** To recover: a repository without copies would be of no use. */
  mustExist?: boolean;
}

const USUAL_NAME = "atril-copias";

interface Repository {
  repository: string;
  remote: string;
  api: string;
  page: string;
  isPrivate: boolean;
}

/**
 * Says what is sent, where and who could read it. After a yes, it leaves a private repository and an access of this computer that
 * only opens that one. False without a yes, and then nothing changed.
 */
export async function connect(home: Home, { gh, confirm, say, name = USUAL_NAME, mustExist = false }: Asking): Promise<boolean> {
  if (!/^[\w.-]+$/.test(name)) throw new Problem(`"${name}" no puede ser el nombre de un repositorio. Usá letras, números y guiones.`);
  const login = textOf(askWell(gh, "api", "user"), "login");
  const repository = `${login}/${name}`;
  const found = findRepository(gh, repository);
  if (found === undefined && mustExist) throw new Problem(`No encuentro el repositorio ${repository} en tu cuenta. Si tiene otro nombre: ${howTo(home, "conectar --repositorio <nombre>")}`);
  if (found !== undefined) checkRepository(home, gh, found);

  for (const line of describeWhatHappens(repository, login, found === undefined ? undefined : othersIn(gh, repository, login), mustExist)) say(line);
  if (!await confirm()) return false;

  const page = await alone(home, () => {
    const made = found ?? create(gh, name);
    replaceConnection(home, gh, made);
    return Promise.resolve(made.page);
  }, "copies");
  say(`Conectado con ${repository} (privado). Lo podés ver en ${page}`);
  return true;
}

/** The new connection is made aside, so that one that fails leaves the one that there was. */
function replaceConnection(home: Home, gh: Gh, { repository, remote, api, page }: Repository): void {
  const fresh: Home = { ...home, github: `${home.github}.new` };
  const old = oldFolder(home);
  // The computer turned off between the two changes of name.
  if (!existsSync(home.github) && existsSync(old)) renameSync(old, home.github);
  removeFolder(old);
  const former = existsSync(filesOf(home).connection) ? orUndefined(() => readConnection(home)) : undefined;
  let accessId: number | undefined;
  try {
    makeAccess(fresh);
    writeFileSync(filesOf(fresh).knownHosts, knownHosts(gh));
    accessId = register(gh, repository, readFileSync(`${filesOf(fresh).access}.pub`, "utf8").trim());
    writeConnection(fresh, { repository, remote, api, page, accessId, connectedAt: new Date().toISOString() });
    if (existsSync(home.github)) renameSync(home.github, old);
    try {
      renameSync(fresh.github, home.github);
    } catch (error) {
      if (existsSync(old)) renameSync(old, home.github);
      throw error;
    }
  } catch (error) {
    if (accessId !== undefined) unregister(gh, repository, accessId);
    removeFolder(fresh.github);
    throw error;
  }
  if (former !== undefined) unregister(gh, former.repository, former.accessId);
  removeFolder(old);
}

function oldFolder({ github }: Home): string {
  return `${github}.old`;
}

/** Forgets the connection. The copies stay in GitHub. */
export async function disconnect(home: Home, { gh, say }: Pick<Asking, "gh" | "say">): Promise<void> {
  const { isThere, connection, isTaken } = await alone(home, () => Promise.resolve(forget(home, gh)), "copies");
  if (!isThere) return say("La copia en GitHub no estaba conectada.");
  say("La copia en GitHub quedó desconectada. Desde ahora las copias están solamente en esta computadora.");
  if (connection === undefined) return say("No pude leer con qué repositorio estaba conectada. El acceso de esta computadora ya no sirve: su llave se borró de acá.");
  say(`Las copias que ya están en ${connection.repository} no se tocaron.`);
  if (!isTaken) say(`No pude avisarle a GitHub. La llave ya se borró de acá, así que no sirve más, pero podés sacarla de la lista en ${connection.page}/settings/keys`);
}

/** Without a connection that can be read, nothing says which access it was, and only the person can take it away. */
function forget(home: Home, gh: Gh): { isThere: boolean; connection: Connection | undefined; isTaken: boolean } {
  const connection = orUndefined(() => readConnection(home));
  const isThere = existsSync(home.github);
  const isTaken = connection !== undefined && unregister(gh, connection.repository, connection.accessId);
  removeFolder(home.github);
  removeFolder(oldFolder(home));
  return { isThere, connection, isTaken };
}

function describeWhatHappens(repository: string, login: string, others: string[] | undefined, isToRecover: boolean): string[] {
  return [
    "QUÉ se envía: una copia de todo tu estudio, comprimida pero sin clave propia. Tiene lo que marcaste y todos los textos que escribiste, " +
      "también las versiones anteriores y los que borraste. No se envían los libros ni el programa.",
    `DÓNDE: al repositorio ${repository} de GitHub, ${others === undefined ? "que se crea ahora, privado" : "que ya existe y es privado"}.`,
    `QUIÉN lo puede leer: quien entre a tu cuenta (${login}) o a esta sesión de Windows${others === undefined || others.length === 0 ? "" : `, y estas otras personas que ya tienen permiso: ${others.join(", ")}`}. ` +
      "GitHub también puede, por ejemplo por seguridad o por una orden de la justicia.",
    "CUÁNDO: después de cada copia nueva, solo. Atril no espera por esto. Quedan la última de cada uno de 7 días y de 12 meses, y las demás se borran.",
    "Para entrar, esta computadora hace una llave que abre solamente ese repositorio, y la guarda donde solo la puede leer tu usuario.",
    ...(isToRecover ? ["Ahora se conecta para traer la última copia."] : []),
  ];
}

function findRepository(gh: Gh, repository: string): Repository | undefined {
  const answer = gh("api", `repos/${repository}`);
  if (!answer.isWell && /HTTP 404/.test(answer.stderr)) return undefined;
  return repositoryFrom(wellOr(answer));
}

/** A public one, or one with something that Atril did not put there, is never used. */
function checkRepository(home: Home, gh: Gh, { repository, isPrivate, page }: Repository): void {
  if (!isPrivate) throw new Problem(`El repositorio ${repository} es público: cualquiera podría leer tus textos. No lo uso. Hacelo privado en ${page}/settings, o usá otro: ${howTo(home, "conectar --repositorio <nombre>")}`);
  const isOther = new Problem(`El repositorio ${repository} ya tiene otra cosa adentro, así que no lo uso y no lo toqué. Podés usar otro: ${howTo(home, "conectar --repositorio <nombre>")}`);
  const branches = listFrom(askWell(gh, "api", `repos/${repository}/branches`)).map((branch) => fieldsOf(branch, "gh")["name"]);
  if (branches.length === 0) return;
  if (branches.some((branch) => branch !== BRANCH)) throw isOther;
  const index = gh("api", "-H", "Accept: application/vnd.github.raw+json", `repos/${repository}/contents/${INDEX}?ref=${BRANCH}`);
  if (!index.isWell && !/HTTP 404/.test(index.stderr)) wellOr(index);
  try {
    readShelf(index.isWell ? index.stdout : "");
  } catch {
    throw isOther;
  }
}

function othersIn(gh: Gh, repository: string, login: string): string[] {
  return listFrom(askWell(gh, "api", `repos/${repository}/collaborators`)).map((person) => String(fieldsOf(person, "gh")["login"])).filter((other) => other !== login);
}

function create(gh: Gh, name: string): Repository {
  const made = repositoryFrom(wellOr(gh("api", "--method", "POST", "user/repos", "-f", `name=${name}`, "-F", "private=true", "-f", "description=Copias de Atril. Tiene que ser privado.",
    "-F", "has_issues=false", "-F", "has_wiki=false", "-F", "has_projects=false")));
  if (!made.isPrivate) throw new Problem(`GitHub creó ${made.repository} como público, así que no lo uso. Borralo en ${made.page}/settings`);
  return made;
}

/** The folder is closed before the access is made in it, so there is no moment in which somebody else can read it. */
function makeAccess(home: Home): void {
  removeFolder(home.github);
  mkdirSync(home.github, { recursive: true });
  const system = join(process.env["SystemRoot"] ?? "C:\\Windows", "System32");
  const run = (program: string, args: string[], what: string) => {
    const { status, error } = spawnSync(program, args, { windowsHide: true, stdio: "ignore" });
    if (error !== undefined || status !== 0) throw new Problem(what);
  };
  const notClosed = "No pude hacer una carpeta que solo pueda leer tu usuario, así que no conecté nada.";
  run(join(system, "icacls.exe"), [home.github, "/inheritance:r", "/grant:r", `${process.env["USERDOMAIN"]}\\${process.env["USERNAME"]}:(OI)(CI)F`],
    notClosed);
  const windows = join(system, "OpenSSH", "ssh-keygen.exe");
  run(existsSync(windows) ? windows : "ssh-keygen", ["-q", "-t", "ed25519", "-N", "", "-C", "atril", "-f", filesOf(home).access],
    "No pude hacer la llave de esta computadora, así que no conecté nada. Falta el cliente OpenSSH, que viene con Windows.");
  // The program gives it permissions of its own, for administrators too. Now it has those of the folder.
  run(join(system, "icacls.exe"), [filesOf(home).access, "/reset"], notClosed);
}

/** Whom to trust as GitHub, as GitHub itself says through a connection that is already checked. */
function knownHosts(gh: Gh): string {
  const { ssh_keys: hosts } = fieldsOf(jsonOf(askWell(gh, "api", "meta")), "gh");
  if (!Array.isArray(hosts) || hosts.length === 0) throw unexpected();
  return hosts.map((host) => `github.com ${String(host)}\n`).join("");
}

function register(gh: Gh, repository: string, publicPart: string): number {
  const answer = askWell(gh, "api", "--method", "POST", `repos/${repository}/keys`, "-f", `title=Atril en ${hostname()}`, "-f", `key=${publicPart}`, "-F", "read_only=false");
  const { id } = fieldsOf(jsonOf(answer), "gh");
  if (typeof id !== "number") throw unexpected();
  return id;
}

function unregister(gh: Gh, repository: string, accessId: number): boolean {
  const { isWell, stderr } = gh("api", "--method", "DELETE", `repos/${repository}/keys/${accessId}`);
  return isWell || /HTTP 404/.test(stderr);
}

function repositoryFrom(answer: string): Repository {
  const { full_name: repository, ssh_url: remote, url: api, html_url: page, private: isPrivate } = fieldsOf(jsonOf(answer), "gh");
  if (typeof repository !== "string" || typeof remote !== "string" || typeof api !== "string" || typeof page !== "string" || typeof isPrivate !== "boolean") throw unexpected();
  return { repository, remote, api, page, isPrivate };
}

function askWell(gh: Gh, ...args: string[]): string {
  return wellOr(gh(...args));
}

function wellOr({ isWell, stdout, stderr }: GhAnswer): string {
  if (isWell) return stdout;
  if (stderr === NOT_INSTALLED) throw new Problem("Falta el programa de GitHub. Instalalo con: winget install GitHub.cli, y después entrá a tu cuenta con: gh auth login");
  if (/gh auth login|HTTP 401/.test(stderr)) throw new Problem("El programa de GitHub no tiene una cuenta abierta. Entrá con: gh auth login, y probá de nuevo.");
  if (/error connecting|dial tcp|timeout|no such host/i.test(stderr)) throw new Problem(NO_CONNECTION);
  throw new Problem(`GitHub no lo permitió. Dice, en inglés: ${stderr.trim()}`);
}

function jsonOf(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    throw unexpected();
  }
}

function listFrom(text: string): unknown[] {
  const found = jsonOf(text);
  if (!Array.isArray(found)) throw unexpected();
  return found;
}

function textOf(answer: string, field: string): string {
  const found = fieldsOf(jsonOf(answer), "gh")[field];
  if (typeof found !== "string") throw unexpected();
  return found;
}

function unexpected(): Problem {
  return new Problem("GitHub contestó algo que no esperaba. No seguí.");
}

function orUndefined<T>(work: () => T): T | undefined {
  try {
    return work();
  } catch {
    return undefined;
  }
}

function removeFolder(folder: string): void {
  rmSync(folder, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
}
