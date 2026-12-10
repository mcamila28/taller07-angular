# Talleres 07 a 10 · Domicilios de medicamentos: búsqueda reactiva, rutas y navegación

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

## Inventario con acceso restringido (Taller 10) · token, interceptor y guard
Ruta `/taller10` con `loadChildren` (`src/app/taller10/taller10.routes.ts`): `/taller10/ingreso` y `/taller10/inventario`, bajo una sección con el nombre del usuario y el botón «Salir».

| Pieza | Archivo | Qué hace |
|---|---|---|
| Sesión | `sesion.service.ts` | `signal` privada; `usuario`, `token` y `estaAutenticado` con `computed`; `iniciar()` → `POST /auth/login` y guarda en `localStorage`; `cerrar()` borra ambos |
| Interceptor | `token.interceptor.ts` | `HttpInterceptorFn` registrado con `withInterceptors`: `Authorization: Bearer …` solo en URLs `/auth/` distintas de `/auth/login`; ante un 401 cierra la sesión y lleva al ingreso con el mensaje del servidor |
| Guard | `sesion.guard.ts` | `CanActivateFn`: sin sesión devuelve un `UrlTree` a `/taller10/ingreso?volver=…` |
| Ingreso | `ingreso/` | Reactive Forms: usuario obligatorio, clave de 6 o más caracteres, `expiresInMins` |
| Inventario | `inventario.service.ts`, `inventario/` | `httpResource` a `GET /auth/products/category/groceries`; total y «Reponer» (stock < 10) con `computed` |

Usuarios de prueba: `emilys / emilyspass`, `michaelw / michaelwpass`. Resultado esperado: 27 productos, Reponer 3 (Apple 8, Eggs 9, Green Chili Pepper 3).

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
