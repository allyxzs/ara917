import { createServer } from "node:http";
import { analisar, parseCSV, serieExemplo } from "./clima.ts";
import { paginaHTML } from "./pagina.ts";

export const PORTA = 9170;

function json(res: any, obj: unknown): void {
  res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(obj));
}

export function criarServidor(): any {
  return createServer((req: any, res: any) => {
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    if (req.method === "GET" && url.pathname === "/") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(paginaHTML);
    } else if (req.method === "GET" && url.pathname === "/api/health") {
      json(res, { status: "ok", agente: "ara917", porta: PORTA });
    } else if (req.method === "GET" && url.pathname === "/api/demo") {
      json(res, { aviso: "série fictícia de exemplo, rotulada", ...analisar(serieExemplo()) });
    } else if (req.method === "POST" && url.pathname === "/api/analisar") {
      let corpo = "";
      req.on("data", (parte: any) => { corpo += parte; });
      req.on("end", () => {
        try {
          const registros = parseCSV(corpo);
          const ini = url.searchParams.get("base-inicio");
          const fim = url.searchParams.get("base-fim");
          json(res, analisar(registros, ini ? Number(ini) : undefined, fim ? Number(fim) : undefined));
        } catch (e) {
          json(res, { erro: e instanceof Error ? e.message : String(e) });
        }
      });
    } else {
      res.writeHead(404, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ erro: "rota não encontrada: " + url.pathname }));
    }
  });
}

export function servir(): void {
  criarServidor().listen(PORTA, "127.0.0.1", () => {
    console.log(`ARA 917 Clima & Planeta em http://127.0.0.1:${PORTA} (Ctrl+C para parar)`);
  });
}
