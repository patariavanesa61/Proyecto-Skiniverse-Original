<?php
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['ok' => false, 'mensaje' => 'Método no permitido.']);
    exit;
}

$nombre    = trim($_POST['nombre'] ?? '');
$correo    = trim($_POST['correo'] ?? '');
$password  = $_POST['password'] ?? '';
$confirmar = $_POST['confirmar'] ?? '';

if ($nombre === '' || !filter_var($correo, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['ok' => false, 'mensaje' => 'Datos inválidos.']);
    exit;
}
if (strlen($password) < 6) {
    echo json_encode(['ok' => false, 'mensaje' => 'La contraseña debe tener mínimo 6 caracteres.']);
    exit;
}
if ($password !== $confirmar) {
    echo json_encode(['ok' => false, 'mensaje' => 'Las contraseñas no coinciden.']);
    exit;
}

try {
    $pdo = new PDO(
        "mysql:host=localhost;dbname=skiniverse;charset=utf8mb4",
        "root",
        "",
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
    );

    $existe = $pdo->prepare("SELECT idUsuario FROM usuarios WHERE Correo = ?");
    $existe->execute([$correo]);
    if ($existe->fetch()) {
        echo json_encode(['ok' => false, 'mensaje' => 'Ese correo ya está registrado.']);
        exit;
    }

    $stmt = $pdo->prepare(
        "INSERT INTO usuarios (Nombre, Correo, `Contraseña`, Rol, FechaDeRegistro)
         VALUES (?, ?, ?, 'cliente', NOW())"
    );
    $stmt->execute([$nombre, $correo, password_hash($password, PASSWORD_DEFAULT)]);

    echo json_encode(['ok' => true, 'mensaje' => '¡Cuenta creada con éxito!']);
} catch (Exception $e) {
    echo json_encode(['ok' => false, 'mensaje' => 'Error: ' . $e->getMessage()]);
}