// T10 · Inventario protegido con httpResource
import { Component, computed, inject } from '@angular/core';
import { InventarioService } from '../inventario.service';
import { ProductoInventario, mensajeHttp, necesitaReponer } from '../modelos';

@Component({
  selector: 'app-t10-inventario',
  templateUrl: './inventario.html',
  styles: `
    .resumen { display: flex; gap: 1.25rem; font-weight: 600; flex-wrap: wrap; align-items: center; }
    .reponer { color: #b45309; }
    .etiqueta { margin-left: .4rem; background: #fef3c7; color: #92400e; border-radius: 999px;
      padding: .05rem .5rem; font-size: .75rem; }
    tr.bajo td { background: #fffbeb; }
    .boton { padding: .35rem .75rem; font-size: .85rem; }
  `,
})
export class Inventario {
  // Solo el servicio: el componente no inyecta HttpClient
  readonly inventario = inject(InventarioService).groceries();

  readonly productos = computed<ProductoInventario[]>(() =>
    this.inventario.hasValue() ? this.inventario.value().products : [],
  );
  readonly total = computed(() => this.productos().length);
  readonly reponer = computed(() => this.productos().filter(necesitaReponer));
  readonly listaReponer = computed(() =>
    this.reponer().map((p) => `${p.title} (${p.stock})`).join(', '),
  );
  readonly error = computed(() => {
    const e = this.inventario.error();
    return e ? mensajeHttp(e) : null;
  });

  readonly esReponer = necesitaReponer;
}
