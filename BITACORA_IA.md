# Bitácora de desarrollo asistido por IA — AbarrApp

**Proyecto:** AbarrApp v1.0, inventario y punto de venta para tiendas de abarrotes
**Autor:** Jorge Emilio González Salinas
**Herramienta de IA:** Claude (Anthropic), usado como asistente de programación en el chat y en VS Code (Claude Code)

En este documento registro para qué usé la IA en cada etapa del proyecto: qué le pedí, qué generó, qué acepté, qué cambié o descarté y qué problemas resolvimos. La IA escribía y modificaba el código; yo revisaba los resultados, probaba la app y decidía qué se quedaba.

---

## Resumen de sesiones

| # | Fecha | Tema | Resultado |
|---|---|---|---|
| 1 | 2026-09-07 | Diseño del login | Pantalla de login y registro con estilo futurista |
| 2 | 2026-09-07 | API de autenticación | `login.php`, `register.php`, `config.php`, `db.sql` |
| 3 | 2026-09-09 | CRUD de usuarios | `usuarios.php` + pantalla `/usuarios` |
| 4 | 2026-09-11 | Módulo de inventario | Productos, movimientos y dashboard con Chart.js |
| 5 | 2026-09-17 | Tiendas, roles, punto de venta y escáner | Varias tiendas por usuario, carrito de venta, lector de códigos de barras |
| 6 | 2026-09-28 | Persistencia | Capacitor Preferences + caché de datos + carrito guardado |
| 7 | 2026-10-01 | Compilar para Android | Plataforma Android, conexión del emulador con la API, APK |
| 8 | 2026-10-02 | Manejo de conexión y errores | Detección de red, mensajes por tipo de error, prueba offline |
| 9 | 2026-10-02 | Versión 1.0 | Modelo de datos centralizado, inventario por tienda, README, APK v1.0.0 |
| 10 | 2026-10-12 | Arquitectura cliente → API → BD | `ApiService` centralizado, modelos JSON, análisis de la arquitectura |
| 11 | 2026-10-14 | Conexión con API REST | Loading visible en GET/DELETE, capturas de GET/POST/PUT/DELETE en el emulador |
| 12 | 2026-10-20 | Información local y remota | Cola de sincronización offline, barra de estado, diagrama del proceso |
| 13 | 2026-10-25 | Multimedia | Fotos de productos con cámara y galería, visor con zoom, lista responsiva |
| 14 | 2026-11-05 | Versión 2.0 | Revisión de requisitos, documentación de endpoints (docs/API.md), versión 2.0.0, APK |
| 15 | 2026-11-13 | Geolocalización | Ubicación de la tienda, distancia y "estás en la tienda", manejo de permisos y errores |
| 16 | 2026-11-19 | Sensores | Acelerómetro, orientación (nivel), batería, agitar para actualizar y vibración |
| 19 | 2026-12-07 | Entrega final v3.0 | Revisión de los 22 requisitos, README técnico, diagrama de arquitectura, evidencias de pruebas, versión 3.0.0 y APK |
| 18 | 2026-11-29 | Integración final y auditoría | Validación del token en la API, permisos por rol, pruebas, lint, textos y APK 3.0.0-rc.1 |
| 17 | 2026-11-24 | Reglas de contexto | Motor de reglas (ubicación, conexión, batería, rol), 4 reglas, pruebas unitarias y diagrama |

---

## Sesión 1 — Diseño de interfaz de login

**Prompt enviado:**
> "Ayúdame a diseñar un login o una interfaz de inicio, por favor, con diseño minimalista y futurista"

