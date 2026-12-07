# AbarrApp v3.0 — Inventario y punto de venta para tiendas de abarrotes

AbarrApp es una aplicación móvil hecha con **Ionic + Angular + Capacitor** que permite a los dueños de tiendas de abarrotes controlar su inventario, vender con un carrito tipo punto de venta y ver cuánto están ganando en realidad.

**Problema que resuelve:** muchos comerciantes pequeños venden sin saber cuánto ganan, si algún producto se vende con pérdida o cuándo se les va a acabar algo. AbarrApp junta esa información en un dashboard simple y además funciona cuando se va el internet.

| | |
|---|---|
| Versión | **3.0.0** (entrega final, etiqueta `v3.0.0`) |
| Plataforma probada | Android 17 (emulador Pixel 9) y navegador |
| Video demostrativo | _(pega aquí el enlace al video)_ |
| Bitácora de IA | [BITACORA_IA.md](BITACORA_IA.md) |
| Documentación de la API | [docs/API.md](docs/API.md) |
| Diagrama de arquitectura | [docs/arquitectura.png](docs/arquitectura.png) |
| Evidencias de pruebas | [docs/PRUEBAS.md](docs/PRUEBAS.md) |
| Auditoría técnica | [docs/AUDITORIA.md](docs/AUDITORIA.md) |

---

## Funcionalidades

- **Cuentas de usuario:** registro e inicio de sesión. La sesión se queda guardada en el teléfono.
- **Varias tiendas por usuario:** cada usuario puede crear tiendas o unirse a una con un código de invitación. **Cada tienda tiene su propio inventario.**
- **Roles por tienda:**
  - `admin`: acceso a todo.
  - `trabajador`: punto de venta y dashboard.
  - `lector`: solo dashboard.
- **CRUD de productos:** nombre, código de barras, categoría, costo, precio de venta y stock. Muestra el margen de ganancia de cada producto.
- **Punto de venta:** carrito con varios productos, búsqueda, control de stock y venta en una sola transacción. El carrito se conserva si se cierra la app.
- **Recepción de mercancía:** entradas de stock y alta rápida de productos nuevos.
- **Escáner de códigos de barras:** con la cámara (ZXing) o con un lector USB/Bluetooth tipo teclado.
- **Geolocalización:** en el menú de la tienda, la app obtiene la ubicación GPS del teléfono (Capacitor Geolocation) y muestra latitud, longitud y precisión. El admin puede guardar esa ubicación como la de la tienda; desde entonces cualquier miembro ve **a qué distancia está de la tienda** y si está dentro de ella (radio de 100 m), y puede abrirla en Google Maps. Maneja permiso rechazado (con explicación antes de volver a pedirlo), GPS apagado y tiempo agotado.
- **Reglas de contexto** (pantalla `/reglas`, detalle en [docs/REGLAS.md](docs/REGLAS.md)): la app cambia su comportamiento según dónde está el usuario, si hay Internet, la batería y su rol.
  - **R1:** en la tienda y con conexión, vende directo al servidor.
  - **R2:** en la tienda sin conexión, vende y guarda la venta en el teléfono.
  - **R3:** fuera de la tienda, el trabajador no puede vender y el admin vende con aviso.
  - **R4:** con la batería en 20 % o menos y sin cargador, apaga las fotos y "agitar para actualizar", y sincroniza cada 60 s.
- **Sensores del teléfono** (pantalla `/sensores`): muestra en vivo el **acelerómetro** y el giroscopio (Capacitor Motion → evento `devicemotion`), la **orientación** con un nivel de burbuja para acomodar repisas (`deviceorientation`) y la **batería** con aviso de batería baja (Capacitor Device). Al **agitar el teléfono** en el Dashboard o en Productos se vuelven a pedir los datos al servidor y el teléfono vibra (Capacitor Haptics); se puede desactivar. Si el dispositivo no tiene un sensor, lo avisa.
- **Fotos de productos:** se toman con la cámara o se eligen de la galería (Capacitor Camera), se guardan en el servidor y se ven como miniatura en Productos y en el punto de venta. Un visor permite ampliarlas (tocar para acercar), cambiarlas o quitarlas. En pantallas anchas la lista de productos se acomoda en 2 o 3 columnas.
- **Dashboard:**
  - ingresos, costos, ganancia y unidades vendidas;
  - curva de ganancias de los últimos 14 días (Chart.js);
  - alertas de stock bajo y de productos que se venden con pérdida;
  - los productos más vendidos.
