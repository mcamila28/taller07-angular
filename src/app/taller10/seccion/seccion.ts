// T10 · Cabecera de la sección: nombre del usuario y «Salir»
import { Component, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { SesionService } from '../sesion.service';

@Component({
  selector: 'app-t10-seccion',
  imports: [RouterOutlet],
  template: `
    <header class="cabecera tarjeta">
      <strong>Taller 10 · Inventario groceries</strong>
      @if (sesion.estaAutenticado()) {
        <span class="usuario">
          {{ sesion.nombre() }}
          <button class="boton secundario" type="button" (click)="salir()">Salir</button>
        </span>
      } @else {
        <span class="mensaje">Sin sesión</span>
      }
    </header>
    <router-outlet />
  `,
  styles: `
    .cabecera { display: flex; justify-content: space-between; align-items: center; gap: 1rem;
      margin-bottom: 1rem; flex-wrap: wrap; }
    .usuario { display: flex; align-items: center; gap: .75rem; font-weight: 600; }
    .secundario { background: #e4e7eb; color: #1f2933; padding: .35rem .75rem; font-size: .85rem; }
  `,
})
export class Seccion {
  protected readonly sesion = inject(SesionService);
  private readonly router = inject(Router);

  salir() {
    this.sesion.cerrar();
    this.router.navigate(['/taller10/ingreso']);
  }
}
