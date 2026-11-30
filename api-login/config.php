<?php

// Datos de conexión (ajusta si tu MySQL usa otro usuario/contraseña)
$db_host = 'localhost';
$db_name = 'login_app';
$db_user = 'root';
$db_pass = '';

try {
    $pdo = new PDO(
        "mysql:host={$db_host};dbname={$db_name};charset=utf8mb4",
        $db_user,
        $db_pass,
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
    );
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Error de conexión a la base de datos']);
    exit;
}

const ROLES_TODOS = ['admin', 'trabajador', 'lector'];
const ROLES_MOSTRADOR = ['admin', 'trabajador'];
const ROLES_ADMIN = ['admin'];
const DIAS_SESION = 30;

function responderError(int $codigo, string $mensaje): void
{
    http_response_code($codigo);
    echo json_encode(['success' => false, 'message' => $mensaje]);
    exit;
}

// ==================== SESIONES ====================
//
// El login entrega un token aleatorio. En la base solo se guarda su hash (SHA-256): si alguien
// lee la tabla `sesiones` no puede usar los tokens. La app manda el token en cada petición con
// el encabezado `Authorization: Bearer <token>` y el servidor sabe quién es el usuario por ese
// token, nunca por un `usuario_id` enviado por el cliente.

/** Crea una sesión para el usuario y devuelve el token (solo se muestra esta vez). */
function crearSesion(PDO $pdo, int $usuarioId): string
{
    $token = bin2hex(random_bytes(32));
    $pdo->prepare('INSERT INTO sesiones (token_hash, usuario_id, expira_en) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ' . DIAS_SESION . ' DAY))')
        ->execute([hash('sha256', $token), $usuarioId]);
    return $token;
}

/** Lee el token del encabezado Authorization (Apache a veces lo pasa con otro nombre). */
function tokenDeLaPeticion(): ?string
{
    $h = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
    if ($h === '' && function_exists('getallheaders')) {
        foreach (getallheaders() as $nombre => $valor) {
            if (strcasecmp($nombre, 'Authorization') === 0) {
                $h = $valor;
            }
        }
    }
    return preg_match('/^Bearer\s+([a-f0-9]{64})$/i', trim($h), $m) ? strtolower($m[1]) : null;
}

/**
 * Exige una sesión válida y devuelve el usuario (id y rol de sistema).
 * Responde 401 si no hay token, si no existe, si expiró o si la cuenta está desactivada.
 */
function requerirSesion(PDO $pdo): array
{
    static $usuario = null;
    if ($usuario !== null) {
        return $usuario;
    }
    $token = tokenDeLaPeticion();
    if ($token === null) {
        responderError(401, 'Inicia sesión para continuar');
    }
    $stmt = $pdo->prepare(
        'SELECT u.id, u.rol FROM sesiones s JOIN usuarios u ON u.id = s.usuario_id
         WHERE s.token_hash = ? AND s.expira_en > NOW() AND u.estado = 1'
    );
    $stmt->execute([hash('sha256', $token)]);
    $fila = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$fila) {
        responderError(401, 'Tu sesión expiró. Vuelve a iniciar sesión.');
    }
    return $usuario = ['id' => (int) $fila['id'], 'rol' => $fila['rol']];
}

/** Exige que el usuario de la sesión sea miembro aceptado de la tienda con alguno de los roles. */
function requerirMiembro(PDO $pdo, int $tiendaId, array $roles = ROLES_TODOS): array
{
    $usuario = requerirSesion($pdo);
    $stmt = $pdo->prepare("SELECT rol FROM tienda_miembros WHERE tienda_id = ? AND usuario_id = ? AND estado = 'aceptado'");
    $stmt->execute([$tiendaId, $usuario['id']]);
    $rol = $stmt->fetchColumn();
    if ($rol === false) {
        responderError(403, 'No perteneces a esta tienda');
    }
    if (!in_array($rol, $roles, true)) {
        responderError(403, 'Tu rol en esta tienda no permite esta acción');
    }
    return $usuario + ['rol_tienda' => $rol];
}

/**
 * Devuelve la tienda sobre la que se trabaja (de la URL o del cuerpo JSON) después de comprobar
 * que hay sesión y que el usuario pertenece a esa tienda con un rol permitido.
 * Responde 401 sin sesión, 400 si falta la tienda y 403 si no es miembro o su rol no alcanza.
 */
function requerirTiendaId(?array $body = null, array $roles = ROLES_TODOS): int
{
    global $pdo;
    requerirSesion($pdo);
    $tiendaId = (int) ($_GET['tienda_id'] ?? ($body['tienda_id'] ?? 0));
    if ($tiendaId <= 0) {
        responderError(400, 'Falta indicar la tienda');
    }
    requerirMiembro($pdo, $tiendaId, $roles);
    return $tiendaId;
}