- **Gestión de miembros:** el admin acepta solicitudes y cambia roles.
- **Gestión de usuarios del sistema:** CRUD de usuarios.
- **Funciona sin conexión y sincroniza:** sin red se puede seguir vendiendo, recibiendo mercancía y editando productos; los cambios se guardan en el teléfono y se envían solos al volver la conexión. Una barra inferior indica siempre el estado (en línea, sin conexión, sincronizando, pendientes o con errores).

## Historial de versiones

| Versión | Qué se agregó |
|---|---|
| 3.0.0 | **Entrega final.** Integra todo lo anterior. Agrega: README técnico, diagrama de arquitectura, evidencias de pruebas y scripts de prueba en `pruebas/` |
| 3.0.0-rc.1 | Integración final y **auditoría**: la API valida el token de sesión y el rol en cada petición, cierre de sesión en el servidor, 36 pruebas unitarias, lint sin errores, textos en español de México, sin botones falsos. Detalle en [docs/AUDITORIA.md](docs/AUDITORIA.md) |
| 2.0 → 3.0 | **Geolocalización** (ubicación de la tienda y distancia), **sensores** (acelerómetro, orientación, batería y vibración) y **reglas de contexto** |
| 2.0.0 | Servicio Angular único para la API (`ApiService`), loading en todas las peticiones, **sincronización offline** con cola de cambios y barra de estado, **fotos de productos** (cámara y galería), documentación de endpoints |
| 1.0.0 | Proyecto Ionic, navegación, CRUD, inventario por tienda, persistencia local, manejo de errores, modo offline de solo lectura |

## Cómo cumple cada requisito de la entrega final

