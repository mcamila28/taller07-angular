// T10 · Rutas hijas de /taller10 (cargadas con loadChildren desde app.routes.ts)
import { Routes } from '@angular/router';

export const TALLER10_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./seccion/seccion').then((m) => m.Seccion),
    children: [
      { path: '', redirectTo: 'inventario', pathMatch: 'full' },
      {
        path: 'ingreso',
        loadComponent: () => import('./ingreso/ingreso').then((m) => m.Ingreso),
        title: 'Ingreso · Taller 10',
      },
      // 6. Ruta protegida por el guard
      {
        path: 'inventario',
        loadComponent: () => import('./inventario/inventario').then((m) => m.Inventario),
        title: 'Inventario · Taller 10',
      },
    ],
  },
];
