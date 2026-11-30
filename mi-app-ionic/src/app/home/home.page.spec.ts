import { crearPagina, SESION_ADMIN, SESION_TRABAJADOR } from '../testing';
import { TestBed } from '@angular/core/testing';
import { StorageService } from '../shared/storage.service';
import { HomePage } from './home.page';

const botones = (el: HTMLElement) => [...el.querySelectorAll('ion-button')].map(b => b.textContent!.trim());

describe('HomePage', () => {
  it('el trabajador no ve los botones de administración', async () => {
    const { fixture } = await crearPagina(HomePage, SESION_TRABAJADOR);
    fixture.componentInstance.ionViewWillEnter();
    fixture.detectChanges();
    expect(botones(fixture.nativeElement)).toContain('Punto de venta (movimientos)');
    expect(botones(fixture.nativeElement)).not.toContain('Productos');
  });

  // Error 19 de la auditoría: Ionic reutiliza esta pantalla y el rol se quedaba con el valor anterior.
  it('al volver con otro rol, el menú se actualiza', async () => {
    const { fixture } = await crearPagina(HomePage, SESION_TRABAJADOR);
    fixture.componentInstance.ionViewWillEnter();
    fixture.detectChanges();
    const storage = TestBed.inject(StorageService);
    Object.entries(SESION_ADMIN).forEach(([k, v]) => storage.set(k, v));
    fixture.componentInstance.ionViewWillEnter();
    fixture.detectChanges();
    expect(botones(fixture.nativeElement)).toContain('Productos');
  });
});
