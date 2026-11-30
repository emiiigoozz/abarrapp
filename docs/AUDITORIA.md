# Auditoría técnica e integración final — v3.0.0-rc.1

Fecha: 29 de noviembre de 2026. Esta auditoría revisa el código de AbarrApp, que se desarrolló con apoyo de IA (Claude Code), antes de la versión final. Combina herramientas automáticas, revisión manual del código y pruebas de la app integrada con la API real.

## 1. Pruebas realizadas

| # | Prueba | Herramienta | Antes | Después |
|---|---|---|---|---|
| 1 | Pruebas unitarias de la app | Vitest (`ng test`) | 16 de 22 pasan (6 fallan) | **36 de 36** pasan (14 archivos) |
| 2 | Análisis estático | ESLint (`ng lint`) | 203 errores | **0** |
| 3 | Compilación de producción | `ng build --configuration production` | 8 avisos (Sass `@import`) | **0 avisos** |
| 4 | Sintaxis de la API | `php -l` en los 12 archivos | Sin errores | Sin errores |
| 5 | Ataque a la API sin sesión | Script con peticiones directas | 6 de 6 peticiones aceptadas | **6 de 6 rechazadas (401)** |
| 6 | Permisos por rol en la API | Script con sesiones reales (admin y trabajador) | — | **21 de 21** casos correctos |
| 7 | Integración de punta a punta en el emulador | Depuración remota del WebView + adb | — | **18 de 18** pasos correctos |
| 8 | Revisión manual | Lectura del código de la API, servicios y textos | 9 hallazgos | 9 corregidos |

### Pruebas de la API (21)

| Caso | Esperado | Resultado |
|---|---|---|
| Login con contraseña incorrecta | 401 | ✔ |
| Trabajador: sus tiendas | 200 | ✔ |
| Trabajador pide las tiendas de otro usuario (`usuario_id=3`) | Solo recibe las suyas | ✔ |
| Trabajador: productos de su tienda | 200 | ✔ |
| Trabajador: productos de una tienda ajena | 403 | ✔ |
| Trabajador: ganancias de una tienda ajena | 403 | ✔ |
| Trabajador: crear producto | 403 (solo admin) | ✔ |
| Trabajador: venta en su tienda | Llega a la validación de stock (409) | ✔ |
| Trabajador: registrar entrada de mercancía | 201 | ✔ |
| Trabajador: ver miembros | 403 | ✔ |
| Trabajador: usuarios del sistema | 403 | ✔ |
| Trabajador: borrar producto | 403 | ✔ |
| Trabajador: cambiar la ubicación de la tienda | 403 | ✔ |
| Admin: ver miembros | 200 | ✔ |
| Admin: usuarios del sistema | 200 | ✔ |
| Admin: crear producto | 201 | ✔ |
| Admin: borrar producto | 200 | ✔ |
| Admin: eliminar su propia cuenta | 409 | ✔ |
| Admin: desactivar su propia cuenta | 409 | ✔ |
| Cerrar sesión | 200 | ✔ |
| Usar el token después de cerrar sesión | 401 | ✔ |

### Integración en el emulador (18)

| # | Paso | Resultado |
|---|---|---|
| I01 | Token que el servidor no reconoce → regresa al login con aviso | ✔ "Tu sesión expiró. Vuelve a iniciar sesión." |
| I02 | Login del trabajador y entrada a su tienda | ✔ |
| I03 | El login crea la sesión en el servidor | ✔ 1 sesión en la tabla |
| I04 | Venta en la tienda con Internet (R1) | ✔ "Venta registrada: $18.00" |
| I05 | Venta sin conexión (R2) | ✔ se guarda en el teléfono |
| I06 | Al volver la red, la venta se envía con el token | ✔ "En línea · todo sincronizado" |
| I07 | Pantalla de reglas de contexto | ✔ R1 activa |
| I08 | Cerrar sesión borra la sesión del servidor | ✔ 0 sesiones |
| I09 | Login del admin con su menú completo | ✔ |
| I10–I12 | Crear, editar (precio 15 → 18) y eliminar un producto | ✔ verificado en la base |
| I13 | Dashboard de ganancias | ✔ |
| I14 | Miembros de la tienda | ✔ 2 miembros |
| I15 | Usuarios del sistema | ✔ |
| I16 | Sensores | ✔ |
| I17 | Geolocalización | ✔ "Estás en la tienda", a 0 m |
| I18 | Sesión cerrada desde el servidor con la app abierta | ✔ regresa al login con aviso |

## 2. Errores encontrados

