import { crearPagina, SESION_ADMIN } from '../testing';
import { ProductosPage } from './productos.page';

describe('ProductosPage', () => {
  it('se crea con una sesión de administrador', async () => {
    const { fixture } = await crearPagina(ProductosPage, SESION_ADMIN);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('sin sesión manda al login', async () => {
    const { navegar } = await crearPagina(ProductosPage);
    expect(navegar).toHaveBeenCalledWith('/login');
  });
});
