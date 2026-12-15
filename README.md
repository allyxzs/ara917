# ARA 917 — Clima & Planeta

![Demonstração do ARA 917](assets/demo.gif)

<img src="assets/logo.svg" width="96" alt="Logo do ARA 917: globo terrestre de mesa">

> **Dados climáticos, riscos e adaptação — a sua série, analisada na sua mesa.**

O ARA 917 é uma ferramenta **local e privada** (TypeScript no Node 22+, zero dependências, sem rede) para analisar uma série climática em CSV guardada na sua máquina: anomalias em relação a uma linha de base, média móvel, graus-dia de aquecimento/resfriamento, extremos e tendência linear descritiva. A interface é um **globo terrestre de mesa** com termômetros (linha de base × média recente) e fitas de anomalia anual.

> ⚠️ **Honestidade científica:** a série da demo é **fictícia, gerada por fórmula e rotulada** — não são dados climáticos reais. Isto **não é uma previsão climática**: a tendência é apenas a reta descritiva ajustada à série fornecida, e graus-dia mensais são uma aproximação (média do mês × dias do mês), rotulada como tal.

## O que ele faz

- **CSV local**: linhas `AAAA-MM,temperatura` (ou `AAAA-MM-DD`), com cabeçalho e comentários `#` tolerados.
- **Anomalias vs linha de base**: média do período-base (padrão: primeiros 5 anos) e desvio de cada registro.
- **Média móvel** de 12 meses (janela configurável no núcleo).
- **Graus-dia** (base 18 °C): aquecimento (HDD) e resfriamento (CDD).
- **Extremos e contagens**: máxima/mínima com data, meses acima da linha de base.
- **Tendência linear** em °C/década por regressão simples — descritiva, não preditiva.

## Demo determinística

```console
$ ./bin/ara917 demo
ARA 917 — Clima & Planeta (demo determinística)
ATENÇÃO: série de exemplo FICTÍCIA gerada por fórmula — não são dados climáticos reais nem previsão.
Registros mensais: 120 (2015-01 a 2024-12)
Média geral: 19.26 °C
Linha de base 2015–2019: média 19.11 °C
Meses acima da linha de base: 62 de 120
Extremos: máxima 25.80 °C em 2023-07; mínima 12.83 °C em 2016-01
Graus-dia (base 18 °C, aproximação mensal): aquecimento 4869, resfriamento 9577
Tendência linear da série fictícia: +0.91 °C/década (descritiva, não é previsão)
Média móvel de 12 meses mais recente: 19.56 °C em 2024-12
...
```

Na série fictícia de 120 meses: média geral **19,26 °C**, linha de base 2015–2019 de **19,11 °C**, **62 de 120** meses acima da base e anomalias anuais que vão de **−0,15 °C (2015)** a **+0,45 °C (2024)** — porque a fórmula de exemplo embute um aquecimento inventado, não porque o planeta tenha sido medido aqui.

![Print do globo do ARA 917](assets/print.png)

![Gráfico de anomalias anuais gerado pelo próprio código](assets/grafico.svg)

## Como rodar

Pré-requisito: Node 22.18+ (type stripping nativo). Sem dependências.

```console
./bin/ara917 demo                                        # demo determinística
./bin/ara917 analisar exemplo/serie-ficticia.csv          # analisa um CSV local
./bin/ara917 analisar meu.csv --base-inicio 1991 --base-fim 2020
./bin/ara917 grafico > assets/grafico.svg                # regenera o gráfico
./bin/ara917 serve                                       # interface web local
./bin/ara917 --help
```

## Interface web

```console
./bin/ara917 serve
# ARA 917 Clima & Planeta em http://127.0.0.1:9170
```

Só escuta em `127.0.0.1:9170`. Cole a sua série CSV e os termômetros e as fitas de anomalia se atualizam; nada sai da máquina.

### API JSON

| Rota | Descrição |
|---|---|
| `GET /` | interface (globo de mesa) |
| `GET /api/health` | `{"status":"ok","agente":"ara917","porta":9170}` |
| `GET /api/demo` | análise da série fictícia de exemplo |
| `POST /api/analisar` | corpo CSV (`?base-inicio=&base-fim=` opcionais) → análise completa |

## Testes

```console
make test    # node --test — 10 testes
make check   # testes + gráfico byte a byte + demo
```

Os testes cobrem parsing de CSV, anomalias, média móvel, graus-dia (mensal e diário), determinismo da série fictícia/demo/gráfico e as rotas web.

## Privacidade

Tudo roda na sua máquina: sem nuvem, sem CDN, sem telemetria, sem rede externa. A sua série climática fica no seu computador.

## Estrutura

```
src/clima.ts      núcleo: CSV, anomalias, média móvel, graus-dia, tendência
src/grafico.ts    gera assets/grafico.svg
src/pagina.ts     UI globo de mesa com termômetros
src/servidor.ts   servidor 127.0.0.1:9170 + API JSON
src/main.ts       CLI
exemplo/          série fictícia rotulada em CSV
tools/            geração de print.png/demo.gif (PIL)
```

## Licença

MIT © 2026 allyxzs — veja [LICENSE](LICENSE).
