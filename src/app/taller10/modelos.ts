// T10 · Modelos de https://dummyjson.com/auth
import { HttpErrorResponse } from '@angular/common/http';

/** Base de las rutas protegidas. Para el servidor de la clase: '/api/auth'. */
export const AUTH_URL = 'https://dummyjson.com/auth';
export const LOGIN_URL = `${AUTH_URL}/login`;

/** Datos del usuario que se guardan en la sesión (sin la clave). */
export interface Usuario {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  image?: string;
}

/** Respuesta de POST /auth/login. */
export interface RespuestaLogin extends Usuario {
  email: string;
  accessToken: string;
  refreshToken: string;
}

/** Lo que se guarda en la signal y en localStorage. */
export interface Sesion {
  usuario: Usuario;
  accessToken: string;
}

export interface ProductoInventario {
  id: number;
  title: string;
  price: number;
  stock: number;
}

/** Respuesta de GET /auth/products/category/groceries. */
export interface RespuestaInventario {
  products: ProductoInventario[];
  total: number;
  skip: number;
  limit: number;
}

/** Condición de «Reponer»: estricta, el stock 10 no entra. */
export const necesitaReponer = (p: ProductoInventario) => p.stock < 10;

/** Texto legible de un error HTTP; usa el mensaje del servidor cuando lo hay. */
export function mensajeHttp(e: unknown): string {
  if (!(e instanceof HttpErrorResponse)) {
    return e instanceof Error ? e.message : 'Ocurrió un error inesperado.';
  }
  if (e.status === 0) {
    return 'Sin conexión con el servidor (status 0). Revise su red e intente de nuevo.';
  }
  const detalle = (e.error as { message?: string } | null)?.message;
  return `${detalle ?? e.statusText} (status ${e.status})`;
}
