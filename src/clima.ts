// ARA 917 — Clima & Planeta.
// Série climática CSV local: médias móveis, anomalias vs linha de base,
// graus-dia e extremos. Dados de exemplo fictícios rotulados; sem previsão
// climática, sem rede — só a stdlib do Node.

export interface Registro {
  data: string; // AAAA-MM ou AAAA-MM-DD
  ano: number;
  mes: number;
  temp: number; // °C
}

export interface Analise {
  n: number;
  periodo: string;
  mediaGeral: number;
  baseInicio: number;
  baseFim: number;
  mediaBase: number;
  anomalias: { data: string; temp: number; anomalia: number }[];
  mediaMovel: { data: string; valor: number }[];
  maxima: Registro;
  minima: Registro;
  mesesAcimaDaBase: number;
  grausDiaAquecimento: number; // HDD, base 18 °C
  grausDiaResfriamento: number; // CDD, base 18 °C
  tendenciaPorDecada: number; // regressão linear simples, °C/década
}

export function parseCSV(texto: string): Registro[] {
  const registros: Registro[] = [];
  for (const linhaBruta of texto.split(/\r?\n/)) {
    const linha = linhaBruta.trim();
    if (!linha || linha.startsWith("#")) continue;
    const partes = linha.split(/[;,]/).map((p) => p.trim());
    if (partes.length < 2) continue;
    const m = partes[0].match(/^(\d{4})-(\d{2})(?:-(\d{2}))?$/);
    if (!m) continue; // cabeçalho ou linha inválida
    const temp = Number(partes[1].replace(",", "."));
    if (!Number.isFinite(temp)) continue;
    registros.push({ data: partes[0], ano: Number(m[1]), mes: Number(m[2]), temp });
  }
  registros.sort((a, b) => a.data.localeCompare(b.data));
  return registros;
}

export function media(xs: number[]): number {
  return xs.reduce((s, x) => s + x, 0) / xs.length;
}

export function mediaMovel(registros: Registro[], janela: number): { data: string; valor: number }[] {
  const out: { data: string; valor: number }[] = [];
  for (let i = janela - 1; i < registros.length; i++) {
    out.push({
      data: registros[i].data,
      valor: media(registros.slice(i - janela + 1, i + 1).map((r) => r.temp)),
    });
  }
  return out;
}

function diasNoMes(ano: number, mes: number): number {
  return new Date(Date.UTC(ano, mes, 0)).getUTCDate();
}

// Graus-dia: para registro mensal, aproxima multiplicando pelos dias do mês
// (aproximação rotulada); para registro diário, o próprio dia.
export function grausDia(registros: Registro[], baseC = 18): { aquecimento: number; resfriamento: number } {
  let aquecimento = 0;
  let resfriamento = 0;
  for (const r of registros) {
    const dias = r.data.length === 7 ? diasNoMes(r.ano, r.mes) : 1;
    aquecimento += Math.max(0, baseC - r.temp) * dias;
    resfriamento += Math.max(0, r.temp - baseC) * dias;
  }
  return { aquecimento, resfriamento };
}

// Regressão linear simples temperatura ~ tempo (anos decimais).
export function tendenciaPorDecada(registros: Registro[]): number {
  const xs = registros.map((r) => r.ano + (r.mes - 1) / 12);
  const ys = registros.map((r) => r.temp);
  const mx = media(xs);
  const my = media(ys);
  let num = 0;
  let den = 0;
  for (let i = 0; i < xs.length; i++) {
    num += (xs[i] - mx) * (ys[i] - my);
    den += (xs[i] - mx) * (xs[i] - mx);
  }
  return den === 0 ? 0 : (num / den) * 10;
}

