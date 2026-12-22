# ¿Cierra el número?

**[Try it live: cierra-el-numero.vercel.app](https://cierra-el-numero.vercel.app/)** (the app is in Spanish)

*"¿Cierra el número?"* means "Do the numbers add up?". It analyzes a buy-to-let purchase in Argentina with a UVA
(inflation-indexed) mortgage, step by step: whether the rent covers the payment, how much cash you need to get in,
and what happens if the scenario changes. The **Bajo el capó** ("Under the hood") button shows where each figure comes from.

> These are scenarios, not financial advice.

## Architecture

```mermaid
flowchart LR
  W[web: React + TanStack Query] -->|/api| A[api: NestJS]
  A -->|MarketDataSource port| B[BCRA, Central Bank]
  A -->|AnalysisRepository port| P[(PostgreSQL)]
  D[domain: calculations and Zod schemas] -.-> W
  D -.-> A
```

| Folder | What's inside |
| --- | --- |
| `packages/domain` | Calculations, limits and schemas. No React, no Nest. |
| `apps/api` | Central Bank data and saved analyses. |
| `apps/web` | Wizard and results, organized by feature. |

## Decisions

- **Shared domain:** the web app and the API validate with the same Zod schema, so they can't disagree.
- **Calculations run in the browser:** results are instant and the app keeps working if the API fails.
- **Ports and adapters only where something is external:** the Central Bank and the database. Tests and local development use an in-memory repository.
- **Cached Central Bank data:** kept for one hour; if the bank's API fails, the last good value is used and the app says so.
- **Production won't start without `DATABASE_URL`:** saving in memory would silently lose links.
- **Short links with a fallback:** if saving fails, the analysis travels after the `#` in the URL.

## Running it

You need Node.js 24. PostgreSQL is not required: without `DATABASE_URL`, analyses are kept in memory.

```bash
npm install
npm run dev
```

`npm test` runs the tests and `npm run build` compiles the three packages. The PostgreSQL adapter test runs
when `TEST_DATABASE_URL` is set (CI provides a database service).

## API

| Method | Path | |
| --- | --- | --- |
| GET | `/api/market` | UVA and US dollar values, with their date and origin |
| POST | `/api/analyses` | Saves the figures of an analysis for 90 days |
| GET | `/api/analyses/:id` | Retrieves it |

## Deploying to Vercel

`vercel.json` defines two services (Vercel Services, in beta): the web app at `/` and the API at `/api`.
It needs a PostgreSQL database and the `DATABASE_URL` variable; migrations run during the build.

## How it calculates

- Everything is in **today's pesos**. The UVA payment follows inflation, so it stays constant; what matters is how rent and the dollar move relative to it.
- **French amortization**; the interest rate is an editable assumption.
- **Net rent:** rent minus vacant months and expenses.
- **Getting your money back:** property value, minus debt, plus accumulated cash flow, minus the initial cash.

## Privacy and limits

- Sharing stores only the figures of the analysis. Anyone with the link can see them.
- The rate limit lives in memory, so on serverless it is partial: each instance counts on its own.
- It doesn't include insurance, income tax, selling costs, the bank's income requirements or opportunity cost.
- The examples are made up.

## Data

[BCRA statistics API](https://www.bcra.gob.ar/en/central-bank-api-catalog/): UVA (variable 31) and retail US dollar selling rate (variable 4).