**Resultado:** Claude generó el HTML, SCSS y TypeScript completos de la pantalla de login, con:
- estética oscura (fondo #05060c) y efecto glassmorphism en la tarjeta;
- manchas de luz difuminadas (glow cian y violeta);
- tipografía Orbitron/Space Grotesk desde Google Fonts;
- inputs con íconos y resaltado neón al enfocarlos;
- botón con gradiente cian→violeta.

También configuró el modo oscuro forzado en `global.scss` y actualizó `app-routing.module.ts` para que la app arranque directo en `/login`.

---

## Sesión 2 — API REST de autenticación en PHP

**Prompt enviado:**
> "Ocupo una API de login, esta será consumida por Ionic desde Axios. Genérame el archivo PHP y el SQL de la tabla que ocupe"

**Resultado:** Claude generó:
- `login.php`: verifica las credenciales con `password_verify()` y devuelve un token aleatorio;
- `register.php`: valida el email, la longitud mínima de la contraseña y los duplicados, y guarda la contraseña con hash bcrypt;
- `config.php`: conexión PDO a MySQL;
- `db.sql`: tabla `usuarios` con un usuario de prueba.

También configuró los headers CORS para permitir peticiones desde el servidor de desarrollo de Ionic.

---

## Sesión 3 — CRUD de usuarios con formulario

**Prompt enviado:**
> "Ahora quiero un formulario con CRUD, para después del login, que conecte a la base de datos con API, con nombre, usuario, correo, contraseña, rol, estado, y botón de registrar. Recuerda que es CRUD: create, read, update, delete."

**Resultado:** Claude generó:
- `usuarios.php`: endpoint REST con GET, POST, PUT y DELETE;
- la pantalla `/usuarios`: formulario y lista de tarjetas con botones de editar y eliminar, modo creación/edición y confirmación antes de eliminar;
- los estilos con la misma paleta del login.

---

## Sesión 4 — Módulo de inventario (productos, movimientos, dashboard)

**Prompt enviado:**
> "Quiero que mi app sea para inventariar rápido una tienda de abarrotes, saber todo lo que tenemos, y poder hacer una curva de ganancias. Mi problema es que estoy vendiendo lo de mi tienda pero no sé cuánto estoy sacando o si estoy perdiendo."

**Resultado:** Claude propuso la arquitectura del módulo y generó:
- las tablas SQL `productos` y `movimientos`;
- los endpoints `productos.php`, `movimientos.php` y `dashboard.php`;
- tres pantallas: CRUD de productos, registro de ventas y entradas, y dashboard con curva de ganancias (Chart.js), alertas de stock bajo y ranking de los más vendidos.

---

## Sesión 5 — Tiendas, roles, punto de venta y escáner

**Prompt:** no lo registré textualmente. La petición fue que varios usuarios pudieran trabajar en la misma tienda con distintos permisos, que vender fuera rápido, como en una caja, y retomar el escáner de códigos de barras.

**Resultado:**
- **Tiendas y roles:** tablas `tiendas` y `tienda_miembros`, endpoints `tiendas.php` y `miembros.php`, y pantallas `/tiendas` y `/miembros`. Cada tienda tiene un código de invitación; quien se une queda como `pendiente` hasta que un admin lo acepta. Los roles son `admin`, `trabajador` y `lector`.
- **Punto de venta:** carrito en `/movimientos` y `venta.php`, que registra todas las líneas en una sola transacción y valida el stock con `SELECT … FOR UPDATE`.
- **Escáner:** componente con la cámara (`@zxing/browser`) y `HidScannerService` para lectores USB/Bluetooth que "escriben" el código como teclado. Si se escanea un código que no existe, se abre el alta rápida del producto.

---

## Sesión 6 — Persistencia

**Prompt enviado:**
> "vamos a agregar algo a la app, no se si ya este integrado […] Agregar persistencia para evitar que la información desaparezca al cerrar la aplicación. Puede utilizarse, según el proyecto: Ionic Storage, Preferences, SQLite, almacenamiento de archivos…"

**Qué hizo la IA:**
- Revisó el proyecto y encontró que solo la sesión se guardaba, y en `localStorage`, que Android puede borrar.
- Instaló `@capacitor/preferences` y creó `StorageService`, que carga todo a memoria al arrancar para que las páginas sigan leyendo de forma síncrona.
- Agregó una migración automática de `localStorage` a Preferences.
- Creó `obtenerConCache()`: guarda productos, movimientos, tiendas y dashboard, y los muestra si la API no responde.
- Guardó el carrito de venta en curso.

**Decisión:** elegí Preferences sobre SQLite porque los datos que se guardan son pocos y de tipo clave-valor; la base de datos real está en el servidor.

---

## Sesión 7 — Compilar para Android y consumir la API

**Prompt enviado:**
> "ahora necesito que mi telefono consuma mis apis y compilarlo en mi cel, tengo iphone, asi que necesito hacerlo en un simulador de android studio."

**Qué hizo la IA:**
- Me explicó que no se puede compilar para iPhone desde Windows; necesito una Mac con Xcode.
- Agregó la plataforma Android de Capacitor y configuró la URL de la API para el emulador (`10.0.2.2`), el tráfico HTTP sin cifrar y el permiso de cámara.
- Compiló el APK con Gradle, lo instaló en el emulador y confirmó en el log de Apache que la petición del emulador llegaba al servidor.

**Pregunta de seguimiento:** "¿es normal que el emulador se trabe demasiado?" La IA midió la memoria de la PC: quedaba menos de 1 GB libre, y un proceso de Gradle que ella misma había dejado abierto usaba 1.2 GB. Lo cerró y me recomendó usar una imagen de Android sin Play Store y cerrar Android Studio mientras uso el emulador.

---

## Sesión 8 — Manejo de conexión y errores

**Prompt:** la descripción de la entrega (detección de conexión, manejo de errores, mensajes al usuario, caché, prueba sin conexión y bitácora), con la petición de armar el documento Word con capturas.

**Qué hizo la IA:**
- Me advirtió que la detección de conexión no existía todavía.
- La implementó con `@capacitor/network` (`NetworkService`): barra naranja "Sin conexión" en toda la app y aviso "Conexión restablecida".
- Creó `mensajeError()`, que distingue sin internet, servidor apagado, tiempo agotado y error 500, y la aplicó en las 8 pantallas.
- Probó la app en el emulador con modo avión y con Apache apagado, sacó las capturas y armó el documento Word.

---

## Sesión 9 — Versión 1.0

**Prompt enviado:**
> "Entregarán una versión 1.0 de su aplicación con: Proyecto Ionic funcional, Navegación, Modelo de datos, CRUD, Persistencia, Manejo de errores, Operación offline básica, Repositorio Git, APK o ejecución demostrable, Video demostrativo de máximo 5 minutos, README.md, Bitácora de desarrollo asistido por IA. Ver si tengo todo eso, y hacer lo que nos falta"

**Qué hizo la IA:**
- Revisó cada punto contra el código y me dio una tabla de lo que había y lo que faltaba.
- **Encontró un error de diseño:** los productos no estaban separados por tienda, así que todas las tiendas compartían el mismo inventario. Me preguntó antes de cambiar la base de datos; le dije que sí. Hizo lo siguiente:
  - respaldó la base y creó `migracion_v1_tiendas.sql` (agrega `tienda_id` y asigna los productos existentes a la primera tienda);
  - filtró por tienda `productos.php`, `movimientos.php`, `venta.php` y `dashboard.php`, y validó que no se pueda editar, borrar o vender un producto de otra tienda;
  - probó 10 casos con `curl` (sin tienda → 400, producto de otra tienda → 404/409, etc.).
- Centralizó el modelo de datos en `src/app/models/` (antes `Producto` estaba definido dos veces y era distinto en cada página).
- Creó `database.sql` con el esquema completo para instalaciones nuevas y lo probó en una base temporal.
- Reescribió el README, actualizó esta bitácora, compiló el APK v1.0.0 e hizo los commits.

---

## Sesión 10 — Arquitectura cliente → API → base de datos

**Prompt enviado:** la descripción de la entrega ("Convertir la aplicación de la Unidad I en un cliente móvil conectado a un servicio web": diagrama, endpoints, métodos HTTP, modelo JSON, servicio Angular, arquitectura y evidencia de IA), pidiendo el documento en Word.

**Qué hizo la IA:**
- Revisó cómo se comunicaba la app con la API y encontró **23 llamadas a `axios` repartidas en 9 páginas**. Cada página armaba su propia URL, repetía el tiempo límite y convertía a mano los números que PHP devuelve como texto. No existía un servicio Angular para la API.
- Creó `ApiService` (`shared/api.service.ts`): un método tipado por operación (20 en total), con la URL base y el tiempo límite configurados en un solo lugar, que entrega los datos ya convertidos al modelo.
- Creó `models/api.model.ts` con la forma del JSON de cada petición y respuesta.
- Migró las 9 páginas al servicio. Ahora `axios` solo se importa en `api.service.ts`.
- Cambió el prefijo de la caché offline (`cache_v2_`), porque las copias guardadas por la versión anterior tenían los números como texto.
- Probó el servicio contra la API real con 12 casos: login, CRUD completo de productos, entrada, venta, dashboard, miembros, usuarios y el rechazo de un producto de otra tienda. Los 12 pasaron.
- Analizó la arquitectura e hizo una lista de mejoras pendientes (ver el documento de la entrega). La más importante: la API no valida el token en cada petición.

---

## Sesión 11 — Conexión con API REST

**Prompt:** la descripción de la entrega (peticiones GET, POST, PUT/PATCH y DELETE, servicios Angular, manejo de respuestas y errores, loading, capturas y código en Git).

**Qué hizo la IA:** revisó cada punto; encontró que las cargas (GET) y los borrados (DELETE) no mostraban ningún indicador y agregó una barra de progreso bajo el encabezado. Para las capturas controló la app dentro del emulador mediante la depuración remota del WebView (como `chrome://inspect`), porque escribir con el teclado del emulador por coordenadas era poco confiable.

---

## Sesión 12 — Información local y remota (sincronización)

**Prompt:** la descripción de la entrega (persistencia local, consulta remota, sincronización, pérdida y recuperación de conexión, indicador visual online/offline y diagrama del proceso).

**Qué hizo la IA:**
- Señaló que la app solo sincronizaba en un sentido (servidor → teléfono): sin red no se podía vender ni editar.
- Creó `SyncService`: una cola persistente de cambios hechos sin conexión que se envía sola, en orden, al volver la red; maneja ids temporales de productos creados sin conexión y separa los cambios que el servidor rechaza.
- Cambió la barra de "Sin conexión" por una barra de estado siempre visible con 5 estados.
- Probó la lógica contra la API real (12 casos) y el flujo completo en el emulador: crear y vender sin red, cerrar y reabrir la app, recuperar la conexión y un conflicto provocado por "otro dispositivo".
- Dibujó el diagrama del proceso de sincronización.

**Decisión:** se retomó la idea de la cola offline que en la v1.0 se había descartado (ver "Código descartado"). Se resolvió el riesgo de conflictos de stock dejando que el servidor decida: si ya no alcanza el stock, la venta se rechaza completa y se le muestra al usuario.

---

## Sesión 13 — Elemento multimedia: fotos de productos

**Prompt:** la descripción de la entrega ("Agregar a la aplicación un elemento multimedia o una interacción gráfica relacionada con su proyecto": cámara, fotografías, galería o componentes visuales interactivos; funcionalidad integrada, interfaz responsiva, evidencia en emulador, código, video y registro del proceso con IA).

**Propuesta de la IA:** fotos de productos, porque sirven al negocio: ayudan a reconocer el producto al cobrar y a revisar el inventario. Se descartó usar otra vez el escáner de códigos de barras, porque ya existía desde la sesión 5.

**Qué hizo la IA:**
- **Servidor:** columna `foto` en `productos` y endpoint `foto.php` (subir, reemplazar y quitar). Valida el contenido real de la imagen (`getimagesizefromstring`) y que pese menos de 3 MB, y solo acepta productos de la tienda indicada. Borrar un producto borra también su foto. Lo probó con 8 casos, entre ellos un texto disfrazado de imagen (415) y un producto de otra tienda (404).
- **App:**
  - `FotoService` con Capacitor Camera (cámara o galería; la imagen se reduce a 900 px y calidad 70 %).
  - Métodos `subirFoto` y `quitarFoto` en `ApiService`.
  - Campo de foto en el formulario, miniaturas en Productos y en el punto de venta, y un visor con zoom.
  - Lista responsiva (1, 2 o 3 columnas según el ancho).
  - Sin conexión, los botones de foto se desactivan con un aviso.
- **Prueba en el emulador:** galería (selector de fotos de Android), cámara (con el permiso que pide Android), zoom, vista horizontal y modo avión.

**Problemas encontrados en la prueba:** las imágenes no se veían porque la app corría en `https://localhost` y Android bloqueaba las fotos servidas por `http` (problemas 15 y 16 en la tabla de abajo).

---

## Sesión 14 — Versión 2.0

**Prompt:** la lista de la entrega v2.0 (todo lo de la Unidad I, arquitectura cliente-servidor, API REST, CRUD remoto, persistencia local, sincronización, manejo de errores de red, elemento multimedia, interfaz funcional, repositorio, APK, documentación de endpoints y bitácora de IA), preguntando si ya estaba todo.

**Qué revisó la IA:** comparó cada punto con el repositorio. La funcionalidad ya estaba completa, pero encontró 3 faltantes de entrega:
- todo seguía marcado como v1.0 (README, package.json, versión de Android) y no había etiqueta v2.0.0;
- el APK guardado era el v1.0.0 (sin sincronización ni fotos);
- la documentación de endpoints solo existía dentro de un documento Word y no incluía `foto.php`.

**Qué hizo:** escribió `docs/API.md` con los 22 endpoints, usando respuestas reales de la API; actualizó el README con la tabla de requisitos de la v2.0; cambió la versión a 2.0.0 (versionCode 2); generó el APK y la etiqueta `v2.0.0`.

---

## Sesión 15 — Geolocalización

**Prompt:** la descripción de la entrega ("Incorporar geolocalización real a la aplicación": solicitud adecuada de permisos, obtención y visualización de latitud y longitud, una funcionalidad basada en ubicación, manejo de errores y permisos rechazados, y captura o video desde el dispositivo).

**Propuesta de la IA:** que la ubicación sirva al negocio. El admin registra la ubicación de la tienda estando en el local, y cualquier miembro ve a qué distancia está y si está dentro (radio de 100 m), con un botón para abrirla en Google Maps.

**Qué hizo la IA:**
- **Servidor:** columnas `latitud` y `longitud` en `tiendas` (`migracion_ubicacion.sql`) y la acción `ubicacion` en `tiendas.php`. Solo deja guardar al admin y valida los rangos; lo probó con 5 casos (403 si no es admin, 400 si la latitud está fuera de rango o no es número).
- **App:**
  - `GeoService` con Capacitor Geolocation: pide el permiso solo al tocar el botón y traduce los códigos de error del plugin (`OS-PLUG-GLOC-0003` permiso negado, `0007` GPS apagado, `0010` tiempo agotado).
  - Calcula la distancia con la fórmula de Haversine.
  - Tarjeta "Ubicación" en el menú de la tienda.
  - Si Android indica `prompt-with-rationale` (el usuario ya rechazó una vez), muestra una explicación antes de volver a pedir el permiso.
  - Permisos `ACCESS_COARSE_LOCATION` y `ACCESS_FINE_LOCATION` en el manifiesto.
- **Prueba en el emulador** (ubicación simulada con `adb emu geo fix`): rechazar el permiso, explicación y aceptación, coordenadas, guardar la ubicación de la tienda (a 0 m), moverse a ~1.5 km (fuera de la tienda), GPS apagado y abrir Google Maps. La distancia se comprobó a mano (≈ 1,450 m).

**Ajuste tras la prueba:** las coordenadas se partían en dos renglones en el teléfono; se cambió a latitud y longitud en una fila y la precisión debajo.

---

## Sesión 16 — Sensores del dispositivo

**Prompt:** la descripción de la entrega ("Investigar e implementar al menos un sensor o capacidad física disponible desde Capacitor/web APIs", con ejemplos como acelerómetro, orientación, movimiento, cámara, GPS, vibración, red y batería; entregar la app leyendo el sensor, los datos en pantalla, la explicación del evento, el código, un video y el prompt con la validación).

**Investigación de la IA** (antes de escribir código):
- Revisó qué sensores ya usaba la app: cámara (sesión 13), GPS (sesión 15) y red (sesión 8). Haptics estaba instalado pero no se usaba. Para no repetir, eligió **movimiento, orientación, batería y vibración**.
- Leyó las definiciones y el código del plugin `@capacitor/motion` en `node_modules`. No tiene código nativo para Android: es una envoltura de los eventos web `devicemotion` (listener `accel`) y `deviceorientation` (listener `orientation`) del WebView. En iOS 13+ hay que pedir permiso con `DeviceMotionEvent.requestPermission()`.
- Vio que la documentación del plugin describe `orientation` como "grados por segundo", pero el evento `deviceorientation` da ángulos absolutos (alpha 0–360, beta −180–180, gamma −90–90). La pantalla los trata como ángulos.
- `@capacitor/device` → `getBatteryInfo()` lee el `BatteryManager` en Android y `navigator.getBattery()` en el navegador.
- El emulador permite simular los sensores desde su consola (`sensor set acceleration x:y:z`, `power capacity`, `power ac on/off`).

**Propuesta de la IA:**
- Pantalla **Sensores** que muestra los datos en vivo y explica cada evento.
- Dos usos para la tienda: **agitar para actualizar** el Dashboard y Productos, y un **nivel de burbuja** para acomodar repisas.
- Aviso de **batería baja** mientras se vende.

**Qué hizo la IA:**
- `SensoresService`:
  - Enciende los sensores solo mientras alguna pantalla los usa, para no gastar batería.
  - Refresca la vista 10 veces por segundo, aunque el sensor manda ~63 lecturas.
  - Detecta la sacudida: 3 picos de más de 12 m/s² sobre la gravedad en menos de 1.2 s, con 2 s de espera entre una sacudida y otra.
  - Al detectarla vibra con Haptics.
  - Avisa si en 3 s no llega ningún dato (dispositivo sin sensor).
- Pantalla `/sensores`:
  - Barras de los ejes X, Y y Z.
  - Fuerza total y giroscopio.
  - Nivel de burbuja con beta, gamma y alpha.
  - Batería con estado de carga.
  - Contador de sacudidas.
  - Interruptor para activar o desactivar "agitar para actualizar"; la preferencia se guarda en el teléfono.
- Dashboard y Productos escuchan la sacudida mientras están abiertos y muestran un aviso al actualizar.

**Validación posterior** (emulador Pixel 9, sensores simulados por la consola del emulador; todo se comprobó leyendo la pantalla por la depuración del WebView):

| Prueba | Esperado | Resultado |
|---|---|---|
| Teléfono de pie | Y ≈ 9.8 m/s², fuerza total ≈ 9.8 | Y = 9.80, fuerza 9.83 m/s², 63 Hz ✔ |
| Teléfono acostado | Z ≈ 9.8 y "Superficie nivelada" | Z = 9.80, beta 0.0°, gamma 0.0° ✔ |
| Inclinado (2.6 : 1.6 : 9.3) | La burbuja se mueve, "Superficie inclinada" | beta 9.3°, gamma −15.5° ✔ |
| Agitar con picos cada 90 y 200 ms | Cuenta 1 sacudida | Cuenta 1 ✔ |
| Agitar con picos cada 350 ms | No cuenta (es un movimiento lento, no una sacudida) | No cuenta ✔ |
| Agitar en el Dashboard y en Productos | Recarga y aviso "… actualizados" | Avisos "Datos actualizados" y "Productos actualizados" ✔ |
| Interruptor apagado | Agitar no hace nada | Sin aviso ✔ |
| Vibración | Llamada nativa a Haptics | logcat: `pluginId: Haptics, methodName: impact, {"style":"MEDIUM"}` ✔ |
| Batería al 15 % sin cargador | Aviso de batería baja | Barra roja y aviso ✔ |
| Cargador conectado | "Cargando" | ✔ |
| Navegador de escritorio (sin acelerómetro) | Avisos de "no llegan datos" | Avisos en acelerómetro y orientación; la batería mostró la real de la laptop (72 %) ✔ |

**Ajustes tras la prueba:**
- El "0" del contador se veía como un cuadro con diagonal por la fuente Orbitron; se cambió a la fuente normal.
- El texto del interruptor se cortaba; ahora pasa a un segundo renglón.
- En el navegador, la consulta de la batería tardaba mucho en responder; ahora deja de esperar a los 3 s y lo avisa.

**Limitación de la prueba:** se intentó simular "sin sensor" en el emulador desactivando los sensores con las herramientas de desarrollo (`Emulation.setSensorOverrideEnabled`). En el WebView de Android eso no afecta a `devicemotion`, por eso ese caso se probó en el navegador de escritorio.

---

## Sesión 17 — Reglas de contexto

**Prompt:** la descripción de la entrega ("Crear reglas para que el comportamiento de la aplicación cambie dependiendo del contexto", con el ejemplo "si el usuario se encuentra dentro de determinada zona y existe conexión a Internet, habilitar cierta funcionalidad"; entregar al menos dos variables de contexto, tres reglas de decisión, código funcional, diagrama, tres escenarios de prueba y un documento sobre cómo ayudó la IA).

**Cómo ayudó la IA a diseñar las reglas:**
- **Variables.** Revisó qué datos de contexto ya tenía la app de entregas anteriores: la ubicación de la tienda (sesión 15), la red (sesión 8), la batería (sesión 16) y el rol (sesión 5). Propuso usar las cuatro en lugar de inventar nuevas.
- **Reglas.** Las pensó para el negocio. En la tienda se vende normal (R1) o sin conexión con la cola que ya existía (R2). Fuera de la tienda un trabajador no debería vender (R3), pero el dueño sí, porque puede necesitar registrar algo desde fuera. Con poca batería se apaga lo que más consume (R4).
- **Casos que no venían en el enunciado:**
  - Ubicación desconocida (sin permiso o GPS apagado): se trata como "fuera", para que no sea una forma de saltarse la regla.
  - Tienda sin ubicación registrada: no bloquea, porque no hay contra qué comparar.
  - La ubicación verificada vence a los 10 minutos.
  - El lector nunca vende.
  - Dos reglas pueden estar activas a la vez (R3 + R4).
- **Diseño del código.** Las reglas son una lista declarativa (`id`, `si`, `entonces`, `cumple()`, `aplicar()`) en funciones puras sin Angular. Así se prueban sin emulador y la misma lista alimenta la pantalla `/reglas` y el diagrama. Un `ContextoService` con signals recalcula la decisión cada vez que cambia una variable.

**Validación:**
- **12 pruebas unitarias** (Vitest): un caso por regla, combinaciones, el límite de 20 % y el lector. La primera corrida tuvo un fallo, pero el error estaba en la prueba: 1,450 m se redondea a "1.4 km". Se corrigió el valor esperado.
- **5 escenarios en el emulador** con un usuario trabajador y uno admin. La ubicación se simuló con `geo fix`, la red con el modo avión y la batería con la consola del emulador. Detalle en [docs/REGLAS.md](docs/REGLAS.md).

**Problemas que salieron en la prueba:**
- Con el admin fuera de la tienda, el aviso del punto de venta decía "Venta en mostrador". Cada regla ahora pone su propio título ("Venta fuera de la tienda (admin)").
- Al cerrar sesión y entrar con otro usuario, el menú de inicio seguía mostrando el rol anterior (error de antes; ver problema 19).

---

## Sesión 18 — Integración final y auditoría técnica

**Prompt:** la descripción de la entrega ("Realizar la integración final del sistema y auditar técnicamente el código desarrollado con apoyo de IA", con lista de pruebas, tabla de errores, correcciones, identificación del código de IA, un ejemplo de código incorrecto de la IA, repositorio y APK preliminar).

**Cómo se auditó:**
- **Herramientas:** `ng test`, `ng lint`, `ng build` y `php -l`.
- **Revisión manual:** API, servicios y textos.
- **Ataque a la API:** peticiones directas, como lo haría un atacante.
- **Integración:** recorrido completo de la app en el emulador con la API real.

**Hallazgo principal (código de la IA, sesión 2):** el login generaba un token que nunca se guardaba ni se revisaba. La API confiaba en el `usuario_id` del cliente, así que sin iniciar sesión se podían ver las tiendas, los productos y las ganancias de otros, e incluso registrar ventas. Se demostró con peticiones directas (6 de 6 aceptadas).

**Correcciones:**
- **Sesiones:** tabla `sesiones` con el hash del token; `requerirSesion()`/`requerirMiembro()` con permisos por rol, y `logout.php`.
- **App:** manda `Authorization: Bearer`, vuelve al login ante un 401, y la cola sin conexión no descarta ventas por una sesión vencida.
- **Pruebas:** helper de pruebas y specs que comprueban comportamiento (de 16/22 a 36/36).
- **Lint:** migraciones oficiales de Angular (de 203 errores a 0) y Sass `@use`.
- **Interfaz:** fuera la marca "NEXUS" y el voseo de la plantilla, y se quitaron los botones sin función.

**Resultados:** 36/36 pruebas unitarias, 21/21 pruebas de permisos en la API, 18/18 pasos de integración en el emulador. Detalle en [docs/AUDITORIA.md](docs/AUDITORIA.md).

**Ajustes del guion de pruebas (no eran errores de la app):** una consulta SQL con "í" que la consola de Windows codificaba mal, un texto que el CSS pone en mayúsculas, y un aviso que desaparecía antes de que el guion lo leyera.

---

## Sesión 19 — Entrega final (v3.0)

**Prompt:** la lista de la entrega final ("Context-Aware Ionic App"): Ionic + Angular + TypeScript, navegación, persistencia, CRUD, arquitectura cliente-servidor, API REST, base de datos remota, trabajo offline, recuperación de conexión, multimedia, geolocalización, sensor, comportamiento según el contexto, permisos, errores, repositorio con historial, APK, video, README técnico, diagrama de arquitectura, evidencias de pruebas y bitácora.

**Qué hizo la IA:**
- **Revisión de requisitos.** Comparó cada uno con el código. Lo funcional ya estaba completo; faltaba la documentación de entrega. Revisó en particular el manejo de permisos de la cámara, que no se había verificado: el permiso negado ya mostraba un mensaje.
- **Diagrama de arquitectura** (`docs/arquitectura.png`). Muestra las capas del cliente (pantallas, servicios, plugins de Capacitor y almacenamiento local), la API y la base de datos, con el token entre ambas.
- **README técnico.** Tabla de cumplimiento de los 22 requisitos, la arquitectura explicada con el flujo de una venta y el modelo de datos al día (tabla `sesiones`, foto y ubicación).
- **Evidencias de pruebas.** Los scripts de prueba pasaron al repositorio (`pruebas/`) para que se puedan volver a correr, y se escribió `docs/PRUEBAS.md` con resultados y capturas.
- **Versión 3.0.0** (versionCode 4), con todas las pruebas ejecutadas otra vez sobre la versión final: 37/37 unitarias, 0 errores de lint, 6/6 ataques rechazados, 21/21 casos de permisos y 19/19 pasos de integración.
- **Video demostrativo** grabado de la pantalla del emulador.

**Error encontrado al revisar el video:** al cerrar sesión, la pantalla de login conservaba el email y la **contraseña** del usuario anterior, y el botón se quedaba girando. Ionic reutiliza esa pantalla (como pasó con el inicio en la sesión 17) y, por ser zoneless, el `loading = false` no se redibujaba. Ahora el formulario se limpia y se redibuja cada vez que se entra (`ionViewWillEnter`). Se agregaron una prueba unitaria y un paso de integración (I08b).

**Ajuste:** en la primera corrida de integración fallaron los 2 primeros pasos, porque el emulador recién encendido tardó en cargar la app y el guion buscó la pantalla antes de tiempo. Se agregó una espera a que la app esté lista y los 18 pasos pasaron. No era un error de la app.

---

## Código aceptado, modificado o descartado

### Aceptado sin cambios

- **Diseño visual del login y registro:** los estilos con glassmorphism, la paleta cian/violeta, la animación de aparición y la disposición del formulario se usaron tal cual.
- **Estructura de los endpoints PHP:** PDO con consultas preparadas, validación de entradas, códigos HTTP correctos (400, 404, 409, 201) y headers CORS.
- **Configuración del router:** redirección inicial a `/login` y rutas con *lazy loading*.
- **Estrategia de caché "red primero"** (sesión 6) y **detección de red** (sesión 8).

### Modificado

- **Campo `estado` en el CRUD de usuarios:** la IA asumió que MySQL devolvería `estado` como número, pero PDO lo devuelve como string `"1"`/`"0"`, y todos los usuarios aparecían como "Inactivo". Se convirtió explícitamente con `Number(u.estado)`. Lo detecté revisando la respuesta de la API con `curl`.
- **Refresco de la vista:** el spinner se quedaba pegado después de guardar. Se agregó `ChangeDetectorRef.detectChanges()` al final de cada operación asíncrona. *(Después entendimos la causa: la app es "zoneless", ver el problema 1 de la tabla de abajo.)*
- **Timeout en Axios:** sin límite, un error de red dejaba el botón cargando para siempre. Se agregó `{ timeout: 10000 }` a todas las llamadas.
- **Estilos compartidos:** había mucho SCSS duplicado. Se movió a dos partials, `_auth-form.scss` y `_admin-panel.scss`.
- **Inventario por tienda** (sesión 9): el diseño original de la sesión 4 no contemplaba varias tiendas; se corrigió con una migración.

### Descartado

- **Login con Google/Apple:** los botones quedaron como elementos visuales, pero no se implementó OAuth porque no era necesario para el alcance del proyecto.
- **JWT completo:** la IA sugirió JWT con firma, expiración y *refresh tokens*. Se simplificó a un token aleatorio (`bin2hex(random_bytes(32))`). Queda como limitación conocida: la API todavía no valida el token en cada petición.
- *(Retomado en la sesión 12)* **Cola de ventas sin conexión:** se descartó para la v1.0 por los posibles conflictos de stock entre dispositivos; después se implementó con Preferences, dejando que el servidor rechace las ventas sin stock.
- *(Retomado)* **Escáner de códigos de barras:** en la sesión 4 se dejó fuera, pero en la sesión 5 se implementó.

---

## Problemas encontrados y cómo se resolvieron

| # | Problema | Causa | Solución | ¿Con IA? |
|---|---|---|---|---|
| 1 | La barra "Sin conexión" no aparecía aunque el plugin detectaba el cambio | Angular 22 en modo *zoneless*: los cambios fuera de Angular no actualizan la vista, y `NgZone.run()` no hace nada sin zone.js | Usar un `signal()` para el estado de conexión | Sí |
| 2 | Al reabrir la app sin conexión siempre pedía login | La ruta inicial es `/login` y esa pantalla no revisaba la sesión guardada | `LoginPage.ngOnInit()` redirige a `/home` si hay token | Sí |
| 3 | Pantalla en blanco unos 5 s al abrir | Las claves de Preferences se leían una por una | Leerlas en paralelo con `Promise.all()` | Sí |
| 4 | Con Wi-Fi pero el servidor apagado, decía "Sin conexión" | El mensaje de caché era fijo | `mensajeCache()` revisa el estado de la red | Sí |
| 5 | El emulador no llegaba a la API | `localhost` en el emulador es el propio emulador, Android bloquea HTTP y faltaba `apiUrl` en producción | `10.0.2.2`, `usesCleartextTraffic`, `allowMixedContent` | Sí |
| 6 | La compilación de producción fallaba | Límite de tamaño de estilos de 4 kB por componente | Subir el límite en `angular.json` | Sí |
| 7 | Riesgo de que la sesión "reviviera" tras cerrar sesión | La migración copiaba de `localStorage` en cada arranque | Borrar de `localStorage` después de migrar | Sí (la IA lo detectó revisando su propio código) |
| 8 | Todas las tiendas compartían el inventario | `productos` no tenía `tienda_id` | Migración SQL + filtro por tienda en la API y en la app | Sí |
| 9 | El emulador se trababa ("System UI isn't responding") | La PC tenía menos de 1 GB de RAM libre | Cerrar procesos (Gradle, Android Studio) y usar una imagen más ligera | Sí (diagnóstico) |
| 10 | `estado` de los usuarios siempre "Inactivo" | PDO devuelve números como string | `Number()` al mapear | No: lo detecté con `curl` |
| 11 | Sin red, Movimientos no mostraba ni los productos | Productos y movimientos se cargaban con `Promise.all`: si no había copia guardada de uno, fallaban los dos | `Promise.allSettled`: cada lista se carga por separado | Sí (detectado en la prueba del emulador) |
| 12 | Un producto creado en Productos no aparecía al volver a Movimientos | Ionic reutiliza la pantalla al volver a ella y `ngOnInit` no se repite | Recargar en `ionViewWillEnter` al reingresar | Sí (detectado en la prueba del emulador) |
| 13 | Los avisos mostraban `<br>` literal | Ionic 9 no interpreta HTML en los mensajes de alerta (seguridad) | Saltos de línea `\n` con `white-space: pre-line` | Sí |
| 14 | Android cerraba la app sola en el emulador | El emulador tenía 2 GB de RAM y Android 17 con Play Store no cabía | Subir la RAM del emulador a 3 GB | Sí (diagnóstico con `lowmemorykiller` en el log) |
| 15 | Las fotos se subían pero no se veían | La app corría en `https://localhost` y el WebView bloqueaba las imágenes `http` del servidor por "contenido mixto" (las peticiones de datos sí pasaban) | `server.androidScheme: 'http'` en `capacitor.config.ts` | Sí (detectado con el log de la consola del WebView) |
| 16 | Sin conexión, los botones de foto seguían activos | La pantalla leía el estado de la red con un getter y, al ser la app zoneless, no se redibujaba al cambiar | Suscribirse a `online$` y redibujar | Sí (detectado en la captura del modo avión) |
| 17 | La tarjeta de batería se quedaba vacía en el navegador | `navigator.getBattery()` puede tardar mucho o no responder, y la pantalla esperaba sin límite | Límite de 3 s y mensaje "no informa el nivel de batería"; mientras tanto se muestra "Leyendo batería…" | Sí (detectado en la prueba en navegador) |
| 18 | El emulador se reinició a mitad de la prueba | La PC se quedó sin RAM (0.1 GB libres) por el proceso de Gradle que quedó abierto tras compilar | Detener Gradle (`gradlew --stop`) después de cada compilación | Sí (log `DeadSystemException`) |
| 19 | Al cambiar de usuario o de tienda, el menú de inicio mostraba los botones del rol anterior | Ionic reutiliza la pantalla de inicio al volver a `/home` y el rol solo se leía en `ngOnInit` | Leer la sesión en `ionViewWillEnter` | Sí (detectado en la prueba de reglas con dos usuarios) |
| 20 | Cualquiera podía usar la API sin iniciar sesión y hacerse pasar por otro usuario | El token del login nunca se guardaba ni se validaba; la API confiaba en el `usuario_id` del cliente | Tabla `sesiones`, `requerirSesion()`/`requerirMiembro()` y permisos por rol | Sí (auditoría con peticiones directas) |
| 21 | 6 de 11 archivos de pruebas fallaban | Pruebas autogeneradas sin router ni dependencias, nunca actualizadas | Helper `testing.ts` y pruebas de comportamiento | Sí |
| 22 | La app decía "NEXUS" y usaba voseo | Restos de la plantilla de la sesión 1 | Marca AbarrApp y español de México | Sí |
| 23 | Al cerrar sesión, el login conservaba la contraseña del usuario anterior | Ionic reutiliza la pantalla de login y el formulario no se limpiaba; el indicador de carga no se redibujaba (zoneless) | Limpiar el formulario y redibujar en `ionViewWillEnter` | Sí (detectado al revisar el video final) |

---

## Reflexión

- La IA aceleró mucho el trabajo repetitivo (endpoints, formularios, estilos), pero **no siempre conoce el contexto real del proyecto**. Por ejemplo, asumió zone.js en un proyecto *zoneless* y asumió números donde PDO devuelve strings. Probar en el dispositivo real fue lo que encontró esos errores.
- Pedirle que **revisara el proyecto contra los requisitos** antes de escribir código fue útil: así salieron cosas que yo no había notado, como que faltaba la detección de red o que el inventario no estaba separado por tienda.
- Para cambios de riesgo, como modificar la base de datos, la IA pidió confirmación e hizo un respaldo antes. Ese flujo de "proponer → confirmar → probar" es el que voy a seguir usando.
