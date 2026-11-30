import { crearPagina } from '../testing';
import { RegisterPage } from './register.page';

describe('RegisterPage', () => {
  it('muestra el formulario de registro', async () => {
    const { fixture } = await crearPagina(RegisterPage);
    expect(fixture.nativeElement.querySelectorAll('ion-input').length).toBeGreaterThanOrEqual(3);
  });
});
