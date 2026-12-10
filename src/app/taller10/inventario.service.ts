// T10 · Inventario protegido. No escribe la cabecera Authorization: la agrega el interceptor.
import { Injectable } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { AUTH_URL, RespuestaInventario } from './modelos';

@Injectable({ providedIn: 'root' })
export class InventarioService {
  /** GET /auth/products/category/groceries?limit=0&select=title,price,stock (llamar en un inicializador). */
  groceries() {
    return httpResource<RespuestaInventario>(() => ({
      url: `${AUTH_URL}/products/category/groceries`,
      params: { limit: 0, select: 'title,price,stock' },
    }));
  }
}
