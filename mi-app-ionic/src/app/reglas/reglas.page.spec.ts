import { crearPagina, SESION_TRABAJADOR } from '../testing';
import { ReglasPage } from './reglas.page';

describe('ReglasPage', () => {
  it('muestra las 4 reglas y, sin ubicación verificada, la R3 activa', async () => {
    const { fixture } = await crearPagina(ReglasPage, SESION_TRABAJADOR);
    fixture.componentInstance.ionViewWillEnter();
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelectorAll('.regla').length).toBe(4);
    const activas = [...el.querySelectorAll('.regla.activa .regla-id')].map(e => e.textContent);
    expect(activas).toContain('R3');
  });
});
