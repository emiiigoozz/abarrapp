import { crearPagina, SESION_ADMIN } from '../testing';
import { MovimientosPage } from './movimientos.page';

describe('MovimientosPage', () => {
  it('se crea con una sesión de administrador', async () => {
    const { fixture } = await crearPagina(MovimientosPage, SESION_ADMIN);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('sin sesión manda al login', async () => {
    const { navegar } = await crearPagina(MovimientosPage);
    expect(navegar).toHaveBeenCalledWith('/login');
  });
});
