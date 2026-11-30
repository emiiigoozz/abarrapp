import { crearPagina } from '../testing';
import { SensoresPage } from './sensores.page';

describe('SensoresPage', () => {
  it('muestra las tarjetas de los sensores', async () => {
    const { fixture } = await crearPagina(SensoresPage);
    expect(fixture.nativeElement.querySelectorAll('.sensor-card').length).toBe(4);
  });
});
