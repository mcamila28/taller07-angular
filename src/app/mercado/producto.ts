// T09 · 2. Modelos de la API https://dummyjson.com (categoría groceries)

export interface Producto {
  id: number;
  title: string;
  price: number;
  stock: number;
  category?: string;
}

/** Respuesta de listado, búsqueda y orden: { products, total, skip, limit }. */
export interface RespuestaProductos {
  products: Producto[];
  total: number;
  skip: number;
  limit: number;
}

/** Cuerpo del alta (POST /products/add). */
export type NuevoProducto = Omit<Producto, 'id'>;

/** Cuerpo del cambio (PATCH /products/:id): solo precio o stock. */
export type CambioProducto = Partial<Pick<Producto, 'price' | 'stock'>>;

/** Respuesta de DELETE /products/:id. */
export interface ProductoEliminado extends Producto {
  isDeleted: boolean;
  deletedOn: string;
}

/** Filtros de búsqueda y orden que envía el listado. */
export interface Filtro {
  q: string;
  sortBy: '' | 'title' | 'price' | 'stock';
  order: 'asc' | 'desc';
  limit: number; // 0 = todos
}

/** Umbral estricto de «Reponer»: stock 10 no entra (C2). */
export const UMBRAL_REPONER = 10;
export const necesitaReponer = (p: Producto) => p.stock < UMBRAL_REPONER;
