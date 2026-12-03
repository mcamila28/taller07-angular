// T09 · Detalle /mercado/:id con get tipado y subscribe (C6, C7)
import { Component, effect, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MercadoService } from '../mercado.service';
import { Producto, necesitaReponer } from '../producto';

@Component({
  selector: 'app-mercado-detalle',
  imports: [RouterLink],
  templateUrl: './mercado-detalle.html',
})
export class MercadoDetalle {
  private readonly servicio = inject(MercadoService);

  // :id llega a input() gracias a withComponentInputBinding (T08)
  readonly id = input.required<string>();

  // Estados escritos a mano: cargando, error y dato
  readonly cargando = signal(true);
  readonly error = signal<string | null>(null);
  readonly producto = signal<Producto | null>(null);
  readonly esReponer = necesitaReponer;

  constructor() {
    // Cada vez que cambia :id se pide el producto; la suscripción anterior se cancela
    effect((onCleanup) => {
      const id = this.id();
      this.cargando.set(true);
      this.error.set(null);
      this.producto.set(null);
      const sub = this.servicio.porId(id).subscribe({
        next: (p) => {
          this.producto.set(p);
          this.cargando.set(false);
        },
        error: (e: Error) => {
          this.error.set(e.message);
          this.cargando.set(false);
        },
      });
      onCleanup(() => sub.unsubscribe());
    });
  }
}
