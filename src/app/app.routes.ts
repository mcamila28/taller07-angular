import { Routes } from '@angular/router';
import { Listado } from './vistas/listado/listado';
import { Detalle } from './vistas/detalle/detalle';
import { Alta } from './vistas/alta/alta';
import { NoEncontrada } from './vistas/no-encontrada/no-encontrada';
import { Busqueda } from './busqueda/busqueda';
import { Parcial2 } from './parcial2/parcial2';
import { DetalleParcial } from './parcial2/detalle/detalle-parcial';

export const routes: Routes = [
  { path: '', redirectTo: 'domicilios', pathMatch: 'full' },
  { path: 'domicilios', component: Listado, title: 'Domicilios' },
  // «nuevo» y «buscar» van antes de :id; si no, se leerían como un código
  { path: 'domicilios/nuevo', component: Alta, title: 'Nuevo domicilio' },
  { path: 'domicilios/buscar', component: Busqueda, title: 'Buscar domicilios' },
  { path: 'domicilios/:id', component: Detalle, title: 'Detalle del domicilio' },
  {
    path: 'estadisticas',
    loadComponent: () => import('./vistas/estadisticas/estadisticas').then((m) => m.Estadisticas),
    title: 'Estadísticas',
  },
  { path: 'parcial2', component: Parcial2, title: 'Parcial 2' },
  { path: 'parcial2/detalle/:codigo', component: DetalleParcial, title: 'Detalle parcial' },
  // T09: sección /mercado cargada de forma diferida con loadChildren
  {
    path: 'mercado',
    loadChildren: () => import('./mercado/mercado.routes').then((m) => m.MERCADO_ROUTES),
  },
  // T10: inventario con acceso restringido (ingreso + guard), cargado con loadChildren
  {
    path: 'taller10',
    loadChildren: () => import('./taller10/taller10.routes').then((m) => m.TALLER10_ROUTES),
  },
  { path: '**', component: NoEncontrada, title: 'Página no encontrada' },
];