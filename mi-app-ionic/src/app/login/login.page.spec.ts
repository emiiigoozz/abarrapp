import { crearPagina } from '../testing';
import { LoginPage } from './login.page';

describe('LoginPage', () => {
  it('muestra el formulario cuando no hay sesión', async () => {
    const { fixture, navegar } = await crearPagina(LoginPage);
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelectorAll('ion-input').length).toBe(2);
    expect(navegar).not.toHaveBeenCalled();
  });

  it('con una sesión guardada entra directo al menú de la tienda', async () => {
    const { navegar } = await crearPagina(LoginPage, { token: 'a'.repeat(64), tienda_id: '3' });
    expect(navegar).toHaveBeenCalledWith('/home', { replaceUrl: true });
  });
});
