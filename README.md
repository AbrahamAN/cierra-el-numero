# ¿Cierra el número?

**[Probalo en vivo: cierra-el-numero.vercel.app](https://cierra-el-numero.vercel.app/)**

Analizá una compra para alquilar con crédito hipotecario UVA, paso a paso: si el alquiler cubre la cuota, cuánta plata
necesitás para entrar y qué pasa si el escenario cambia. El botón **Bajo el capó** muestra de dónde sale cada dato.

> Son escenarios, no asesoramiento financiero.

## Arquitectura

```mermaid
flowchart LR
  W[web: React + TanStack Query] -->|/api| A[api: NestJS]
  A -->|puerto MarketDataSource| B[BCRA]
  A -->|puerto AnalysisRepository| P[(PostgreSQL)]
  D[domain: cálculo y esquemas Zod] -.-> W
  D -.-> A
```

| Carpeta | Qué tiene |
| --- | --- |
| `packages/domain` | Cálculo, límites y esquemas. Sin React ni Nest. |
| `apps/api` | Datos del BCRA y análisis guardados. |
| `apps/web` | Asistente y resultado, organizado por función. |

## Decisiones

- **Dominio compartido:** la web y la API validan con el mismo esquema Zod, así no se contradicen.
- **El cálculo corre en el navegador:** responde al instante y sigue andando si la API falla.
- **Puertos y adaptadores solo donde hay algo externo:** el BCRA y la base de datos. En tests y en local se usa un repositorio en memoria.
- **BCRA con caché:** se guarda una hora; si el BCRA falla se usa el último dato bueno y se avisa.
- **Producción sin `DATABASE_URL` no arranca:** guardar en memoria perdería los links sin avisar.
- **Links cortos con salida de emergencia:** si no se puede guardar, el análisis viaja después del `#`.

## Cómo correrlo

Necesitás Node.js 24. No hace falta PostgreSQL: sin `DATABASE_URL` los análisis quedan en memoria.

```bash
npm install
npm run dev
```

`npm test` corre los tests y `npm run build` compila los tres paquetes. El test del adaptador PostgreSQL corre
si existe `TEST_DATABASE_URL` (en CI hay una base de servicio).

## API

| Método | Ruta | |
| --- | --- | --- |
| GET | `/api/market` | UVA y dólar, con fecha y origen del dato |
| POST | `/api/analyses` | Guarda los números de un análisis por 90 días |
| GET | `/api/analyses/:id` | Lo recupera |

## Publicar en Vercel

`vercel.json` define dos servicios (Vercel Services, en beta): la web en `/` y la API en `/api`.
Hace falta una base PostgreSQL y la variable `DATABASE_URL`; las migraciones corren al compilar.

## Cómo calcula

- Todo está en **pesos de hoy**. La cuota UVA acompaña la inflación, así que se mantiene constante; importa cuánto se mueven el alquiler y el dólar respecto de ella.
- Crédito con **sistema francés**; la tasa es un supuesto editable.
- **Alquiler neto:** alquiler menos meses vacíos y gastos.
- **Recuperás tu plata:** valor de la propiedad, menos deuda, más flujo acumulado, menos el dinero inicial.

## Privacidad y límites

- Al compartir se guardan solo los números del análisis. Cualquiera con el link puede verlos.
- El límite de peticiones vive en memoria, así que en serverless es parcial: cada instancia cuenta por su lado.
- No incluye seguros, impuesto a las ganancias, gastos de venta, requisitos de ingresos del banco ni costo de oportunidad.
- Los ejemplos son inventados.

## Datos

[API de estadísticas del BCRA](https://www.bcra.gob.ar/en/central-bank-api-catalog/): UVA (variable 31) y dólar minorista vendedor (variable 4).
