import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { routes } from './app.routes';
import { tokenInterceptor } from './taller10/token.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    // T08: los parámetros de ruta y de consulta llegan a input()
    provideRouter(routes, withComponentInputBinding()),
    // T09 · 1. HttpClient para toda la app (sin withFetch: fetch ya es el valor por defecto)
    // T10 · 4. el interceptor funcional agrega el token a las rutas /auth/ protegidas
    provideHttpClient(withInterceptors([tokenInterceptor])),
  ],
};
