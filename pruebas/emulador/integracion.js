// Prueba de integración en el emulador: recorre la app completa con la API real.
// Uso: node integracion.js [desde]   (número de paso para reanudar)
const { execSync } = require('child_process');
const L = require('./lib');
const C = require('./consola');
const path = require('path');
const fs = require('fs');

// Las capturas de esta prueba van a su propia carpeta.
const OUT = process.env.CAPTURAS || path.join(__dirname, 'capturas');
fs.mkdirSync(OUT, { recursive: true });
const ADB = `"${process.env.LOCALAPPDATA}\\Android\\Sdk\\platform-tools\\adb.exe"`;
const foto = n => { fs.writeFileSync(path.join(OUT, n + '.png'), execSync(`${ADB} exec-out screencap -p`, { maxBuffer: 64 << 20 })); console.log('   captura', n); };
const sql = q => execSync(`"C:\\xampp\\mysql\\bin\\mysql.exe" -uroot login_app -N -e "${q}"`, { encoding: 'utf8' }).trim();

const TIENDA = [24.0277202, -104.6531759];
const resultados = [];
const paso = (id, nombre, ok, detalle = '') => {
  resultados.push({ id, nombre, ok, detalle });
  console.log(`${ok ? 'PASA ' : 'FALLA'} ${id} ${nombre}${detalle ? ' — ' + detalle : ''}`);
};

