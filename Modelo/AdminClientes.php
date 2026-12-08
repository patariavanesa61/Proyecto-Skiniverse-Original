<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../config/Conexion.php';

try {
    $conexion = new Conexion();
    $pdo = $conexion->conectar();
    $accion = $_GET['accion'] ?? $_POST['accion'] ?? 'listar';

    if ($accion === 'listar') {
        $sql = "SELECT idUsuario, Nombre, Correo, Rol, FechaDeRegistro
                FROM usuarios
                WHERE LOWER(TRIM(Rol)) = 'cliente'
                ORDER BY idUsuario DESC";
        $stmt = $pdo->query($sql);
        $clientes = $stmt->fetchAll(PDO::FETCH_ASSOC);

        echo json_encode([
            'ok' => true,
            'clientes' => $clientes
        ]);
        exit;
    }

    if ($accion === 'crear') {
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            echo json_encode(['ok' => false, 'mensaje' => 'Método no permitido.']);
            exit;
        }

        $nombre = trim($_POST['nombre'] ?? '');
        $correo = trim($_POST['correo'] ?? '');
        $password = $_POST['password'] ?? '';
        $confirmar = $_POST['confirmar'] ?? '';

        if ($nombre === '' || !filter_var($correo, FILTER_VALIDATE_EMAIL)) {
            echo json_encode(['ok' => false, 'mensaje' => 'Ingresa un nombre válido y un correo electrónico correcto.']);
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

        $stmtExiste = $pdo->prepare("SELECT idUsuario FROM usuarios WHERE Correo = :correo LIMIT 1");
        $stmtExiste->execute(['correo' => $correo]);
        if ($stmtExiste->fetch()) {
            echo json_encode(['ok' => false, 'mensaje' => 'Ese correo electrónico ya está registrado.']);
            exit;
        }

        $stmtInsert = $pdo->prepare(
            "INSERT INTO usuarios (Nombre, Correo, `Contraseña`, Rol, FechaDeRegistro)
             VALUES (:nombre, :correo, :password, 'cliente', NOW())"
        );
        $stmtInsert->execute([
            'nombre' => $nombre,
            'correo' => $correo,
            'password' => password_hash($password, PASSWORD_DEFAULT)
        ]);

        echo json_encode([
            'ok' => true,
            'mensaje' => 'Cliente registrado con éxito.'
        ]);
        exit;
    }

    echo json_encode(['ok' => false, 'mensaje' => 'Acción no reconocida.']);
} catch (Throwable $e) {
    echo json_encode([
        'ok' => false,
        'mensaje' => 'Error en el servidor: ' . $e->getMessage()
    ]);
}