// T10 · Servicio de sesión: signal privada + localStorage
import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, throwError } from 'rxjs';
import { LOGIN_URL, RespuestaLogin, Sesion, Usuario, mensajeHttp } from './modelos';

const CLAVE_STORAGE = 't10.sesion';

/** Lee la sesión guardada (F5 no la pierde, C6). */
function leerGuardada(): Sesion | null {
  try {
    const texto = localStorage.getItem(CLAVE_STORAGE);
    const s = texto ? (JSON.parse(texto) as Sesion) : null;
    return s?.accessToken && s.usuario ? s : null;
  } catch {
    return null;
  }
}

@Injectable({ providedIn: 'root' })
export class SesionService {
  private readonly http = inject(HttpClient);

  // 1. signal privada; afuera solo se exponen computed de lectura
  private readonly sesion = signal<Sesion | null>(leerGuardada());
  private readonly avisoInterno = signal<string | null>(null);

  readonly usuario = computed<Usuario | null>(() => this.sesion()?.usuario ?? null);
  readonly token = computed<string | null>(() => this.sesion()?.accessToken ?? null);
  readonly estaAutenticado = computed(() => this.token() !== null);
  readonly nombre = computed(() => {
    const u = this.usuario();
    return u ? `${u.firstName} ${u.lastName}` : '';
  });
  /** Motivo del último cierre forzado (p. ej. «Token Expired!»), para el ingreso. */
  readonly aviso = this.avisoInterno.asReadonly();

  // 2. POST /auth/login -> signal + localStorage. El interceptor no agrega el token aquí.
  iniciar(username: string, password: string, expiresInMins = 30): Observable<Usuario> {
    return this.http
      .post<RespuestaLogin>(LOGIN_URL, { username, password, expiresInMins })
      .pipe(
        map((r) => {
          const usuario: Usuario = {
            id: r.id,
            username: r.username,
            firstName: r.firstName,
            lastName: r.lastName,
            image: r.image,
          };
          const nueva: Sesion = { usuario, accessToken: r.accessToken };
          this.sesion.set(nueva);
          localStorage.setItem(CLAVE_STORAGE, JSON.stringify(nueva));
          this.avisoInterno.set(null);
          return usuario;
        }),
        catchError((e) => throwError(() => new Error(mensajeHttp(e)))),
      );
  }

  /** Borra la sesión de la signal y de localStorage (C8). */
  cerrar(motivo: string | null = null) {
    this.sesion.set(null);
    localStorage.removeItem(CLAVE_STORAGE);
    this.avisoInterno.set(motivo);
  }

  limpiarAviso() {
    this.avisoInterno.set(null);
  }
}
