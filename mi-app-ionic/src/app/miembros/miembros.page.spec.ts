import { crearPagina, SESION_ADMIN } from '../testing';
import { MiembrosPage } from './miembros.page';

describe('MiembrosPage', () => {
  it('se crea con una sesión de administrador', async () => {
    const { fixture } = await crearPagina(MiembrosPage, SESION_ADMIN);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('sin sesión no se queda en la pantalla', async () => {
    const { navegar } = await crearPagina(MiembrosPage);
    expect(navegar).toHaveBeenCalled();
  });
});
