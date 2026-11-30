import { TestBed } from '@angular/core/testing';
import { ApiService } from './api.service';
import { StorageService } from './storage.service';

/** Reemplaza la red de axios: guarda la petición y responde con el código indicado. */
function simularRed(api: ApiService, status: number) {
  const enviadas: any[] = [];
  (api as any).http.defaults.adapter = async (config: any) => {
    enviadas.push(config);
    const respuesta = { data: { success: status < 400, data: [] }, status, statusText: '', headers: {}, config };
    if (status >= 400) {
      throw Object.assign(new Error('HTTP ' + status), { response: respuesta, config, isAxiosError: true });
    }
    return respuesta;
  };
  return enviadas;
}

describe('ApiService', () => {
  let api: ApiService;
  let storage: StorageService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    api = TestBed.inject(ApiService);
    storage = TestBed.inject(StorageService);
  });

  it('manda el token de la sesión en cada petición', async () => {
    storage.set('token', 'b'.repeat(64));
    const enviadas = simularRed(api, 200);
    await api.listarTiendas(8);
    expect(enviadas[0].headers.get('Authorization')).toBe('Bearer ' + 'b'.repeat(64));
  });

  it('sin sesión no manda el encabezado', async () => {
    storage.remove('token');
    const enviadas = simularRed(api, 200);
    await api.login('a@b.com', 'x');
    expect(enviadas[0].headers.get('Authorization')).toBeFalsy();
  });

  it('un 401 avisa que la sesión expiró', async () => {
    storage.set('token', 'b'.repeat(64));
    simularRed(api, 401);
    let avisos = 0;
    api.sesionExpirada$.subscribe(() => avisos++);
    await expect(api.listarTiendas(8)).rejects.toBeTruthy();
    expect(avisos).toBe(1);
  });

  it('un 401 en el login (contraseña incorrecta) no cuenta como sesión expirada', async () => {
    simularRed(api, 401);
    let avisos = 0;
    api.sesionExpirada$.subscribe(() => avisos++);
    await expect(api.login('a@b.com', 'mala')).rejects.toBeTruthy();
    expect(avisos).toBe(0);
  });
});
