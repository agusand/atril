import { isAbsolute, resolve } from "node:path";
import { defaultDataDirectory, whyInRepository, whyUnsafe } from "../../packages/server/src/data-folder.ts";
import { isInside } from "../../packages/server/src/folders.ts";
import { fieldsOf, isStringOrNull, Problem, readJson, unreadable, writeJson, type Home } from "./home.ts";

export interface Config {
  /** Where the study lives. */
  dataDirectory: string;
  port: number;
  /** The address with which Tailscale publishes it, such as `https://name.example.ts.net:8443`. */
  publicAddress: string | null;
  /** Another folder for the copies. */
  second: string | null;
}

/** As the person writes them. What is not there does not change. */
export interface ConfigOptions {
  datos?: string;
  puerto?: string;
  publica?: string;
  segunda?: string;
}

/** The one that Tailscale already publishes. */
const PORT = 4187;
const NONE = "ninguna";

export function readConfig({ config }: Home): Config | undefined {
  const found = readJson(config);
  if (found === undefined) return undefined;
  const { dataDirectory, port, publicAddress, second } = fieldsOf(found, config);
  if (typeof dataDirectory !== "string" || typeof port !== "number" || !isStringOrNull(publicAddress) || !isStringOrNull(second)) throw unreadable(config);
  return { dataDirectory, port, publicAddress, second };
}

/** Writes the configuration with what is said, over the one that there is or the usual one. */
export function changeConfig(home: Home, { datos, puerto, publica, segunda }: ConfigOptions, environment: Readonly<Record<string, string | undefined>>): Config {
  const before = readConfig(home) ?? {
    dataDirectory: defaultDataDirectory(process.platform, environment, ""), port: PORT, publicAddress: null, second: null,
  };
  const config: Config = {
    dataDirectory: datos === undefined ? before.dataDirectory : folderFrom(datos),
    port: puerto === undefined ? before.port : portFrom(puerto),
    publicAddress: publica === undefined ? before.publicAddress : publica === NONE ? null : addressFrom(publica),
    second: segunda === undefined ? before.second : segunda === NONE ? null : folderFrom(segunda),
  };
  checkFolders(home, config, environment);
  writeJson(home.config, config);
  return config;
}

/** The service checks its own release and not the repository, which it does not know, and nothing knows of the folder of the program. */
function checkFolders(home: Home, { dataDirectory, second }: Config, environment: Readonly<Record<string, string | undefined>>): void {
  if (whyUnsafe(dataDirectory, environment) !== undefined) {
    throw new Problem(`El estudio no puede estar en ${dataDirectory}: queda dentro del repositorio o de OneDrive, donde se puede dañar o publicar. Elegí otra carpeta.`);
  }
  if (second !== null && whyInRepository(second) !== undefined) throw new Problem(`Las copias no pueden estar en ${second}: queda dentro del repositorio. Elegí otra carpeta.`);
  if (second !== null && isInside(second, dataDirectory)) {
    throw new Problem(`${second} está adentro de la carpeta del estudio, así que no es un segundo lugar. Mejor una en otro disco.`);
  }
  for (const folder of [dataDirectory, second]) {
    if (folder !== null && isInside(folder, home.folder)) throw new Problem(`${folder} está adentro de la carpeta del programa, que se puede desinstalar. Elegí otra.`);
  }
}

function folderFrom(typed: string): string {
  if (!isAbsolute(typed)) throw new Problem(`"${typed}" no es una carpeta completa. Escribila desde el disco, como E:\\Atril.`);
  return resolve(typed);
}

function portFrom(typed: string): number {
  const port = Number(typed);
  if (!/^\d+$/.test(typed) || port < 1 || port > 65_535) throw new Problem(`"${typed}" no es un puerto. Tiene que ser un número entre 1 y 65535.`);
  return port;
}

/** The same names that the service accepts: two or more parts, and the last one begins with a letter. */
const PUBLIC_NAME = /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z][a-z0-9-]*[a-z0-9]$/;

function addressFrom(typed: string): string {
  const url = URL.canParse(typed) ? new URL(typed) : undefined;
  if (url?.protocol !== "https:" || !PUBLIC_NAME.test(url.hostname) || url.hostname.endsWith(".localhost") || url.href !== `${url.origin}/`) {
    throw new Problem(`"${typed}" no es una dirección pública. Tiene que ser como https://nombre.ejemplo.ts.net:8443, sin nada después.`);
  }
  return url.origin;
}
