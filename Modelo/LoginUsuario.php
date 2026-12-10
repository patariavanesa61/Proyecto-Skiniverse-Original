<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
session_start();

require_once __DIR__ . '/../config/Conexion.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['ok' => false, 'mensaje' => 'Método no permitido.']);
    exit;
}

$correo   = trim($_POST['correo'] ?? '');
$password = $_POST['password'] ?? '';

if ($correo === '' || !filter_var($correo, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['ok' => false, 'mensaje' => 'Ingresa un correo electrónico válido.']);
    exit;
}

if ($password === '') {
    echo json_encode(['ok' => false, 'mensaje' => 'Ingresa tu contraseña.']);
    exit;
}

try {
    $conexion = new Conexion();
    $pdo = $conexion->conectar();
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    $stmt = $pdo->prepare(
        "SELECT idUsuario, Nombre, Correo, Telefono, TipoPiel, Direccion, `Contraseña`, Rol
         FROM usuarios
         WHERE Correo = ?
         LIMIT 1"
    );
    $stmt->execute([$correo]);
    $usuario = $stmt->fetch(PDO::FETCH_ASSOC);

    $hashGuardado = (string) ($usuario['Contraseña'] ?? '');
    $passwordValida = $usuario
        && $hashGuardado !== ''
        && password_verify($password, $hashGuardado);

    if (!$passwordValida) {
        echo json_encode([
            'ok' => false,
            'mensaje' => 'No estás registrada o el correo y contraseña no coinciden. Regístrate primero.'
        ]);
        exit;
    }

    $rolNormalizado = strtolower(trim((string) ($usuario['Rol'] ?? 'cliente')));
    if ($rolNormalizado === '') {
        $rolNormalizado = 'cliente';
    }

    $telefono  = (string) ($usuario['Telefono'] ?? '');
    $tipoPiel  = (string) ($usuario['TipoPiel'] ?? 'Mixta');
    $direccion = (string) ($usuario['Direccion'] ?? '');

    session_regenerate_id(true);
    $_SESSION['usuario'] = [
        'id'        => (int) $usuario['idUsuario'],
        'nombre'    => $usuario['Nombre'],
        'correo'    => $usuario['Correo'],
        'telefono'  => $telefono,
        'tipoPiel'  => $tipoPiel,
        'direccion' => $direccion,
        'rol'       => $rolNormalizado,
    ];

    echo json_encode([
        'ok' => true,
        'mensaje' => '¡Bienvenid@ a Skiniverse!',
        'usuario' => [
            'id'        => (int) $usuario['idUsuario'],
            'nombre'    => $usuario['Nombre'],
            'email'     => $usuario['Correo'],
            'telefono'  => $telefono,
            'tipoPiel'  => $tipoPiel,
            'direccion' => $direccion,
            'rol'       => $rolNormalizado,
            'proveedor' => 'credenciales',
        ],
    ]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'mensaje' => 'Error del servidor: ' . $e->getMessage()]);
}