| # | Gravedad | Error | Dónde | Origen |
|---|---|---|---|---|
| A1 | **Crítica** | La API generaba un token en el login pero **nunca lo guardaba ni lo revisaba**. Identificaba al usuario por el `usuario_id` que manda el cliente, así que cualquiera podía hacerse pasar por otro | `login.php`, `register.php`, `tiendas.php`, `miembros.php` | Código de IA (sesión 2) |
| A2 | Alta | `usuarios.php` sin control de acceso: cualquiera podía listar, editar o borrar cuentas | `usuarios.php` | Código de IA (sesión 3) |
| A3 | Alta | El inventario solo pedía `tienda_id`: sin sesión se podían ver productos y ganancias de cualquier tienda, o registrar ventas en ella | `productos.php`, `movimientos.php`, `venta.php`, `dashboard.php`, `foto.php` | Código de IA (sesiones 4 y 9) |
| A4 | Media | Un admin podía eliminar o desactivar **su propia cuenta** y quedarse fuera | `usuarios.php` | Código de IA (sesión 3) |
| A5 | Media | 6 de 11 archivos de pruebas fallaban: eran las pruebas "should create" generadas al crear cada página, sin configurar el router ni las dependencias | `*.page.spec.ts` | Generado por el CLI de Ionic; nunca se mantuvo |
| A6 | Media | Botones que no hacen nada: "¿Olvidaste tu contraseña?", "Google" y "Apple" | `login.page.html` | Código de IA (sesión 1) |
| A7 | Baja | La marca "NEXUS" de la plantilla en el login y el registro, y 25 textos con voseo ("Ingresá", "¿No tenés cuenta?") en una app para México | Login, registro, mensajes de error, API | Código de IA (sesión 1 en adelante) |
| A8 | Baja | 202 avisos de lint por sintaxis anterior de Angular (`*ngIf`/`*ngFor`, inyección por constructor) y un `ngOnInit` vacío | Toda la app | Código de IA |
| A9 | Baja | 8 avisos de Sass: `@import` desaparecerá en Dart Sass 3 | 8 hojas de estilo | Código de IA |

## 3. Correcciones aplicadas

| # | Corrección | Verificación |
|---|---|---|
| A1 | Tabla `sesiones` (`migracion_sesiones.sql`). El login guarda el **hash SHA-256** del token, con caducidad de 30 días. `requerirSesion()` identifica al usuario por el encabezado `Authorization: Bearer …`, y el `usuario_id` del cliente se ignora. Se agregó `logout.php` | Ataque: 6 de 6 → 401. Casos 2, 3 y 21 de la API |
| A2 | `usuarios.php` exige sesión y que el usuario administre al menos una tienda | Casos de "usuarios del sistema" |
| A3 | `requerirTiendaId()` exige sesión y membresía aceptada con un rol permitido: lectura para todos, venta y entradas para admin o trabajador, y productos, fotos y ubicación solo para admin | Casos de tienda ajena y de roles (403) |
| A4 | 409 "No puedes eliminar/desactivar tu propia cuenta" | Casos 18 y 19 |
| A5 | Helper `testing.ts` (Ionic, router, red simulada) y pruebas reescritas que comprueban comportamiento: redirección sin sesión, menú por rol, token en cada petición, 401 → sesión expirada | 36 de 36 |
| A6 | Se quitaron los tres botones y su CSS | Captura I01 |
| A7 | "AbarrApp" y español de México en todos los textos | Búsqueda sin resultados; capturas |
| A8 | Migraciones oficiales de Angular `control-flow` e `inject`, y se quitó el `ngOnInit` vacío | Lint 0; las 18 pruebas de integración pasan |
| A9 | `@import` → `@use … as *` | Compilación sin avisos |

**En la app:**
- Cada petición lleva el token.
- Un 401 cierra la sesión y regresa al login con aviso.
- Durante la sincronización, un 401 **detiene el envío sin descartar** la venta pendiente: se envía después del nuevo login.

## 4. Identificación del código generado con IA

Todo el código del repositorio se escribió con asistencia de IA (Claude Code) bajo la dirección del alumno, que definió los requisitos, revisó los resultados y probó la app.

- **En el historial:** los **16 de 16 commits** llevan la línea `Co-Authored-By: Claude`.
- **Detalle por sesión:** está en `BITACORA_IA.md` (sesiones 1 a 18).

