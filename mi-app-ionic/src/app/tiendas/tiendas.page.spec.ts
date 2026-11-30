import { crearPagina, SESION_ADMIN } from '../testing';
import { TiendasPage } from './tiendas.page';

describe('TiendasPage', () => {
  it('se crea con una sesión de administrador', async () => {
    const { fixture } = await crearPagina(TiendasPage, SESION_ADMIN);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('sin sesión manda al login', async () => {
    const { navegar } = await crearPagina(TiendasPage);
    expect(navegar).toHaveBeenCalledWith('/login');
  });
});
