import { CUSTOM_ELEMENTS_SCHEMA, Type } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { provideRouter, Router, RouterModule } from '@angular/router';
import { IonicModule } from '@ionic/angular/lazy';
import { vi } from 'vitest';
import { StorageService } from './shared/storage.service';
import { ApiService } from './shared/api.service';

/**
 * Prepara una página para probarla: Ionic, formularios, router (cualquier ruta es válida) y,
 * opcionalmente, una sesión guardada. Los componentes propios (escáner, etc.) se ignoran.
 */
export async function crearPagina<T>(
  pagina: Type<T>,
  sesion: Record<string, string> = {},
): Promise<{ fixture: ComponentFixture<T>; navegar: ReturnType<typeof vi.spyOn> }> {
  await TestBed.configureTestingModule({
    declarations: [pagina],
    imports: [CommonModule, IonicModule.forRoot(), FormsModule, RouterModule],
    providers: [provideRouter([{ path: '**', children: [] }])],
    schemas: [CUSTOM_ELEMENTS_SCHEMA],
  }).compileComponents();

  // Sin red real en las pruebas: toda petición falla como "sin conexión" y las páginas usan su caché.
  (TestBed.inject(ApiService) as any).http.defaults.adapter = () => Promise.reject(new Error('Sin red en las pruebas'));

  const storage = TestBed.inject(StorageService);
  Object.entries(sesion).forEach(([k, v]) => storage.set(k, v));
  const navegar = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);

  const fixture = TestBed.createComponent(pagina);
  fixture.detectChanges();
  return { fixture, navegar };
}

/** Sesión de un usuario dentro de la tienda demo. */
export const SESION_TRABAJADOR = {
  token: 'a'.repeat(64), user: JSON.stringify({ id: 8, nombre: 'Trabajador Demo' }),
  tienda_id: '3', tienda_nombre: 'Abarrotes Demo', tienda_rol: 'trabajador',
};
export const SESION_ADMIN = { ...SESION_TRABAJADOR, user: JSON.stringify({ id: 7, nombre: 'Demo' }), tienda_rol: 'admin' };
