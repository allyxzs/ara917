// grafico.svg gerado pelo próprio código: fitas de anomalia anual.
import { analisar, serieExemplo } from "./clima.ts";

export function graficoSVG(): string {
  const registros = serieExemplo();
  const a = analisar(registros);
  // anomalia média por ano
  const porAno = new Map<number, number[]>();
  for (const an of a.anomalias) {
    const ano = Number(an.data.slice(0, 4));
    if (!porAno.has(ano)) porAno.set(ano, []);
    porAno.get(ano)!.push(an.anomalia);
  }
  const anos = [...porAno.keys()].sort();
  const medias = anos.map((ano) => {
    const xs = porAno.get(ano)!;
    return xs.reduce((s, x) => s + x, 0) / xs.length;
  });
  const maxAbs = Math.max(0.5, ...medias.map((m) => Math.abs(m)));
  const meioY = 250;
  const escala = 150 / maxAbs;
  let s = "";
  s += `<svg xmlns="http://www.w3.org/2000/svg" width="820" height="460" viewBox="0 0 820 460">\n`;
  s += `<rect width="820" height="460" fill="#eaf2f8"/>\n`;
  s += `<text x="410" y="42" text-anchor="middle" font-family="Georgia,serif" font-size="26" fill="#1d3a52">ARA 917 · Clima &amp; Planeta — anomalias anuais</text>\n`;
  s += `<text x="410" y="68" text-anchor="middle" font-family="Georgia,serif" font-size="15" fill="#4a6b85">série fictícia de exemplo · linha de base ${a.baseInicio}–${a.baseFim} (média ${a.mediaBase.toFixed(2)} °C) · não é previsão</text>\n`;
  s += `<line x1="60" y1="${meioY}" x2="760" y2="${meioY}" stroke="#1d3a52" stroke-width="2"/>\n`;
  anos.forEach((ano, i) => {
    const x = 80 + i * 68;
    const v = medias[i];
    const altura = Math.abs(v) * escala;
    const y = v >= 0 ? meioY - altura : meioY;
    const cor = v >= 0 ? "#c0392b" : "#2471a3";
    s += `<rect x="${x}" y="${y.toFixed(1)}" width="46" height="${altura.toFixed(1)}" rx="4" fill="${cor}"/>\n`;
    const yRotulo = v >= 0 ? y - 8 : y + altura + 18;
    s += `<text x="${x + 23}" y="${yRotulo.toFixed(1)}" text-anchor="middle" font-size="13" fill="#1d3a52">${v >= 0 ? "+" : ""}${v.toFixed(2)}</text>\n`;
    s += `<text x="${x + 23}" y="428" text-anchor="middle" font-family="Georgia,serif" font-size="14" fill="#1d3a52">${ano}</text>\n`;
  });
  s += `<text x="410" y="450" text-anchor="middle" font-size="12" fill="#4a6b85">fita vermelha = ano acima da linha de base · azul = abaixo · dados fictícios rotulados</text>\n`;
  s += `</svg>\n`;
  return s;
}
