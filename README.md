# Bogotá Real Estate Open Data

Proyecto de Builker para publicar, consultar y explorar datos abiertos del mercado inmobiliario de Bogotá. Es una iniciativa independiente del portal general `datos.builker.com` y reemplaza conceptualmente al proyecto archivado Bogotá Apartments.

## Estado

Integración con Inmodata en implementación. Las pantallas que aún muestran datos de ejemplo lo indican en la interfaz.

## Rutas

- `/` — presentación y arquitectura del proyecto.
- `/consultas` — filtros y asistente.
- `/mapa` — exploración territorial.
- `/descargas` — catálogo de datasets.
- `/api` — referencia de integración.
- `/blog` — bitácora del proyecto.
- `/studio` — Sanity Studio.

## Desarrollo

```bash
npm install
npm run dev
```

Validación de producción:

```bash
npm run lint
npm run build
```

## Variables

Consulta `.env.example` para configurar Sanity y Mapbox. Los datos vienen de la API abierta de Inmodata (`https://api.inmodata.builker.com/open/v1`, documentación en `/open/docs`), que no requiere credenciales.

## Propiedad

Construido por [Builker](https://builker.com) con tecnología de datos prevista de [Inmodata](https://inmodata.builker.com).
