import { crearPagina } from '../testing';
import { LoginPage } from './login.page';

describe('LoginPage', () => {
  it('muestra el formulario cuando no hay sesión', async () => {
    const { fixture, navegar } = await crearPagina(LoginPage);
    fixture.componentInstance.ionViewWillEnter();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelectorAll('ion-input').length).toBe(2);
    expect(navegar).not.toHaveBeenCalled();
  });

  it('con una sesión guardada entra directo al menú de la tienda', async () => {
    const { fixture, navegar } = await crearPagina(LoginPage, { token: 'a'.repeat(64), tienda_id: '3' });
    fixture.componentInstance.ionViewWillEnter();
    expect(navegar).toHaveBeenCalledWith('/home', { replaceUrl: true });
  });

  // Error encontrado al grabar el video final: Ionic reutiliza el login al cerrar sesión y el
  // formulario conservaba el email y la contraseña del usuario anterior.
  it('al volver después de cerrar sesión, el formulario está vacío', async () => {
    const { fixture } = await crearPagina(LoginPage);
    const pagina = fixture.componentInstance;
    pagina.email = 'trabajador@abarrapp.com';
    pagina.password = 'demo1234';
    pagina.loading = true;
    pagina.ionViewWillEnter();
    expect(pagina.email).toBe('');
    expect(pagina.password).toBe('');
    expect(pagina.loading).toBe(false);
  });
});
