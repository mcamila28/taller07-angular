// T10 · Interceptor funcional: token en las rutas /auth/ protegidas y manejo del 401
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { SesionService } from './sesion.service';
import { LOGIN_URL } from './modelos';

/** Protegida = pasa por /auth/ y no es el ingreso. Otras APIs nunca reciben el token. */
export const esProtegida = (url: string) => url.includes('/auth/') && !url.startsWith(LOGIN_URL);

export const tokenInterceptor: HttpInterceptorFn = (req, next) => {
  if (!esProtegida(req.url)) {
    return next(req); // C7: el POST /auth/login sale sin Authorization
  }

  const sesion = inject(SesionService);
  const router = inject(Router);
  const token = sesion.token();

  // 3. req es inmutable: se clona con la cabecera
  const conToken = token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

  // 7. 401 (sin token o vencido) -> cerrar() y volver al ingreso con el mensaje del servidor
  return next(conToken).pipe(
    catchError((e: unknown) => {
      if (e instanceof HttpErrorResponse && e.status === 401) {
        const mensaje = (e.error as { message?: string } | null)?.message ?? 'Sesión no válida';
        sesion.cerrar(`${mensaje} (status 401). Ingrese de nuevo.`);
        const volver = router.url.startsWith('/taller10/ingreso') ? undefined : router.url;
        router.navigate(['/taller10/ingreso'], { queryParams: { volver } });
      }
      return throwError(() => e);
    }),
  );
};
