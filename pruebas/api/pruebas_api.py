# Pruebas de la API con sesiones reales: cada caso tiene el código HTTP esperado.
import json, urllib.request, urllib.error

B = 'http://localhost:8080/api-login'

def pedir(metodo, ruta, cuerpo=None, token=None):
    req = urllib.request.Request(B + ruta, method=metodo,
                                 data=json.dumps(cuerpo).encode() if cuerpo is not None else None,
                                 headers={'Content-Type': 'application/json'})
    if token:
        req.add_header('Authorization', 'Bearer ' + token)
    try:
        with urllib.request.urlopen(req) as r:
            return r.status, json.loads(r.read() or b'{}')
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read() or b'{}')

def login(email):
    c, d = pedir('POST', '/login.php', {'email': email, 'password': 'demo1234'})
    assert c == 200, d
    return d['token'], d['user']['id']

resultados = []
def caso(nombre, esperado, obtenido, extra=''):
    ok = obtenido == esperado
    resultados.append(ok)
    print(f"{'PASA' if ok else 'FALLA'} | {nombre} | esperado {esperado} | obtenido {obtenido} {extra}")

c, _ = pedir('POST', '/login.php', {'email': 'demo@abarrapp.com', 'password': 'mala'})
caso('Login con contraseña incorrecta', 401, c)

adm, adm_id = login('demo@abarrapp.com')
trab, trab_id = login('trabajador@abarrapp.com')
T = 3  # Abarrotes Demo

c, d = pedir('GET', '/tiendas.php', token=trab)
caso('Trabajador: sus tiendas', 200, c, f"({len(d.get('data', []))} tienda)")
c, d = pedir('GET', '/tiendas.php?usuario_id=3', token=trab)
ids = [t['id'] for t in d.get('data', [])]
caso('Trabajador pide tiendas de otro usuario (usuario_id=3): recibe solo las suyas', True, ids == ['3'], f'tiendas={ids}')
c, _ = pedir('GET', f'/productos.php?tienda_id={T}', token=trab)
caso('Trabajador: productos de su tienda', 200, c)
c, _ = pedir('GET', '/productos.php?tienda_id=1', token=trab)
caso('Trabajador: productos de una tienda ajena', 403, c)
c, _ = pedir('GET', '/dashboard.php?tienda_id=1', token=trab)
caso('Trabajador: ganancias de una tienda ajena', 403, c)
c, _ = pedir('POST', '/productos.php', {'tienda_id': T, 'nombre': 'X', 'costo': 1, 'precio_venta': 2, 'stock': 1}, token=trab)
caso('Trabajador: crear producto (solo admin)', 403, c)
c, _ = pedir('POST', '/venta.php', {'tienda_id': T, 'items': [{'producto_id': 999999, 'cantidad': 1}]}, token=trab)
caso('Trabajador: venta en su tienda (llega a la validación de stock)', 409, c)
c, d = pedir('GET', f'/productos.php?tienda_id={T}', token=trab)
pid = int(d['data'][0]['id'])
c, _ = pedir('POST', '/movimientos.php', {'tienda_id': T, 'producto_id': pid, 'tipo': 'entrada', 'cantidad': 1}, token=trab)
caso('Trabajador: registrar entrada de mercancía', 201, c)
c, _ = pedir('GET', f'/miembros.php?tienda_id={T}', token=trab)
caso('Trabajador: ver miembros (solo admin)', 403, c)
c, _ = pedir('GET', '/usuarios.php', token=trab)
caso('Trabajador: usuarios del sistema (solo admin)', 403, c)

c, _ = pedir('GET', f'/miembros.php?tienda_id={T}', token=adm)
caso('Admin: ver miembros de su tienda', 200, c)
c, _ = pedir('GET', '/usuarios.php', token=adm)
caso('Admin: usuarios del sistema', 200, c)
c, d = pedir('POST', '/productos.php', {'tienda_id': T, 'nombre': 'Prueba auditoría', 'codigo': None, 'categoria': None, 'costo': 1, 'precio_venta': 2, 'stock': 1}, token=adm)
caso('Admin: crear producto', 201, c)
nuevo = (d.get('data') or {}).get('id') or d.get('id')
if nuevo:
    c, _ = pedir('DELETE', f'/productos.php?id={nuevo}&tienda_id={T}', token=trab)
    caso('Trabajador: borrar producto (solo admin)', 403, c)
    c, _ = pedir('DELETE', f'/productos.php?id={nuevo}&tienda_id={T}', token=adm)
    caso('Admin: borrar el producto de prueba', 200, c)
c, _ = pedir('POST', '/tiendas.php', {'accion': 'ubicacion', 'tienda_id': T, 'latitud': 24.02772, 'longitud': -104.653175}, token=trab)
caso('Trabajador: cambiar ubicación de la tienda (solo admin)', 403, c)

c, _ = pedir('DELETE', f'/usuarios.php?id={adm_id}', token=adm)
caso('Admin: eliminar su propia cuenta', 409, c)
c, _ = pedir('PUT', f'/usuarios.php?id={adm_id}', {'nombre': 'Demo AbarrApp', 'usuario': 'demo', 'email': 'demo@abarrapp.com', 'rol': 'usuario', 'estado': 0}, token=adm)
caso('Admin: desactivar su propia cuenta', 409, c)

c, _ = pedir('POST', '/logout.php', token=trab)
caso('Cerrar sesión', 200, c)
c, _ = pedir('GET', '/tiendas.php', token=trab)
caso('Usar el token después de cerrar sesión', 401, c)

print(f'\n{sum(resultados)} de {len(resultados)} pruebas pasan')
