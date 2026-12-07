// Consola del emulador por telnet (puerto 5554): permite mandar valores de sensores muy rápido.
const net = require('net');
const fs = require('fs');
const path = require('path');
const os = require('os');

const token = fs.readFileSync(path.join(os.homedir(), '.emulator_console_auth_token'), 'utf8').trim();
const espera = ms => new Promise(r => setTimeout(r, ms));

async function abrir() {
  const sock = net.connect(5554, '127.0.0.1');
  await new Promise(r => sock.once('connect', r));
  sock.on('data', () => { });
  const enviar = async (cmd, ms = 0) => { sock.write(cmd + '\n'); if (ms) await espera(ms); };
  await enviar('auth ' + token, 300);
  return { enviar, cerrar: () => sock.end() };
}

/** Simula agitar: picos alternos de ±fuerza en X con reposo entre ellos. */
async function agitar(c, picos = 4, ms = 90) {
  for (let i = 0; i < picos; i++) {
    const v = i % 2 ? -25 : 25;
    await c.enviar(`sensor set acceleration ${v}:9.8:3`, ms);
    await c.enviar('sensor set acceleration 0:9.8:0.8', ms);
  }
}

module.exports = { abrir, agitar, espera };
