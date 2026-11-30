<?php

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    responderMetodo();
}

require __DIR__ . '/config.php';

// Cierra la sesión: el token deja de servir aunque alguien lo haya copiado.
$token = tokenDeLaPeticion();
if ($token !== null) {
    $pdo->prepare('DELETE FROM sesiones WHERE token_hash = ?')->execute([hash('sha256', $token)]);
}
echo json_encode(['success' => true, 'message' => 'Sesión cerrada']);

function responderMetodo(): void
{
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Método no permitido']);
    exit;
}