| Módulo | Líneas | Generado por IA en | Revisado o corregido en la auditoría |
|---|---|---|---|
| API PHP (12 archivos) | 1,322 | Sesiones 2–4, 9, 13, 15 | Sí: autenticación, permisos y textos (A1–A4, A7) |
| Esquema y migraciones SQL | 224 | Sesiones 2, 9, 13, 15 | Sí: tabla `sesiones` |
| Servicios de la app (`shared/`) | 1,486 | Sesiones 6, 8, 10–17 | Sí: token, 401 y sincronización |
| Páginas (`*.page.ts`) | 1,904 | Sesiones 1, 3–5, 13–17 | Sí: `inject()` y textos |
| Plantillas HTML | 1,525 | Sesiones 1, 3–5, 13–17 | Sí: control de flujo, botones y textos |
| Pruebas (`*.spec.ts`) | 229 | Sesiones 17–18 | Escritas en la auditoría |

## 5. Ejemplo de código incorrecto sugerido por la IA y cómo se corrigió

**Lo que sugirió la IA (sesión 2).** Generaba un token, pero nunca lo guardaba ni lo revisaba:

```php
// login.php
// Token simple para identificar la sesión en el cliente.
// Para producción real conviene reemplazar esto por un JWT firmado.
$token = bin2hex(random_bytes(32));
echo json_encode(['success' => true, 'token' => $token, 'user' => [...]]);
```

```php
// tiendas.php — el servidor cree lo que diga el cliente
$usuario_id = (int) ($_GET['usuario_id'] ?? 0);
$stmt = $pdo->prepare('SELECT ... FROM tienda_miembros tm ... WHERE tm.usuario_id = ?');
$stmt->execute([$usuario_id]);
```

**Por qué es incorrecto:**
- **El token era decorativo.** La app lo guardaba, pero ningún endpoint lo pedía.
- **El servidor no verificaba la identidad.** Le creía al cliente el `usuario_id`, así que con `curl` cualquiera podía leer o cambiar datos de otras tiendas sin contraseña.
- **El aviso no cubría el problema.** El comentario "para producción conviene un JWT" lo hacía parecer una mejora opcional, cuando faltaba la validación misma.

**Evidencia antes de la corrección** (sin iniciar sesión):

```
200  Lista de todos los usuarios: 4 registros
200  Tiendas de otro usuario (usuario_id=3): 2 registros
200  Productos de una tienda ajena (tienda_id=1): 2 registros
200  Ganancias de una tienda ajena (tienda_id=1): datos: resumen, ganancias_por_dia, ...
200  Miembros suplantando al admin (usuario_id=7): 2 registros
409  Registrar una venta en una tienda ajena: El producto #999999 no existe en esta tienda
```

**Corrección:**

```php
// login.php
$token = crearSesion($pdo, (int) $usuario['id']);   // guarda hash('sha256', $token), vence en 30 días

// config.php
function requerirSesion(PDO $pdo): array {
    $token = tokenDeLaPeticion();                       // Authorization: Bearer <token>
    if ($token === null) responderError(401, 'Inicia sesión para continuar');
    $stmt = $pdo->prepare('SELECT u.id, u.rol FROM sesiones s JOIN usuarios u ON u.id = s.usuario_id
                           WHERE s.token_hash = ? AND s.expira_en > NOW() AND u.estado = 1');
    $stmt->execute([hash('sha256', $token)]);
    ...
}

// tiendas.php — el usuario sale del token
$usuario_id = requerirSesion($pdo)['id'];
```

**Evidencia después:**

```
401  Lista de todos los usuarios: Inicia sesión para continuar
401  Tiendas de otro usuario (usuario_id=3): Inicia sesión para continuar
401  Productos de una tienda ajena (tienda_id=1): Inicia sesión para continuar
401  Ganancias de una tienda ajena (tienda_id=1): Inicia sesión para continuar
401  Miembros suplantando al admin (usuario_id=7): Inicia sesión para continuar
401  Registrar una venta en una tienda ajena: Inicia sesión para continuar
```

Con un token falso, las seis peticiones también reciben 401. Con sesión pero en una tienda ajena o con un rol insuficiente, la API responde 403.

**Lección:** la IA generó código que funcionaba en la app, porque la app siempre mandaba el `usuario_id` correcto, y por eso el error no se notaba al usarla. Solo apareció al **probar la API directamente, como lo haría un atacante**.

## 6. Limitaciones que quedan

- La API se usa por **HTTP**, sin cifrado. En producción debe ir por HTTPS, porque el token viaja en cada petición.
- No hay límite de intentos en el login.
- "Usuarios del sistema" es global: cualquier admin de una tienda ve todas las cuentas. Habría que limitarlo a los miembros de sus tiendas.
- El token se guarda en Capacitor Preferences, que no está cifrado. Podría usarse un almacenamiento seguro (Keystore/Keychain).
- CORS abierto (`*`), adecuado solo para desarrollo.