| Requisito | Dónde está |
|---|---|
| Ionic + Angular + TypeScript | Ionic 9, Angular 22 y TypeScript; ver [Tecnologías](#tecnologías) |
| Navegación | 11 pantallas con rutas lazy y botones según el rol; ver [Navegación](#navegación) |
| Persistencia local | Capacitor Preferences: sesión, caché, carrito, cola y preferencias; ver [Persistencia y modo offline](#persistencia-y-modo-offline) |
| CRUD | Productos, usuarios, tiendas y miembros, contra la API |
| Arquitectura cliente-servidor | App Ionic → API REST PHP → MySQL; ver [Arquitectura](#arquitectura) y el [diagrama](docs/arquitectura.png) |
| API REST | `api-login/`: 12 archivos, 24 operaciones (GET, POST, PUT, DELETE); ver [docs/API.md](docs/API.md) |
| Base de datos remota | MySQL/MariaDB `login_app`: 6 tablas (usuarios, sesiones, tiendas, tienda_miembros, productos, movimientos); ver [Modelo de datos](#modelo-de-datos) |
| Trabajo offline | Caché de lectura y **cola de cambios** (ventas, entradas y productos) |
| Recuperación de conexión | `SyncService` envía la cola en orden al volver la red; barra de estado y avisos |
| Multimedia | Fotos de productos con cámara y galería, visor con zoom y escáner de códigos de barras |
| Geolocalización | Ubicación de la tienda, distancia y "estás en la tienda" (`GeoService`) |
| Al menos un sensor | Acelerómetro, giroscopio, orientación y batería; vibración al agitar (pantalla `/sensores`) |
| Comportamiento dependiente del contexto | 4 reglas: ubicación + conexión + batería + rol; ver [docs/REGLAS.md](docs/REGLAS.md) |
| Manejo de permisos | Ubicación (con explicación antes de volver a pedirlo), cámara y galería (mensaje si se niega) y movimiento en iOS. En el servidor: **rol por tienda en cada petición** |
| Manejo de errores | `mensajeError()` distingue sin Internet, servidor caído, tiempo agotado y errores del servidor; sesión expirada; GPS apagado; sensor ausente |
| Repositorio Git con historial | Este repositorio: historial desde septiembre y etiquetas `v1.0.0`, `v2.0.0`, `v3.0.0-rc.1` y `v3.0.0` |
| APK instalable | [Compilar el APK](#4-compilar-y-ejecutar-en-android); APK de depuración v3.0.0 |
| Video demostrativo | Enlace al inicio de este README |
| README técnico | Este documento |
| Diagrama de arquitectura | [docs/arquitectura.png](docs/arquitectura.png) |
| Evidencias de pruebas | [docs/PRUEBAS.md](docs/PRUEBAS.md): 37 unitarias, 21 de la API y 19 pasos de integración, con capturas |
| Bitácora de desarrollo con IA | [BITACORA_IA.md](BITACORA_IA.md): 19 sesiones, problemas y correcciones |

## Tecnologías

| Capa | Tecnología |
|---|---|
| App | Ionic 9, Angular 22 (zoneless), TypeScript |
| Nativo | Capacitor 8 (Android). Plugins: Preferences, Network, Camera, Geolocation, Motion, Device, Haptics, App, Keyboard, StatusBar |
| HTTP | Axios (tiempo límite de 10 s por petición) |
| Gráficas | Chart.js 4 |
| Códigos de barras | @zxing/browser |
| API | PHP 8 con PDO (consultas preparadas) |
| Base de datos | MySQL / MariaDB (XAMPP) |

## Arquitectura

![Diagrama de arquitectura](docs/arquitectura.png)

**Cliente (app Ionic).**
- **Pantallas:** no llaman a la API directamente; usan servicios.
- **`ApiService`:** es el único que habla con el servidor. Tiene un método por operación y agrega el token a cada petición.
- **`StorageService`:** guarda en el teléfono la sesión, la caché y la cola de cambios.
- **`SyncService`:** envía esa cola cuando vuelve la conexión.
- **`ContextoService` y `reglas.ts`:** deciden qué se puede hacer según la ubicación, la red, la batería y el rol.
- **Plugins de Capacitor:** dan acceso al GPS, la cámara, los sensores y la red.

**Servidor (API REST en PHP).**
- **Petición:** cada archivo atiende un recurso.
- **`config.php`:** identifica al usuario por el token (`requerirSesion`) y revisa su rol en la tienda (`requerirMiembro`).
- **Base de datos:** las consultas van a MySQL con PDO y consultas preparadas.
- **Fotos:** se guardan como archivos en `uploads/`.

**Flujo típico (vender):**
1. El punto de venta llama a `SyncService.enviarOEncolar()`.
2. Si hay red, se envía con `ApiService.registrarVenta()`. `venta.php` revisa la sesión y el rol, y descuenta el stock en una transacción.
3. Si no hay red, la venta se guarda en la cola y se envía después.

## Navegación

| Ruta | Pantalla | Quién la ve |
|---|---|---|
| `/login` | Inicio de sesión. Si ya hay sesión guardada, entra directo. | Todos |
| `/register` | Crear cuenta | Todos |
| `/tiendas` | Mis tiendas: crear una, unirse con código o entrar | Usuario con sesión |
| `/home` | Menú de la tienda activa (muestra botones según el rol) | Miembro aceptado |
| `/dashboard` | Ganancias, curva de 14 días, alertas y productos más vendidos | Todos los roles |
| `/movimientos` | Punto de venta (vender) y recepción de mercancía | admin, trabajador |
| `/productos` | CRUD de productos de la tienda | admin |
| `/miembros` | Aceptar solicitudes y cambiar roles | admin |
| `/usuarios` | CRUD de usuarios del sistema | admin |
| `/reglas` | Variables de contexto, reglas activas y comportamiento resultante | Todos los roles |
| `/sensores` | Acelerómetro, orientación (nivel), batería y "agitar para actualizar" | Todos los roles |

Las páginas de inventario revisan al abrir que haya sesión y tienda activa; si falta alguna, mandan a `/login` o a `/tiendas`.

## Modelo de datos

### Base de datos (MySQL)

```
usuarios 1──* sesiones     (un token por sesión iniciada)
usuarios 1──* tiendas (dueño)
usuarios *──* tiendas      vía tienda_miembros (rol, estado)
tiendas  1──* productos    (cada tienda tiene su inventario)
productos 1──* movimientos (entradas y salidas)
```

| Tabla | Campos principales |
|---|---|
| `usuarios` | id, nombre, usuario, email, password (bcrypt), rol, estado, creado_en |
| `sesiones` | token_hash (SHA-256 del token), usuario_id → usuarios, creado_en, expira_en |
| `tiendas` | id, nombre, codigo_invitacion, dueno_id → usuarios, latitud, longitud, creado_en |
| `tienda_miembros` | id, tienda_id → tiendas, usuario_id → usuarios, rol (`admin`/`trabajador`/`lector`), estado (`pendiente`/`aceptado`) |
| `productos` | id, **tienda_id → tiendas**, nombre, codigo, categoria, costo, precio_venta, stock, foto, creado_en |
| `movimientos` | id, producto_id → productos, tipo (`entrada`/`salida`), cantidad, costo_unitario, precio_unitario, fecha |

`movimientos` guarda el costo y el precio **del momento** de la venta. Así las ganancias pasadas no cambian si después se edita el precio de un producto.

El esquema completo está en [`api-login/database.sql`](api-login/database.sql).

### En la app (TypeScript)

Las interfaces están en [`mi-app-ionic/src/app/models/`](mi-app-ionic/src/app/models/):

| Archivo | Contenido |
|---|---|
| `producto.model.ts` | `Producto`, `ProductoVenta` |
| `movimiento.model.ts` | `Movimiento`, `TipoMovimiento`, `ItemCarrito` |
| `tienda.model.ts` | `Tienda`, `Miembro`, `RolTienda`, `EstadoMiembro` |
| `usuario.model.ts` | `Usuario` |
| `dashboard.model.ts` | `Resumen`, `GananciaDia`, `TopProducto`, `AlertaStock`, `AlertaPerdida`, `Dashboard` |
| `api.model.ts` | Forma del JSON de peticiones y respuestas: `RespuestaApi<T>`, `RespuestaSesion`, `ProductoForm`, `ItemVenta`, `RespuestaVenta`, `UsuarioForm`, `CambiosMiembro` |

## Persistencia y modo offline

Se usa **Capacitor Preferences** (SharedPreferences en Android). El sistema operativo no lo borra como al `localStorage`, así que los datos sobreviven al cerrar la app.

| Qué se guarda | Para qué |
|---|---|
| Sesión (`token`, `user`) y tienda activa | Abrir la app sin volver a iniciar sesión |
| Caché de productos, movimientos, dashboard y tiendas | Mostrar datos cuando no hay conexión |
| Carrito de venta en curso | No perder una venta a medias |

Estrategia **red primero, caché como respaldo** (`StorageService.obtenerConCache()`):

1. Si hay red, se pide la información a la API y se guarda una copia.
2. Si no hay red o la API falla, se muestra la última copia con el aviso *"mostrando los últimos datos guardados"*.
3. Sin red, la app no intenta la petición, para no esperar los 10 s de tiempo límite.

### Sincronización (`SyncService`)

Las operaciones que modifican datos (venta, entrada de mercancía, crear/editar/borrar producto) pasan por `SyncService.enviarOEncolar()`:

1. Si hay conexión y no hay cambios esperando, se envían a la API como siempre.
2. Si no hay conexión (o el servidor no responde), se guardan en una **cola persistente** (`sync_cola` en Preferences) y se aplican de inmediato en pantalla con el distintivo **«Pendiente»**. Los productos creados sin conexión reciben un id temporal negativo.
3. Cuando `NetworkService` (Capacitor Network) avisa que volvió la red —o cada 15 s si hay red pero el servidor no respondía—, la cola se envía **en el mismo orden** en que se hizo. Al crear un producto, su id temporal se reemplaza por el real en los cambios siguientes.
4. Si el servidor rechaza un cambio (por ejemplo, otro dispositivo ya vendió ese stock: HTTP 409), pasa a **«fallidas»** para no bloquear a los demás, y el usuario ve el motivo.
5. Al terminar, las pantallas recargan los datos reales del servidor y aparece el aviso *«N cambios sincronizados»*.

**Barra de estado** (siempre visible en la parte inferior; al tocarla muestra la lista de cambios):

| Estado | Color | Texto |
|---|---|---|
| En línea | verde | En línea · todo sincronizado |
| Sin conexión | naranja | Sin conexión · N cambios por enviar |
| Enviando la cola | azul | Sincronizando N cambios… |
| Hay red pero el servidor no responde | ámbar | N cambios pendientes · reintentando |
| El servidor rechazó algún cambio | rojo | N cambios no se pudieron enviar · toca para ver |

## Manejo de errores

`mensajeError()` clasifica cada error de la API y muestra un mensaje entendible:

| Caso | Mensaje |
|---|---|
| El dispositivo no tiene red | Sin conexión a internet. Revisá tu Wi-Fi o datos e intentá de nuevo. |
| Hay red pero el servidor no responde | No se pudo conectar con el servidor. Verificá que esté encendido. |
| Pasaron más de 10 s | El servidor tardó demasiado en responder. Intentá de nuevo. |
| Error 500 | Ocurrió un error en el servidor. Intentá más tarde. |
| Error de validación (400/404/409) | El mensaje que manda la API (p. ej. "Stock insuficiente…") |

La API responde con códigos HTTP correctos (201, 400, 404, 405, 409, 500) y usa transacciones con `SELECT … FOR UPDATE` en ventas y movimientos, para no vender stock que ya no existe.

---

## Instalación y ejecución

### Requisitos

- Node.js 20 o más reciente
- XAMPP (Apache + MySQL). En este proyecto Apache corre en el puerto **8080**.
- Android Studio con un emulador, para la versión Android

### 1. Base de datos

1. Prende Apache y MySQL en el panel de XAMPP.
2. Abre `http://localhost:8080/phpmyadmin`.
3. **Instalación nueva:** importa `api-login/database.sql`. Crea la base `login_app`, todas las tablas y datos de prueba.
4. **Si ya tenías una versión anterior:** ejecuta `api-login/migracion_v1_tiendas.sql` (agrega `tienda_id` a los productos y los asigna a la tienda más antigua) luego `api-login/migracion_fotos.sql` (agrega la columna `foto`) , `api-login/migracion_ubicacion.sql` (agrega `latitud` y `longitud` a las tiendas) y `api-login/migracion_sesiones.sql` (tabla de sesiones; sin ella nadie puede iniciar sesión en la v3).
5. Las fotos se guardan en `api-login/uploads/productos/`; Apache debe poder escribir en esa carpeta (en XAMPP ya puede).

> Los archivos `db.sql`, `db_inventario.sql`, `db_tiendas.sql` y `alter_usuarios.sql` son de versiones anteriores y se conservan como historial.

### 2. API

Copia la carpeta `api-login/` a `C:\xampp\htdocs\api-login\`. Si tu MySQL tiene contraseña, ajústala en `api-login/config.php`.

Para comprobar que funciona, abre `http://localhost:8080/api-login/productos.php?tienda_id=1`; debe responder un JSON.

### 3. App en el navegador

```bash
cd mi-app-ionic
npm install
npx ng serve
```

Abre `http://localhost:4200`. En desarrollo, la URL de la API está en `src/environments/environment.ts` (`http://localhost:8080/api-login`).

### 4. Compilar y ejecutar en Android

La compilación de producción usa `src/environments/environment.prod.ts`, que apunta a `http://10.0.2.2:8080/api-login`. `10.0.2.2` es la dirección con la que el **emulador** llega a tu computadora. Para un teléfono físico, cambia esa IP por la de tu computadora en la red Wi-Fi (por ejemplo `192.168.1.50`).

```bash
cd mi-app-ionic
npx ng build                 # compila la app web
npx cap sync android         # copia la app al proyecto Android
npx cap open android         # abre Android Studio → elige el emulador → Run ▶
```

Para generar el APK sin abrir Android Studio:

```bash
cd mi-app-ionic/android
./gradlew assembleDebug
# APK: android/app/build/outputs/apk/debug/app-debug.apk
```

### Credenciales de prueba

| Email | Contraseña | Tienda |
|---|---|---|
| demo@abarrapp.com | demo1234 | Abarrotes Demo (admin) |
| trabajador@abarrapp.com | demo1234 | Abarrotes Demo (trabajador; para probar la regla R3) |

Estas credenciales las crea `database.sql`.

---

## Estructura del proyecto

```
App II/
├── README.md
├── BITACORA_IA.md                 ← bitácora de desarrollo asistido por IA
├── docs/API.md                    ← documentación de endpoints
├── docs/REGLAS.md                 ← reglas de contexto y su diagrama
├── docs/arquitectura.png          ← diagrama de arquitectura
├── docs/PRUEBAS.md                ← evidencias de pruebas (capturas en docs/capturas/)
├── docs/AUDITORIA.md              ← auditoría técnica del código hecho con IA
├── pruebas/                       ← scripts de prueba de la API y del emulador
├── api-login/                     ← API REST en PHP (se copia a htdocs)
│   ├── config.php                 ← conexión PDO, sesiones y permisos por rol
│   ├── login.php, register.php, logout.php
│   ├── tiendas.php, miembros.php, usuarios.php
│   ├── productos.php              ← CRUD de productos por tienda
│   ├── movimientos.php, venta.php ← entradas y ventas (con transacción)
│   ├── dashboard.php
│   ├── foto.php                   ← fotos de productos
│   ├── database.sql               ← esquema completo v3.0
│   ├── migracion_sesiones.sql     ← tabla de sesiones (v3.0)
│   ├── migracion_fotos.sql        ← agrega productos.foto a una base v1.0
│   └── migracion_v1_tiendas.sql
└── mi-app-ionic/
    ├── android/                   ← proyecto nativo Android (Capacitor)
    ├── capacitor.config.ts
    └── src/app/
        ├── models/                ← interfaces del modelo de datos
        ├── shared/
        │   ├── api.service.ts     ← único acceso a la API REST (1 método por endpoint)
        │   ├── storage.service.ts ← persistencia + caché offline
        │   ├── sync.service.ts    ← cola de cambios offline y sincronización
        │   ├── foto.service.ts    ← cámara y galería (Capacitor Camera)
        │   ├── geo.service.ts     ← GPS, permisos y distancia (Capacitor Geolocation)
        │   ├── sensores.service.ts← acelerómetro, orientación, batería, sacudida y vibración
        │   ├── reglas.ts          ← motor de reglas de contexto (funciones puras + reglas.spec.ts)
        │   ├── contexto.service.ts← variables de contexto (ubicación, red, batería, rol)
        │   ├── network.service.ts ← detección de red + mensajeError()
        │   ├── hid-scanner.service.ts
        │   └── barcode-scanner/   ← escáner con cámara
        ├── login/  register/  tiendas/  home/
        ├── productos/  movimientos/  dashboard/
        ├── miembros/  usuarios/
        ├── sensores/              ← pantalla de sensores del teléfono
        └── reglas/                ← pantalla de reglas de contexto
```

## Limitaciones conocidas

- La API valida el token y el rol en cada petición, pero se usa por **HTTP**. En producción debe ir por HTTPS, con límite de intentos en el login y CORS restringido. Ver [docs/AUDITORIA.md](docs/AUDITORIA.md#6-limitaciones-que-quedan).
- La sincronización resuelve conflictos rechazando el cambio que ya no es válido (p. ej. sin stock) y avisando al usuario; no fusiona cambios automáticamente.
- Para iOS se necesita una Mac con Xcode. Solo se probó en Android.

## Autor

Jorge Emilio González Salinas — Universidad Politécnica de Durango, Aplicaciones para Dispositivos Móviles II
