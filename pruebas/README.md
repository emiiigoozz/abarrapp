# Pruebas automáticas

Requisitos: XAMPP encendido, con la base de datos de `api-login/database.sql` y los usuarios demo.

## API (`api/`)

Necesita Python 3; no usa librerías externas.

```bash
python pruebas/api/ataque.py        # peticiones sin sesión: todas deben dar 401
python pruebas/api/pruebas_api.py   # 21 casos de permisos con sesiones reales (admin y trabajador)
```

`pruebas_api.py` crea y borra un producto de prueba, y registra una entrada de 1 unidad en la tienda demo.

## Emulador (`emulador/`)

Recorre la app completa en el emulador de Android (18 pasos) y guarda capturas en `emulador/capturas/`.

Requisitos:
- **Emulador:** encendido, con el APK instalado y con el permiso de ubicación ya concedido a la app.
- **Herramientas:** Node 22 o superior, y `adb` en `%LOCALAPPDATA%\Android\Sdk\platform-tools`.

```bash
node pruebas/emulador/integracion.js
```

Cómo funciona:
- **Control de la app:** usa la depuración remota del WebView para leer la pantalla y tocar botones.
- **Diálogos de Android:** los maneja con `adb`.
- **Contexto simulado:** la consola del emulador cambia el GPS, la red y la batería.
- **Verificación:** algunos pasos revisan el resultado directamente en MySQL.

## App (pruebas unitarias)

```bash
cd mi-app-ionic
npx ng test --watch=false
```
