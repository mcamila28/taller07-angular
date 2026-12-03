// T09 · Servicio del mercado: la ÚNICA puerta a la API (ningún componente inyecta HttpClient)
import { Injectable, Signal, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams, httpResource } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import {
  CambioProducto,
  Filtro,
  NuevoProducto,
  Producto,
  ProductoEliminado,
  RespuestaProductos,
} from './producto';

// URL base en una constante (R1)
export const API_URL = 'https://dummyjson.com/products';
const CATEGORIA = 'groceries';
const CAMPOS = 'title,price,stock';

/** 5. Traduce cualquier error HTTP a un texto legible para el usuario (R6). */
export function mensajeDe(e: unknown): string {
  if (!(e instanceof HttpErrorResponse)) {
    return e instanceof Error ? e.message : 'Ocurrió un error inesperado.';
  }
  const detalle = (e.error as { message?: string } | null)?.message;
  if (e.status === 0) {
    return 'Sin conexión con el servidor (status 0). Revise su red e intente de nuevo.';
  }
  if (e.status === 404) {
    return `No encontrado (status 404): ${detalle ?? 'el recurso no existe.'}`;
  }
  if (e.status >= 500) {
    return `El servidor falló (status ${e.status}). Intente más tarde.`;
  }
  return `La petición falló (status ${e.status}): ${detalle ?? e.statusText}`;
}

/** Convierte un HttpErrorResponse en Error con mensaje legible. */
const tratarError = (e: HttpErrorResponse) => throwError(() => new Error(mensajeDe(e)));

@Injectable({ providedIn: 'root' })
export class MercadoService {
  private readonly http = inject(HttpClient);

  /**
   * 3. Listado reactivo con httpResource. Se llama en el inicializador de un
   * componente (contexto de inyección); cada cambio del filtro repite la petición.
   *  - sin q:  GET /products/category/groceries?limit=0&select=…&sortBy=…&order=…
   *  - con q:  GET /products/search?q=…&select=…&sortBy=…&order=…&limit=…
   */
  listado(filtro: Signal<Filtro>) {
    return httpResource<RespuestaProductos>(() => {
      const f = filtro();
      const q = f.q.trim();
      const params: Record<string, string | number> = { limit: f.limit, select: CAMPOS };
      if (q) params['q'] = q;
      if (f.sortBy) {
        params['sortBy'] = f.sortBy;
        params['order'] = f.order;
      }
      return {
        url: q ? `${API_URL}/search` : `${API_URL}/category/${CATEGORIA}`,
        params,
      };
    });
  }

  /** 4. Búsqueda con HttpParams (versión get/subscribe). */
  buscar(q: string): Observable<RespuestaProductos> {
    const params = new HttpParams().set('q', q).set('select', CAMPOS);
    return this.http
      .get<RespuestaProductos>(`${API_URL}/search`, { params })
      .pipe(catchError(tratarError));
  }

  /** Detalle tipado: GET /products/:id (404 si no existe). */
  porId(id: number | string): Observable<Producto> {
    return this.http.get<Producto>(`${API_URL}/${id}`).pipe(catchError(tratarError));
  }

  /** Alta: POST /products/add → 201 con id nuevo. */
  crear(p: NuevoProducto): Observable<Producto> {
    return this.http
      .post<Producto>(`${API_URL}/add`, { ...p, category: CATEGORIA })
      .pipe(catchError(tratarError));
  }

  /** Cambio parcial: PATCH /products/:id → 200 con el registro cambiado. */
  cambiar(id: number, cambios: CambioProducto): Observable<Producto> {
    return this.http
      .patch<Producto>(`${API_URL}/${id}`, cambios)
      .pipe(catchError(tratarError));
  }

  /** Eliminación: DELETE /products/:id → 200 con isDeleted: true. */
  eliminar(id: number): Observable<ProductoEliminado> {
    return this.http
      .delete<ProductoEliminado>(`${API_URL}/${id}`)
      .pipe(catchError(tratarError));
  }
}
