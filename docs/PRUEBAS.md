# Evidencias de pruebas — AbarrApp v3.0.0

Pruebas ejecutadas sobre la versión final, el 7 de diciembre de 2026:
- **Emulador:** Android Studio, Pixel 9, Android 17.
- **API:** XAMPP (Apache + PHP 8 + MariaDB).

Los scripts están en [`pruebas/`](../pruebas/) y se pueden volver a ejecutar.

## Resumen

| Tipo de prueba | Cómo se ejecuta | Resultado |
|---|---|---|
| Pruebas unitarias (app) | `cd mi-app-ionic && npx ng test --watch=false` | **37 de 37** (14 archivos) |
| Análisis estático | `npx ng lint` | **0 errores** |
| Compilación de producción | `npx ng build --configuration production` | Sin errores ni avisos |
| Ataque a la API sin sesión | `python pruebas/api/ataque.py` | **6 de 6 rechazadas** (401) |
| Permisos por rol en la API | `python pruebas/api/pruebas_api.py` | **21 de 21** |
| Integración en el emulador | `node pruebas/emulador/integracion.js` | **19 de 19** |
| Escenarios de reglas de contexto | Emulador (ver [REGLAS.md](REGLAS.md)) | 5 de 5 |

## Pruebas unitarias (Vitest)

| Archivo | Qué comprueba |
|---|---|
| `shared/reglas.spec.ts` | Las 4 reglas de contexto, sus combinaciones, el límite de batería (20 %) y el rol lector (12 casos) |
| `shared/api.service.spec.ts` | Que cada petición lleve el token; que sin sesión no se mande; que un 401 avise que la sesión expiró, excepto en el login |
| `home/home.page.spec.ts` | Que el trabajador no vea los botones de administración, y que el menú se actualice al volver con otro rol |
| `login/login.page.spec.ts` | Que el formulario aparezca sin sesión; que con sesión guardada se entre directo; y que al cerrar sesión el formulario quede vacío |
| `reglas/reglas.page.spec.ts` | Que se muestren las 4 reglas y que la R3 esté activa sin ubicación verificada |
| `dashboard`, `movimientos`, `productos`, `usuarios`, `tiendas`, `miembros` | Que se creen con sesión de admin y que, sin sesión, manden al login |
| `register`, `sensores`, `app.component` | Que se creen y muestren su contenido |

## Integración en el emulador (19 pasos)

| # | Paso | Resultado |
|---|---|---|
| I01 | Token que el servidor no reconoce → login con aviso | ✔ |
| I02 | Login del trabajador y entrada a su tienda | ✔ |
| I03 | El login crea la sesión en el servidor | ✔ |
| I04 | Venta en la tienda con Internet (regla R1) | ✔ "Venta registrada: $18.00" |
| I05 | Venta sin conexión, en modo avión (regla R2) | ✔ se guarda en el teléfono |
| I06 | Recuperación de conexión: la venta se envía sola | ✔ "1 cambio sincronizado" |
| I07 | Pantalla de reglas de contexto | ✔ |
| I08 | Cerrar sesión borra la sesión del servidor | ✔ |
| I08b | Al cerrar sesión, el login queda vacío, sin la contraseña anterior | ✔ |
| I09 | Login del admin | ✔ |
| I10–I12 | CRUD de productos: crear, editar (precio 15 → 18) y eliminar | ✔ verificado en MySQL |
| I13 | Dashboard de ganancias | ✔ |
| I14 | Miembros de la tienda | ✔ |
| I15 | Usuarios del sistema | ✔ |
| I16 | Sensores (acelerómetro, orientación, batería) | ✔ |
| I17 | Geolocalización: distancia a la tienda | ✔ "Estás en la tienda", a 0 m |
| I18 | Sesión cerrada desde el servidor con la app abierta | ✔ regresa al login |

| | | |
|---|---|---|
| ![I01](capturas/i01_sesion_antigua.jpg) <br> I01 Sesión inválida → login | ![I02](capturas/i02_home_trabajador.jpg) <br> I02 Menú del trabajador | ![I04](capturas/i04_venta.jpg) <br> I04 Venta (R1) |
| ![I05](capturas/i05_venta_sin_conexion.jpg) <br> I05 Venta sin conexión (R2) | ![I06](capturas/i06_sincronizada.jpg) <br> I06 Sincronizada al volver la red | ![I07](capturas/i07_reglas.jpg) <br> I07 Reglas de contexto |
| ![I08b](capturas/i08_login_limpio.jpg) <br> I08b Login vacío tras salir | ![I09](capturas/i09_home_admin.jpg) <br> I09 Menú del admin | ![I10](capturas/i10_producto_creado.jpg) <br> I10 Producto creado |
| ![I13](capturas/i13_dashboard.jpg) <br> I13 Dashboard | ![I14](capturas/i14_miembros.jpg) <br> I14 Miembros | ![I15](capturas/i15_usuarios.jpg) <br> I15 Usuarios |
| ![I16](capturas/i16_sensores.jpg) <br> I16 Sensores | ![I17](capturas/i17_ubicacion.jpg) <br> I17 Geolocalización | ![I18](capturas/i18_sesion_revocada.jpg) <br> I18 Sesión revocada |

## API: ataque sin sesión

```
401  Lista de todos los usuarios: Inicia sesión para continuar
401  Tiendas de otro usuario (usuario_id=3): Inicia sesión para continuar
401  Productos de una tienda ajena (tienda_id=1): Inicia sesión para continuar
401  Ganancias de una tienda ajena (tienda_id=1): Inicia sesión para continuar
401  Miembros suplantando al admin (usuario_id=7): Inicia sesión para continuar
401  Registrar una venta en una tienda ajena: Inicia sesión para continuar
```

Antes de la auditoría, estas seis peticiones se aceptaban (ver [AUDITORIA.md](AUDITORIA.md)).

## API: permisos por rol (21 casos)

Ver la tabla completa en [AUDITORIA.md](AUDITORIA.md#pruebas-de-la-api-21). Incluye:
- que el trabajador no pueda tocar tiendas ajenas ni hacer acciones de admin;
- que el admin no pueda borrar su propia cuenta;
- que el token deje de servir al cerrar sesión.

## Pruebas de entregas anteriores

Cada función se probó también en su entrega, con capturas en el emulador:

| Función | Escenarios probados |
|---|---|
| Persistencia y modo offline | Cerrar y reabrir la app, sin conexión, servidor apagado |
| Sincronización | Ventas, entradas y productos creados sin conexión; cambio rechazado por falta de stock |
| Fotos | Cámara, galería, cambiar y quitar foto; botones desactivados sin conexión |
| Geolocalización | Permiso negado, explicación y nuevo intento, GPS apagado, dentro y fuera de la tienda, mapa |
| Sensores | Teléfono de pie, acostado, inclinado, sacudidas, batería baja y cargando, navegador sin sensores |
| Reglas de contexto | 5 escenarios: R1, R2, R3, R3 + R4 (trabajador) y R3 + R4 (admin) |
