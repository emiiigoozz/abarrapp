import { crearPagina, SESION_ADMIN } from '../testing';
import { UsuariosPage } from './usuarios.page';

describe('UsuariosPage', () => {
  it('se crea con una sesión de administrador', async () => {
    const { fixture } = await crearPagina(UsuariosPage, SESION_ADMIN);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('sin sesión manda al login', async () => {
    const { navegar } = await crearPagina(UsuariosPage);
    expect(navegar).toHaveBeenCalledWith('/login');
  });
});
