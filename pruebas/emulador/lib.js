// Manejo de la app en el emulador: depuración remota del WebView (dentro de la app)
// y uiautomator (diálogos del sistema). Usa el WebSocket que trae Node 22+.
const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const ADB = `"${process.env.LOCALAPPDATA}\\Android\\Sdk\\platform-tools\\adb.exe"`;
const OUT = process.env.CAPTURAS || path.join(__dirname, 'capturas');
fs.mkdirSync(OUT, { recursive: true });

const adb = cmd => execSync(`${ADB} ${cmd}`, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).trim();
const espera = ms => new Promise(r => setTimeout(r, ms));
const foto = nombre => {
  fs.writeFileSync(path.join(OUT, nombre + '.png'), execSync(`${ADB} exec-out screencap -p`, { maxBuffer: 64 * 1024 * 1024 }));
  console.log('captura', nombre);
};

function nodos() {
  adb('shell uiautomator dump /sdcard/u.xml');
  const xml = adb('shell cat /sdcard/u.xml');
  return [...xml.matchAll(/<node [^>]*>/g)].map(m => {
    const a = k => (m[0].match(new RegExp(` ${k}="([^"]*)"`)) || [])[1] || '';
    const [x1, y1, x2, y2] = a('bounds').match(/\d+/g).map(Number);
    return { texto: a('text'), desc: a('content-desc'), id: a('resource-id'), pkg: a('package'), x: (x1 + x2) >> 1, y: (y1 + y2) >> 1 };
  });
}
const buscar = (re, lista = nodos()) => lista.find(n => re.test(n.texto) || re.test(n.desc) || re.test(n.id));
const tocar = n => { if (!n) throw new Error('nodo no encontrado'); adb(`shell input tap ${n.x} ${n.y}`); };

const AYUDAS = `
  window.__activa = () => [...document.querySelectorAll('ion-router-outlet > .ion-page:not(.ion-page-hidden)')].pop();
  window.__clic = (sel, txt) => {
    const zonas = [...document.querySelectorAll('ion-alert ' + sel), ...__activa().querySelectorAll(sel)];
    const el = zonas.find(e => e.textContent.trim().includes(txt));
    if (!el) return false; el.scrollIntoView({ block: 'center' }); el.click(); return true;
  };
  window.__texto = () => __activa().innerText;
  true;
`;
let ws, id = 0, pend = {};
async function conectar() {
  let pid = '';
  for (let i = 0; i < 30 && !pid; i++) { try { pid = adb('shell pidof com.abarrapp.app'); } catch { await espera(1000); } }
  adb(`forward tcp:9333 localabstract:webview_devtools_remote_${pid}`);
  let pagina;
  for (let i = 0; i < 30 && !pagina; i++) {
    try { pagina = (await (await fetch('http://127.0.0.1:9333/json/list')).json()).find(t => t.type === 'page'); } catch { await espera(1000); }
  }
  ws = new WebSocket(pagina.webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener('open', r));
  pend = {};
  ws.addEventListener('message', e => { const d = JSON.parse(e.data); if (d.id && pend[d.id]) { pend[d.id](d); delete pend[d.id]; } });
}
const cdp = (method, params = {}) => new Promise(r => { pend[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
async function js(expr) {
  await cdp('Runtime.evaluate', { expression: AYUDAS });
  const r = await cdp('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || 'error JS en ' + expr);
  return r.result?.result?.value;
}
// Sin esperar respuesta: el diálogo de permisos pausa el WebView y la evaluación no regresa.
function jsSinEsperar(expr) {
  ws.send(JSON.stringify({ id: ++id, method: 'Runtime.evaluate', params: { expression: AYUDAS + expr } }));
}
async function hasta(cond, ms = 30000) {
  const fin = Date.now() + ms;
  while (Date.now() < fin) { try { if (await js(cond)) return; } catch { } await espera(400); }
  throw new Error('No se cumplió: ' + cond);
}
const cerrar = () => ws && ws.close();
// Ubicación simulada del emulador (el comando recibe longitud y luego latitud).
const gps = (lat, lng) => adb(`emu geo fix ${lng} ${lat}`);

module.exports = { adb, espera, foto, nodos, buscar, tocar, conectar, js, jsSinEsperar, hasta, cerrar, gps };
