# ¿Cierra el número?

**[Probalo en vivo: cierra-el-numero.vercel.app](https://cierra-el-numero.vercel.app/)**

Analizá una compra para alquilar con crédito hipotecario UVA: si el alquiler cubre la cuota, cuánta plata necesitás
para entrar, la rentabilidad y qué pasa si el escenario cambia. El botón **Bajo el capó** muestra de dónde sale cada dato.

> Son escenarios, no asesoramiento financiero.

## Cómo correrlo

Necesitás Node.js 24.

```bash
npm install
npm run dev
```

`npm test` corre los tests y `npm run build` genera la versión para publicar en `dist/`.

## Publicar en Vercel

Importá el repositorio desde Vercel. La configuración está en `vercel.json` y no hacen falta variables de entorno.

## Arquitectura

```mermaid
flowchart LR
  B[API pública del BCRA] -->|UVA y dólar| Q[TanStack Query]
  Q --> C[calc.ts: funciones puras]
  U[Datos que carga la persona] --> C
  C --> R[React + gráfico SVG]
```

## Cómo calcula

- Todo está en **pesos de hoy**. La cuota UVA acompaña la inflación, así que se mantiene constante; importa cuánto se mueven el alquiler y el dólar respecto de ella.
- Crédito con **sistema francés**; la tasa es un supuesto editable.
- **Alquiler neto:** alquiler menos meses vacíos y gastos.
- **Recuperás tu plata:** valor de la propiedad, menos deuda, más flujo acumulado, menos el dinero inicial.

## Compartir

**Compartir este análisis** genera un link con los datos cargados. Viajan después del `#`, que el navegador no envía al servidor,
pero cualquiera que reciba el link puede verlos.

## Qué no incluye

Seguros, impuesto a las ganancias, gastos de venta, requisitos de ingresos del banco ni costo de oportunidad.
Los ejemplos son inventados.

## Datos

[API de estadísticas del BCRA](https://www.bcra.gob.ar/en/central-bank-api-catalog/): UVA (variable 31) y dólar minorista vendedor (variable 4).
Si no responde, la app usa valores guardados y lo avisa.

## Hoja de ruta

- [x] v1: calculadora, ejemplos, gráfico y Bajo el capó
- [x] Link para compartir un análisis
- [ ] v2: mapa, API en NestJS y PostgreSQL
- [ ] v3: caché en Redis y comparación entre propiedades
