import { crearPagina, SESION_ADMIN } from '../testing';
import { DashboardPage } from './dashboard.page';

describe('DashboardPage', () => {
  it('se crea con una sesión de administrador', async () => {
    const { fixture } = await crearPagina(DashboardPage, SESION_ADMIN);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('sin sesión manda al login', async () => {
    const { navegar } = await crearPagina(DashboardPage);
    expect(navegar).toHaveBeenCalledWith('/login');
  });
});
