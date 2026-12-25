import assert from "node:assert/strict";
import { answer, ask } from "../src/control.ts";
import { connect } from "../src/github/connect.ts";
import { Problem } from "../src/home.ts";
import { place } from "./fixtures.ts";
import { it } from "./it.ts";

const never = new Promise<never>(() => undefined);

it("says that Atril does not answer when its process is there and hangs", async (t) => {
  const { home } = await place(t);
  const control = await answer(home, () => never);
  try {
    const rest = "La computadora puede estar muy ocupada: esperá un rato y probá de nuevo. Si sigue igual, reiniciala. Lo que anotaste ya está guardado.";
    await assert.rejects(ask(home, "status", 1000), new Problem(`Atril no contestó en 1 segundo. ${rest}`));
    await assert.rejects(ask(home, "stop", 1000), new Problem(`Atril no terminó de apagarse en 1 segundo. ${rest}`));
  } finally {
    control?.close();
  }
});

it("says that there is no connection when the program of GitHub does not end", async (t) => {
  const { home } = await place(t);
  const gh = () => ({ isWell: false, stdout: "", stderr: "spawnSync gh ETIMEDOUT" });
  await assert.rejects(connect(home, { gh, confirm: () => Promise.resolve(true), say: () => undefined }), /^Error: No hay conexión con GitHub\./);
});