export function analisar(registros: Registro[], baseInicio?: number, baseFim?: number, janela = 12): Analise {
  if (registros.length < 2) throw new Error("série precisa de ao menos 2 registros");
  const anos = registros.map((r) => r.ano);
  const ini = baseInicio ?? Math.min(...anos);
  // linha de base padrão: primeiros 5 anos da série (ou os anos pedidos)
  const fim = baseFim ?? Math.min(ini + 4, Math.max(...anos));
  const naBase = registros.filter((r) => r.ano >= ini && r.ano <= fim);
  if (naBase.length === 0) throw new Error(`nenhum registro na linha de base ${ini}–${fim}`);
  const mediaBase = media(naBase.map((r) => r.temp));
  const anomalias = registros.map((r) => ({ data: r.data, temp: r.temp, anomalia: r.temp - mediaBase }));
  const gd = grausDia(registros);
  return {
    n: registros.length,
    periodo: `${registros[0].data} a ${registros[registros.length - 1].data}`,
    mediaGeral: media(registros.map((r) => r.temp)),
    baseInicio: ini,
    baseFim: fim,
    mediaBase,
    anomalias,
    mediaMovel: mediaMovel(registros, Math.min(janela, registros.length)),
    maxima: registros.reduce((a, b) => (b.temp > a.temp ? b : a)),
    minima: registros.reduce((a, b) => (b.temp < a.temp ? b : a)),
    mesesAcimaDaBase: anomalias.filter((a) => a.anomalia > 0).length,
    grausDiaAquecimento: gd.aquecimento,
    grausDiaResfriamento: gd.resfriamento,
    tendenciaPorDecada: tendenciaPorDecada(registros),
  };
}

// Série de exemplo FICTÍCIA e rotulada: ciclo sazonal + aquecimento suave
// inventado, gerada por fórmula determinística (2015-01 a 2024-12).
export function serieExemplo(): Registro[] {
  const registros: Registro[] = [];
  for (let ano = 2015; ano <= 2024; ano++) {
    for (let mes = 1; mes <= 12; mes++) {
      const sazonal = 6 * Math.sin(((mes - 1) / 12) * 2 * Math.PI - Math.PI / 2);
      const aquecimento = (ano - 2015) * 0.06;
      const ondulacao = 0.4 * Math.sin(ano * 1.7 + mes * 0.9);
      const temp = Math.round((19 + sazonal + aquecimento + ondulacao) * 100) / 100;
      registros.push({ data: `${ano}-${String(mes).padStart(2, "0")}`, ano, mes, temp });
    }
  }
  return registros;
}

export function demoTexto(): string {
  const a = analisar(serieExemplo());
  const ultimas = a.anomalias.slice(-12);
  const linhas = [
    "ARA 917 — Clima & Planeta (demo determinística)",
    "ATENÇÃO: série de exemplo FICTÍCIA gerada por fórmula — não são dados climáticos reais nem previsão.",
    `Registros mensais: ${a.n} (${a.periodo})`,
    `Média geral: ${a.mediaGeral.toFixed(2)} °C`,
    `Linha de base ${a.baseInicio}–${a.baseFim}: média ${a.mediaBase.toFixed(2)} °C`,
    `Meses acima da linha de base: ${a.mesesAcimaDaBase} de ${a.n}`,
    `Extremos: máxima ${a.maxima.temp.toFixed(2)} °C em ${a.maxima.data}; mínima ${a.minima.temp.toFixed(2)} °C em ${a.minima.data}`,
    `Graus-dia (base 18 °C, aproximação mensal): aquecimento ${a.grausDiaAquecimento.toFixed(0)}, resfriamento ${a.grausDiaResfriamento.toFixed(0)}`,
    `Tendência linear da série fictícia: ${a.tendenciaPorDecada >= 0 ? "+" : ""}${a.tendenciaPorDecada.toFixed(2)} °C/década (descritiva, não é previsão)`,
    `Média móvel de 12 meses mais recente: ${a.mediaMovel[a.mediaMovel.length - 1].valor.toFixed(2)} °C em ${a.mediaMovel[a.mediaMovel.length - 1].data}`,
    "Anomalias dos últimos 12 meses (°C vs linha de base):",
    ...ultimas.map((x) => `  ${x.data}: ${x.temp.toFixed(2)} °C (anomalia ${x.anomalia >= 0 ? "+" : ""}${x.anomalia.toFixed(2)})`),
  ];
  return linhas.join("\n") + "\n";
}
