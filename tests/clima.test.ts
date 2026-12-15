import { test } from "node:test";
import assert from "node:assert/strict";
import { analisar, demoTexto, grausDia, mediaMovel, parseCSV, serieExemplo } from "../src/clima.ts";
import { graficoSVG } from "../src/grafico.ts";

test("parseCSV ignora cabeçalho e ordena", () => {
  const r = parseCSV("data,temperatura\n2020-02,20.5\n2020-01,19\n# comentário\n");
  assert.equal(r.length, 2);
  assert.equal(r[0].data, "2020-01");
  assert.equal(r[1].temp, 20.5);
});

test("anomalias vs linha de base", () => {
  const r = parseCSV("2020-01,10\n2020-02,20\n2021-01,15\n2021-02,25\n");
  const a = analisar(r, 2020, 2020);
  assert.equal(a.mediaBase, 15);
  assert.deepEqual(a.anomalias.map((x) => x.anomalia), [-5, 5, 0, 10]);
  assert.equal(a.mesesAcimaDaBase, 2);
  assert.equal(a.maxima.data, "2021-02");
  assert.equal(a.minima.data, "2020-01");
});

test("média móvel de janela 2", () => {
  const r = parseCSV("2020-01,10\n2020-02,20\n2020-03,30\n");
  assert.deepEqual(mediaMovel(r, 2).map((x) => x.valor), [15, 25]);
});

test("graus-dia mensal aproxima pelos dias do mês", () => {
  // jan/2020: 31 dias a 8 °C -> (18-8)*31 = 310 de aquecimento
  const gd = grausDia(parseCSV("2020-01,8\n"));
  assert.equal(gd.aquecimento, 310);
  assert.equal(gd.resfriamento, 0);
  // registro diário a 28 °C -> 10 de resfriamento
  const gd2 = grausDia(parseCSV("2020-01-15,28\n"));
  assert.equal(gd2.resfriamento, 10);
});

test("série de exemplo fictícia: 120 meses determinísticos", () => {
  const s = serieExemplo();
  assert.equal(s.length, 120);
  assert.equal(s[0].data, "2015-01");
  assert.equal(s[119].data, "2024-12");
  assert.deepEqual(serieExemplo(), s);
  const a = analisar(s);
  assert.equal(a.baseInicio, 2015);
  assert.equal(a.baseFim, 2019);
  assert.ok(a.tendenciaPorDecada > 0, "fórmula fictícia aquece");
});

test("demo determinística e rotulada como fictícia", () => {
  const d = demoTexto();
  assert.equal(d, demoTexto());
  assert.match(d, /FICTÍCIA/);
  assert.match(d, /não.*previsão/);
});

test("gráfico determinístico com fitas por ano", () => {
  const g = graficoSVG();
  assert.equal(g, graficoSVG());
  assert.match(g, /anomalias anuais/);
  assert.match(g, /2024/);
  assert.match(g, /fictícia/);
});

test("analisar rejeita série curta", () => {
  assert.throws(() => analisar(parseCSV("2020-01,10\n")));
});
