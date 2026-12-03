// T09 · Listado del mercado: httpResource + búsqueda/orden + alta, cambio y eliminación
import { Component, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MercadoService, mensajeDe } from '../mercado.service';
import { Filtro, Producto, necesitaReponer } from '../producto';

@Component({
  selector: 'app-mercado-lista',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './mercado-lista.html',
  styleUrl: './mercado-lista.css',
})
export class MercadoLista {
  // 6. Solo el servicio; nunca HttpClient
  private readonly servicio = inject(MercadoService);
  private readonly fb = inject(NonNullableFormBuilder);

  // --- Filtro (búsqueda y orden) -------------------------------------------
  readonly filtro = signal<Filtro>({ q: '', sortBy: '', order: 'asc', limit: 0 });
  readonly formFiltro = this.fb.group({
    q: '',
    sortBy: '' as Filtro['sortBy'],
    order: 'asc' as Filtro['order'],
    limit: [0, [Validators.min(0)]],
  });

  // --- Listado con httpResource (R2) ---------------------------------------
  readonly listado = this.servicio.listado(this.filtro);

  /** Productos del estado local (la API no guarda: se actualiza con cada respuesta). */
  readonly productos = computed<Producto[]>(() =>
    this.listado.hasValue() ? this.listado.value().products : [],
  );
  readonly errorListado = computed(() => {
    const e = this.listado.error();
    return e ? mensajeDe(e) : null;
  });
  readonly vacio = computed(() => this.listado.hasValue() && this.productos().length === 0);

  /** Contador «Reponer»: stock < 10 (estricto, C2). */
  readonly reponer = computed(() => this.productos().filter(necesitaReponer));
  readonly esReponer = necesitaReponer;

  // --- Escrituras: estado de cada petición ---------------------------------
  readonly ocupado = signal(false);
  readonly aviso = signal<string | null>(null);
  readonly errorEscritura = signal<string | null>(null);

  readonly formAlta = this.fb.group({
    title: ['', [Validators.required]],
    price: [0, [Validators.required, Validators.min(0.01)]],
    stock: [0, [Validators.required, Validators.min(0)]],
  });

  /** id del producto cuyo stock se está editando, y valor nuevo. */
  readonly editando = signal<number | null>(null);
  readonly stockNuevo = signal(0);

  aplicarFiltro() {
    const v = this.formFiltro.getRawValue();
    this.filtro.set({ q: v.q, sortBy: v.sortBy, order: v.order, limit: Number(v.limit) || 0 });
  }

  limpiarFiltro() {
    this.formFiltro.reset();
    this.aplicarFiltro();
  }

  // C8 · POST
  crear() {
    if (this.formAlta.invalid) return;
    const v = this.formAlta.getRawValue();
    this.iniciar();
    this.servicio.crear({ title: v.title.trim(), price: Number(v.price), stock: Number(v.stock) })
      .subscribe({
        next: (nuevo) => {
          this.actualizarLocal((lista) => [...lista, nuevo]);
          this.terminar(`Producto creado (POST 201) con id ${nuevo.id}: ${nuevo.title}.`);
          this.formAlta.reset();
        },
        error: (e: Error) => this.fallar(e),
      });
  }

  // C9 · PATCH
  editarStock(p: Producto) {
    this.editando.set(p.id);
    this.stockNuevo.set(p.stock);
  }

  guardarStock(p: Producto) {
    const stock = Number(this.stockNuevo());
    if (!Number.isInteger(stock) || stock < 0) {
      this.errorEscritura.set('El stock debe ser un entero mayor o igual a 0.');
      return;
    }
    this.iniciar();
    this.servicio.cambiar(p.id, { stock }).subscribe({
      next: (cambiado) => {
        // se toma el registro que devuelve el servidor
        this.actualizarLocal((lista) =>
          lista.map((x) => (x.id === cambiado.id ? { ...x, ...cambiado } : x)),
        );
        this.editando.set(null);
        this.terminar(`Stock de ${cambiado.title} actualizado (PATCH 200) a ${cambiado.stock}.`);
      },
      error: (e: Error) => this.fallar(e),
    });
  }

  // C10 · DELETE
  eliminar(p: Producto) {
    if (!confirm(`¿Eliminar «${p.title}»?`)) return;
    this.iniciar();
    this.servicio.eliminar(p.id).subscribe({
      next: (r) => {
        if (r.isDeleted) this.actualizarLocal((lista) => lista.filter((x) => x.id !== r.id));
        this.terminar(`${r.title} eliminado (DELETE 200, isDeleted: ${r.isDeleted}).`);
      },
      error: (e: Error) => this.fallar(e),
    });
  }

  /** Actualiza el valor del httpResource con la respuesta del servidor. */
  private actualizarLocal(cambio: (lista: Producto[]) => Producto[]) {
    this.listado.value.update((r) => {
      if (!r) return r;
      const products = cambio(r.products);
      return { ...r, products, total: products.length };
    });
  }

  private iniciar() {
    this.ocupado.set(true);
    this.aviso.set(null);
    this.errorEscritura.set(null);
  }
  private terminar(texto: string) {
    this.ocupado.set(false);
    this.aviso.set(texto);
  }
  private fallar(e: Error) {
    this.ocupado.set(false);
    this.errorEscritura.set(e.message);
  }
}
