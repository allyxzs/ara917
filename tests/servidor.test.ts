import { test } from "node:test";
import assert from "node:assert/strict";
import { criarServidor } from "../src/servidor.ts";

async function comServidor(fn: (base: string) => Promise<void>): Promise<void> {
  const srv = criarServidor();
  await new Promise<void>((resolve) => srv.listen(0, "127.0.0.1", resolve));
  const porta = srv.address().port;
  try {
    await fn(`http://127.0.0.1:${porta}`);
  } finally {
    srv.close();
  }
}

test("health, demo e página", async () => {
  await comServidor(async (base) => {
    const health = await (await fetch(base + "/api/health")).json();
    assert.equal(health.porta, 9170);
    assert.equal(health.status, "ok");
    const demo = await (await fetch(base + "/api/demo")).json();
    assert.match(demo.aviso, /fictícia/);
    assert.equal(demo.n, 120);
    const pagina = await (await fetch(base + "/")).text();
    assert.match(pagina, /globo/);
    assert.match(pagina, /FICTÍCIA/);
  });
});

test("POST /api/analisar com CSV", async () => {
  await comServidor(async (base) => {
    const resp = await fetch(base + "/api/analisar", {
      method: "POST",
      body: "2020-01,10\n2020-02,20\n2021-01,15\n2021-02,25\n",
    });
    const j = await resp.json();
    assert.equal(j.n, 4);
    assert.equal(j.mediaGeral, 17.5);
  });
});