const clicBoton = txt => L.js(`__clic('ion-button', ${JSON.stringify(txt)})`);
const atras = () => L.js(`__activa().querySelector('ion-back-button').click(); true`);
const texto = () => L.js(`__texto()`);
const toast = () => L.js(`(() => { const t = [...document.querySelectorAll('ion-toast')].pop(); return t ? t.message : ''; })()`);
const okMsg = () => L.js(`__activa().querySelector('.ok-msg')?.innerText || ''`);
async function escribir(i, valor) {
  await L.js(`(() => { const inp = __activa().querySelectorAll('ion-input')[${i}].querySelector('input'); inp.value = ${JSON.stringify(String(valor))}; inp.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
}
async function abrirApp() {
  L.adb('shell am force-stop com.abarrapp.app');
  L.adb('shell am start -n com.abarrapp.app/.MainActivity');
  await L.espera(8000);
  await L.conectar();
  await L.hasta(`!!__activa()`, 30000);   // la primera apertura tras encender el emulador es lenta
}
async function login(email) {
  await L.hasta(`!!__activa().querySelector('.login-btn')`, 20000);
  await escribir(0, email);
  await escribir(1, 'demo1234');
  await L.js(`__activa().querySelector('.login-btn').click(); true`);
  await L.hasta(`__texto().includes('Abarrotes Demo')`, 20000);
  await L.espera(800);
  if (await L.js(`!!__activa().querySelector('.tienda-card')`)) {
    await L.js(`[...__activa().querySelectorAll('.tienda-card')].find(c => c.innerText.includes('Abarrotes Demo')).click(); true`);
  }
  await L.hasta(`__texto().includes('Estás como')`, 15000);
  await L.espera(800);
}
async function logout() {
  await L.js(`__activa().querySelector('ion-icon[name="log-out-outline"]').closest('ion-button').click(); true`);
  await L.hasta(`!!__activa().querySelector('.login-btn')`, 15000);
  await L.espera(1500);
}
async function irA(boton, listo) {
  await L.hasta(`__texto().includes('Estás como')`, 15000);
  await L.js(`[...__activa().querySelectorAll('ion-button')].find(b => b.textContent.trim() === ${JSON.stringify(boton)}).click(); true`);
  await L.hasta(listo, 20000);
  await L.espera(2000);
}
const agregarProducto = () => L.js(`[...__activa().querySelectorAll('.producto-row')].find(r => !r.innerText.includes('Sin stock')).click(); true`);

const pasos = [
  // ---------- Sesión ----------
  async function sesionAntigua() {
    // La sesión guardada en el teléfono tiene un token que el servidor no reconoce (como las de la
    // versión anterior, que nunca se registraron). Se prepara entrando y borrando ese token en la base.
    await abrirApp();
    if (await L.js(`!!__activa().querySelector('.login-btn')`)) {
      await login('trabajador@abarrapp.com');
    }
    sql('DELETE FROM sesiones');
    L.adb('shell am force-stop com.abarrapp.app');
    L.adb('shell am start -n com.abarrapp.app/.MainActivity');
    await L.espera(2000);
    await L.conectar();   // se conecta en cuanto arranca, para ver el aviso (dura 2.5 s)
    let t = '';
    const fin = Date.now() + 30000;
    while (Date.now() < fin && !/sesión expiró/i.test(t)) {
      try { t = await toast(); } catch { }
      await L.espera(250);
    }
    await L.hasta(`!!__activa().querySelector('.login-btn')`, 15000);
    foto('i01_sesion_antigua');
    paso('I01', 'Una sesión de la versión anterior (token no registrado) regresa al login', /sesión expiró/i.test(t), `aviso: "${t}"`);
  },
  async function loginTrabajador() {
    await login('trabajador@abarrapp.com');
    const t = await texto();
    foto('i02_home_trabajador');
    paso('I02', 'Login del trabajador y entrada a su tienda', t.includes('Estás como trabajador') && !t.includes('Usuarios del sistema'));
    const n = Number(sql("SELECT COUNT(*) FROM sesiones WHERE usuario_id = 8"));
    paso('I03', 'El login crea una sesión en el servidor', n >= 1, `${n} sesión(es) del trabajador`);
  },
  // ---------- Punto de venta ----------
  async function venta() {
    L.gps(...TIENDA);
    await irA('Punto de venta (movimientos)', `!!__activa().querySelector('.regla-banner')`);
    await L.hasta(`__activa().querySelector('.regla-banner').innerText.includes('R1')`, 20000);
    await agregarProducto(); await L.espera(500);
    await clicBoton('Terminar venta');
    await L.hasta(`!!__activa().querySelector('.ok-msg')`, 15000);
    await L.js(`__activa().querySelector('.ok-msg').scrollIntoView({block:'center'}); true`); await L.espera(500);
    const m = await okMsg();
    foto('i04_venta');
    paso('I04', 'Venta en la tienda con Internet (regla R1)', m.startsWith('Venta registrada'), m);
  },
  async function ventaSinConexion() {
    L.adb('shell cmd connectivity airplane-mode enable');
    await L.hasta(`__activa().querySelector('.regla-banner').innerText.includes('R2')`, 20000);
    await agregarProducto(); await L.espera(500);
    await clicBoton('Terminar venta');
    await L.hasta(`!!__activa().querySelector('.ok-msg')`, 15000);
    const m = await okMsg();
    foto('i05_venta_sin_conexion');
    paso('I05', 'Venta sin conexión: se guarda en la cola (regla R2)', m.includes('guardó en el teléfono'), m);
    L.adb('shell cmd connectivity airplane-mode disable');
    await L.hasta(`(document.querySelector('app-root').innerText || '').includes('todo sincronizado')`, 60000);
    await L.espera(1500);
    foto('i06_sincronizada');
    paso('I06', 'Al volver la red, la venta guardada se envía con el token', true, 'barra: "En línea · todo sincronizado"');
    await atras(); await L.espera(1500);
  },
  async function reglas() {
    await irA('Reglas de contexto', `!!__activa().querySelector('.regla')`);
    const activas = await L.js(`[...__activa().querySelectorAll('.regla.activa .regla-id')].map(e => e.textContent).join(',')`);
    foto('i07_reglas');
    paso('I07', 'Pantalla de reglas de contexto', activas.length > 0, `activas: ${activas}`);
    await atras(); await L.espera(1500);
  },
  async function cerrarSesion() {
    await logout();
    await L.espera(2000);
    const n = Number(sql("SELECT COUNT(*) FROM sesiones WHERE usuario_id = 8"));
    paso('I08', 'Cerrar sesión borra la sesión del servidor (logout.php)', n === 0, `${n} sesión(es) del trabajador`);
    const form = await L.js(`JSON.stringify({ email: __activa().querySelectorAll('ion-input input')[0]?.value, clave: __activa().querySelectorAll('ion-input input')[1]?.value, cargando: !!__activa().querySelector('.login-btn ion-spinner') })`);
    const f = JSON.parse(form);
    foto('i08_login_limpio');
    paso('I08b', 'Al cerrar sesión el login queda vacío (sin la contraseña anterior)', !f.email && !f.clave && !f.cargando, form);
  },
  // ---------- Administración ----------
  async function loginAdmin() {
    await login('demo@abarrapp.com');
    const t = await texto();
    paso('I09', 'Login del admin: ve los botones de administración', t.includes('Productos') && t.includes('Usuarios del sistema'));
    foto('i09_home_admin');
  },
  async function productosCrud() {
    await irA('Productos', `!!__activa().querySelector('.productos-grid')`);
    const nombre = 'Producto auditoría';
    await escribir(0, nombre); await escribir(3, 10); await escribir(4, 15); await escribir(5, 4);
    await clicBoton('Registrar');
    await L.hasta(`__texto().includes(${JSON.stringify(nombre)})`, 15000);
    await L.espera(800);
    await L.js(`[...__activa().querySelectorAll('.item-card')].find(c => c.innerText.includes(${JSON.stringify(nombre)})).scrollIntoView({block:'center'}); true`);
    await L.espera(500);
    foto('i10_producto_creado');
    paso('I10', 'Crear producto (admin)', true);
    // Editar el precio.
    await L.js(`[...__activa().querySelectorAll('.item-card')].find(c => c.innerText.includes(${JSON.stringify(nombre)})).querySelector('ion-icon[name="create-outline"]').closest('ion-button').click(); true`);
    await L.espera(800);
    await escribir(4, 18);
    await L.js(`__activa().querySelector('.save-btn').click(); true`);
    await L.espera(3000);
    const precio = sql("SELECT precio_venta FROM productos WHERE nombre LIKE 'Producto audit%' AND tienda_id = 3");
    paso('I11', 'Editar producto (precio 15 → 18)', precio.startsWith('18'), `precio en la base: ${precio}`);
    // Eliminar.
    await L.js(`[...__activa().querySelectorAll('.item-card')].find(c => c.innerText.includes(${JSON.stringify(nombre)})).querySelector('ion-icon[name="trash-outline"]').closest('ion-button').click(); true`);
    await L.hasta(`!!document.querySelector('ion-alert')`, 10000);
    await L.espera(500);
    await L.js(`[...document.querySelectorAll('ion-alert button')].find(b => b.textContent.trim() === 'Eliminar').click(); true`);
    await L.espera(3000);
    const quedan = Number(sql("SELECT COUNT(*) FROM productos WHERE nombre LIKE 'Producto audit%'"));
    paso('I12', 'Eliminar producto', quedan === 0);
    await atras(); await L.espera(1500);
  },
  async function dashboard() {
    await irA('Dashboard de ganancias', `/ingresos/i.test(__texto())`);
    foto('i13_dashboard');
    const t = await texto();
    paso('I13', 'Dashboard de ganancias con datos del servidor', /\$\d/.test(t) && !/No se pudo/.test(t));
    await atras(); await L.espera(1500);
  },
  async function miembros() {
    await irA('Miembros de la tienda', `/miembros \\(\\d+\\)/i.test(__texto())`);
    const t = await L.js(`(__texto().match(/miembros \\((\\d+)\\)/i) || [])[1]`);
    foto('i14_miembros');
    paso('I14', 'Miembros de la tienda (admin)', Number(t) >= 2, `${t} miembros`);
    await atras(); await L.espera(1500);
  },
  async function usuarios() {
    await irA('Usuarios del sistema', `__activa().querySelectorAll('.item-card, .user-card').length > 0 || /Usuarios/.test(__texto())`);
    await L.espera(1500);
    const t = await texto();
    foto('i15_usuarios');
    paso('I15', 'Usuarios del sistema (admin)', !/No se pudo|Inicia sesión/.test(t));
    await atras(); await L.espera(1500);
  },
  async function sensores() {
    await irA('Sensores del teléfono', `__texto().includes('Hz')`);
    foto('i16_sensores');
    paso('I16', 'Sensores (acelerómetro, orientación, batería)', true);
    await atras(); await L.espera(1500);
  },
  async function geolocalizacion() {
    L.gps(...TIENDA);
    await L.js(`__clic('ion-button', 'Obtener mi ubicación') || __clic('ion-button', 'Actualizar mi ubicación')`);
    await L.hasta(`!!__activa().querySelector('.distancia')`, 30000);
    await L.js(`__activa().querySelector('.ubicacion-card').scrollIntoView({block:'center'}); true`); await L.espera(800);
    const d = await L.js(`__activa().querySelector('.distancia').innerText.replace(/\\n+/g, ' ')`);
    foto('i17_ubicacion');
    paso('I17', 'Geolocalización: distancia a la tienda', d.includes('Estás en la tienda'), d);
  },
  // ---------- Sesión revocada en el servidor ----------
  async function sesionRevocada() {
    sql('DELETE FROM sesiones WHERE usuario_id = 7');
    await irA('Dashboard de ganancias', `!!__activa().querySelector('.login-btn') || /ingresos/i.test(__texto())`);
    await L.hasta(`!!__activa().querySelector('.login-btn')`, 15000);
    await L.espera(500);
    const t = await toast();
    foto('i18_sesion_revocada');
    paso('I18', 'Sesión cerrada desde el servidor: la app regresa al login', /sesión expiró/i.test(t), `aviso: "${t}"`);
    await login('demo@abarrapp.com');
  },
];

(async () => {
  const desde = Number(process.argv[2] || 1);
  if (desde > 1) {   // reanudar: abrir la app en el menú de la tienda
    await abrirApp();
    await L.hasta(`__texto().includes('Estás como')`, 30000);
  }
  for (let i = desde - 1; i < pasos.length; i++) {
    try {
      await pasos[i]();
    } catch (e) {
      paso(`#${i + 1}`, pasos[i].name, false, e.message);
      foto(`error_${i + 1}`);
    }
  }
  L.cerrar();
  fs.writeFileSync(path.join(__dirname, 'integracion.json'), JSON.stringify(resultados, null, 2));
  console.log(`\n${resultados.filter(r => r.ok).length} de ${resultados.length} pasos correctos`);
})();
