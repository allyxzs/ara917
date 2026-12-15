import { readFileSync, writeFileSync } from "node:fs";
import { analisar, demoTexto, parseCSV } from "./clima.ts";
import { graficoSVG } from "./grafico.ts";
import { servir } from "./servidor.ts";

const AJUDA = `ARA 917 — Clima & Planeta (local e privado, só stdlib do Node)
Uso: ara917 <comando>
  demo                          demo determinística (série fictícia rotulada)
  grafico                       imprime o grafico.svg (redirecione para arquivo)
  serve                         interface web em http://127.0.0.1:9170
  analisar <arquivo.csv>        anomalias, graus-dia e extremos da sua série
                                [--base-inicio AAAA --base-fim AAAA]
  --version | --help
Formato do CSV: uma linha AAAA-MM,temperatura (ou AAAA-MM-DD) por registro.
`;

const args = process.argv.slice(2);
const cmd = args[0] ?? "--help";

function opcao(nome: string): number | undefined {
  const i = args.indexOf(nome);
  return i >= 0 && args[i + 1] ? Number(args[i + 1]) : undefined;
}

switch (cmd) {
  case "demo":
    process.stdout.write(demoTexto());
    break;
  case "grafico":
    if (args[1]) {
      writeFileSync(args[1], graficoSVG());
      console.log("gráfico escrito em " + args[1]);
    } else {
      process.stdout.write(graficoSVG());
    }
    break;
  case "serve":
    servir();
    break;
  case "analisar": {
    if (!args[1]) {
      console.error("uso: ara917 analisar <arquivo.csv>");
      process.exit(1);
    }
    try {
      const registros = parseCSV(readFileSync(args[1], "utf-8"));
      const a = analisar(registros, opcao("--base-inicio"), opcao("--base-fim"));
      console.log(`Registros: ${a.n} (${a.periodo})`);
      console.log(`Média geral: ${a.mediaGeral.toFixed(2)} °C`);
      console.log(`Linha de base ${a.baseInicio}–${a.baseFim}: média ${a.mediaBase.toFixed(2)} °C`);
      console.log(`Meses acima da linha de base: ${a.mesesAcimaDaBase} de ${a.n}`);
      console.log(`Extremos: máxima ${a.maxima.temp.toFixed(2)} °C em ${a.maxima.data}; mínima ${a.minima.temp.toFixed(2)} °C em ${a.minima.data}`);
      console.log(`Graus-dia (base 18 °C): aquecimento ${a.grausDiaAquecimento.toFixed(0)}, resfriamento ${a.grausDiaResfriamento.toFixed(0)}`);
      console.log(`Tendência descritiva: ${a.tendenciaPorDecada >= 0 ? "+" : ""}${a.tendenciaPorDecada.toFixed(2)} °C/década (não é previsão)`);
    } catch (e) {
      console.error("erro:", e instanceof Error ? e.message : String(e));
      process.exit(1);
    }
    break;
  }
  case "--version":
  case "-V":
    console.log("ara917 1.0.0");
    break;
  case "--help":
  case "-h":
  case "ajuda":
    process.stdout.write(AJUDA);
    break;
  default:
    console.error(`comando desconhecido: ${cmd}\n${AJUDA}`);
    process.exit(1);
}
