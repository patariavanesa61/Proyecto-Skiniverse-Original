<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
session_start();

require_once __DIR__ . '/../config/Conexion.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['ok' => false, 'mensaje' => 'Método no permitido.']);
    exit;
}

$nombre    = trim($_POST['nombre'] ?? '');
$correo    = trim($_POST['correo'] ?? '');
$password  = $_POST['password'] ?? '';
$confirmar = $_POST['confirmar'] ?? '';
$telefono  = trim($_POST['telefono'] ?? '');
$tipoPiel  = trim($_POST['tipoPiel'] ?? '');
$direccion = trim($_POST['direccion'] ?? '');

if (
    $nombre === '' ||
    $correo === '' ||
    $password === '' ||
    $telefono === '' ||
    $tipoPiel === '' ||
    $direccion === ''
) {
    echo json_encode(['ok' => false, 'mensaje' => 'Todos los campos son obligatorios.']);
    exit;
}

if (!filter_var($correo, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['ok' => false, 'mensaje' => 'Ingresa un correo electrónico válido.']);
    exit;
}

if (mb_strlen($password) < 6) {
    echo json_encode(['ok' => false, 'mensaje' => 'La contraseña debe tener al menos 6 caracteres.']);
    exit;
}

if ($confirmar !== '' && $password !== $confirmar) {
    echo json_encode(['ok' => false, 'mensaje' => 'Las contraseñas no coinciden.']);
    exit;
}

try {
    $conexion = new Conexion();
    $pdo = $conexion->conectar();
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    // Verificar si el correo ya existe
    $stmtCheck = $pdo->prepare("SELECT idUsuario FROM usuarios WHERE Correo = ? LIMIT 1");
    $stmtCheck->execute([$correo]);

    if ($stmtCheck->fetch(PDO::FETCH_ASSOC)) {
        echo json_encode(['ok' => false, 'mensaje' => 'Este correo electrónico ya está registrado.']);
        exit;
    }

    $hash = password_hash($password, PASSWORD_DEFAULT);
    $rol  = 'cliente';

    $stmt = $pdo->prepare(
        "INSERT INTO usuarios (Nombre, `Contraseña`, Telefono, TipoPiel, Direccion, Correo, Rol, FechaDeRegistro)
         VALUES (?, ?, ?, ?, ?, ?, ?, NOW())"
    );

    $stmt->execute([
        $nombre,
        $hash,
        $telefono,
        $tipoPiel,
        $direccion,
        $correo,
        $rol
    ]);

    echo json_encode([
        'ok' => true,
        'mensaje' => '¡Cuenta creada con éxito! Redirigiendo al inicio de sesión...',
        'idUsuario' => (int) $pdo->lastInsertId()
    ]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'mensaje' => 'Error al guardar en la base de datos: ' . $e->getMessage()
    ]);
}