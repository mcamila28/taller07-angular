// T10 · Guard funcional: sin sesión, UrlTree al ingreso con ?volver=
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SesionService } from './sesion.service';

export const sesionGuard: CanActivateFn = (_ruta, estado) => {
  const sesion = inject(SesionService);
  const router = inject(Router);
  // 5. Se decide antes de cargar el componente: sin sesión no sale ninguna petición (C1)
  return sesion.estaAutenticado()
    ? true
    : router.createUrlTree(['/taller10/ingreso'], { queryParams: { volver: estado.url } });
};
