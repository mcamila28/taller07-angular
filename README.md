# Talleres 07 y 08 · Domicilios de medicamentos: búsqueda reactiva, rutas y navegación

COM30 · Programación con Frameworks para Web · 2026-III · Maria Rodriguez

## Escenario
Seguimiento de domicilios de medicamentos (ampliación del Taller 06). Cada registro tiene
código, barrio, producto y estado (Pendiente, En ruta, Entregado). La búsqueda mira los campos
**barrio** y **producto**, sin tildes ni mayúsculas, sobre el texto recortado con `trim()`.
Con menos de 2 caracteres no se consulta.

## Técnica
- `DomicilioService.buscar(texto)`: `Observable<Domicilio[]>` con `of(...).pipe(delay(...))`,
  retardo `max(150, 1500 − 300 × longitud)` ms; contador `llamadas` con `asReadonly()`.
- Componente `Busqueda`: `valueChanges → map(trim) → debounceTime(300) → distinctUntilChanged → switchMap`,
  `of([])` bajo 2 caracteres, `toSignal` con `initialValue: []`, filtro por estado con `signal` + `computed`,
  historial de 5 consultas con `takeUntilDestroyed()`, `@for` con `track` y `@empty`.
- Sin rutas, sin HttpClient, sin NgModule ni `*ngIf`.

## Rutas (Taller 08)
| Ruta | Vista (componente) | Parámetro o carga |
|---|---|---|
| `''` | redirige a `/domicilios` | `pathMatch: 'full'` |
| `/domicilios` | `Listado` | consulta `?estado=` → `input()` |
| `/domicilios/nuevo` | `Alta` | `router.navigate` al detalle al guardar |
| `/domicilios/buscar` | `Busqueda` (Taller 07) | — |
| `/domicilios/:id` | `Detalle` | parámetro `:id` → `input.required()` |
| `/estadisticas` | `Estadisticas` | `loadComponent` (carga diferida) |
| `**` | `NoEncontrada` (404) | comodín, siempre al final |

`provideRouter(routes, withComponentInputBinding())` en `app.config.ts`; cada ruta tiene `title`;
menú con `routerLink` y `routerLinkActive` (Inicio con `{ exact: true }`) y un solo `<router-outlet />`.

## Mercado (Taller 09) · CRUD contra https://dummyjson.com con HttpClient
Ruta `/mercado` con `loadChildren` (`src/app/mercado/mercado.routes.ts`): listado y `/mercado/:id`.

| Operación | Petición | Dónde |
|---|---|---|
| Listado, búsqueda y orden | `GET /products/category/groceries` · `GET /products/search?q=` con `sortBy`, `order`, `limit` | `httpResource` en `MercadoService.listado()` |
| Detalle | `GET /products/:id` (404 como mensaje) | `porId()` con `get<Producto>` + `subscribe` |
| Alta | `POST /products/add` → 201 | `crear()` |
| Cambio de stock | `PATCH /products/:id` → 200 | `cambiar()` |
| Eliminación | `DELETE /products/:id` → 200, `isDeleted: true` | `eliminar()` |

- `provideHttpClient()` en `app.config.ts`; `MercadoService` es la única clase que inyecta `HttpClient`.
- Errores traducidos en el servicio con `catchError` y `mensajeDe()`: status 0 (sin conexión), 404 y 500 o más.
- La API no guarda las escrituras: el estado local (`listado.value`) se actualiza con la respuesta del servidor.
- Contador «Reponer» con `computed` (stock < 10).
- Casos C1–C10 probados: 27 productos, Reponer 3, POST 201 con id 195, PATCH 200, DELETE 200.

## Ejecutar
```bash
npm install
npx ng serve      # http://localhost:4200
npx ng build      # compila sin errores
```

## Archivos del taller
- `src/app/models/domicilio.ts`
- `src/app/services/domicilio.service.ts`
- `src/app/busqueda/` (componente, plantilla y estilos)
- `src/app/app.routes.ts`, `src/app/app.config.ts`, `src/app/app.html`
- `src/app/vistas/` (listado, detalle, alta, estadisticas, no-encontrada)
- `src/app/mercado/` (Taller 09: producto, mercado.service, mercado.routes, lista y detalle)
- Repositorio: https://github.com/mcamila28/taller07-angular
