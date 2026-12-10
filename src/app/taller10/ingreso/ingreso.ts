// T10 · Ingreso con Reactive Forms
import { Component, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { SesionService } from '../sesion.service';

@Component({
  selector: 'app-t10-ingreso',
  imports: [ReactiveFormsModule],
  templateUrl: './ingreso.html',
  styles: `
    form { display: flex; flex-direction: column; gap: .8rem; max-width: 22rem; }
    label { display: flex; flex-direction: column; gap: .25rem; font-size: .85rem; color: #52606d; }
    input { padding: .45rem .55rem; border: 1px solid #cbd2d9; border-radius: 6px; font-size: .95rem; }
    .error { color: #b91c1c; font-size: .8rem; }
  `,
})
export class Ingreso {
  private readonly sesion = inject(SesionService);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);

  /** ?volver= que deja el guard (llega por withComponentInputBinding). */
  readonly volver = input<string>();

  readonly form = this.fb.group({
    usuario: ['', [Validators.required]],
    clave: ['', [Validators.required, Validators.minLength(6)]],
    minutos: [30, [Validators.required, Validators.min(1)]],
  });

  readonly enviando = signal(false);
  readonly error = signal<string | null>(null);
  /** Mensaje del cierre forzado por un 401 (C9). */
  readonly aviso = this.sesion.aviso;

  ingresar() {
    if (this.form.invalid || this.enviando()) return;
    const { usuario, clave, minutos } = this.form.getRawValue();
    this.enviando.set(true);
    this.error.set(null);
    this.sesion.iniciar(usuario.trim(), clave, Number(minutos)).subscribe({
      next: () => {
        this.enviando.set(false);
        this.router.navigateByUrl(this.destino());
      },
      error: (e: Error) => {
        this.enviando.set(false);
        this.error.set(e.message); // C3: «Invalid credentials (status 400)»
      },
    });
  }

  /** Solo se vuelve a rutas internas de la app. */
  private destino(): string {
    const v = this.volver();
    return v && v.startsWith('/') && !v.startsWith('//') ? v : '/taller10/inventario';
  }
}
