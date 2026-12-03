// T09 · Rutas hijas de /mercado (cargadas con loadChildren)
import { Routes } from '@angular/router';

export const MERCADO_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./lista/mercado-lista').then((m) => m.MercadoLista),
    title: 'Mercado',
  },
  {
    path: ':id',
    loadComponent: () => import('./detalle/mercado-detalle').then((m) => m.MercadoDetalle),
    title: 'Detalle del producto',
  },
];
