<?php
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["ok" => false, "error" => "Método no permitido"]);
    exit;
}

$input = json_decode(file_get_contents("php://input"), true);
if (!is_array($input)) {
    $input = $_POST;
}

$direccion = trim($input['direccionEntrega'] ?? '');
$total = floatval($input['total'] ?? 0);
$idUsuario = intval($input['idUsuario'] ?? 0);

if ($direccion === '' || $total <= 0) {
    http_response_code(400);
    echo json_encode(["ok" => false, "error" => "Falta la dirección de entrega o el total es inválido"]);
    exit;
}

$host = "127.0.0.1";
$user = "root";
$pass = "";
$db   = "skiniverse";

$conn = new mysqli($host, $user, $pass, $db);
if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(["ok" => false, "error" => "Error de conexión a MySQL"]);
    exit;
}
$conn->set_charset("utf8mb4");

// Si no se envía idUsuario, toma el primero existente en usuarios; si no hay ninguno, crea uno básico
if ($idUsuario <= 0) {
    $resUser = $conn->query("SELECT `idUsuario` FROM `usuarios` ORDER BY `idUsuario` ASC LIMIT 1");
    if ($resUser && $rowUser = $resUser->fetch_assoc()) {
        $idUsuario = intval($rowUser['idUsuario']);
    } else {
        $correoDemo = "cliente.demo@skiniverse.local";
        $claveDemo = password_hash("123456", PASSWORD_DEFAULT);
        $stmtUser = $conn->prepare("INSERT INTO `usuarios` (`Correo`, `Contraseña`, `Rol`, `FechaDeRegistro`) VALUES (?, ?, 'Cliente', NOW())");
        $stmtUser->bind_param("ss", $correoDemo, $claveDemo);
        if (!$stmtUser->execute()) {
            http_response_code(500);
            echo json_encode(["ok" => false, "error" => "No se pudo crear usuario de prueba: " . $stmtUser->error]);
            $stmtUser->close();
            $conn->close();
            exit;
        }
        $idUsuario = $conn->insert_id;
        $stmtUser->close();
    }
}

$estadoInicial = "Pendiente";
$stmt = $conn->prepare("INSERT INTO `pedidos` (`IdUsuario`, `Total`, `DireccionEntrega`, `Estado`, `FechaPedido`) VALUES (?, ?, ?, ?, NOW())");
if (!$stmt) {
    http_response_code(500);
    echo json_encode(["ok" => false, "error" => "Error al preparar consulta: " . $conn->error]);
    $conn->close();
    exit;
}

$stmt->bind_param("idss", $idUsuario, $total, $direccion, $estadoInicial);

if ($stmt->execute()) {
    $idPedido = $conn->insert_id;
    echo json_encode([
        "ok" => true,
        "idPedido" => $idPedido,
        "idUsuario" => $idUsuario,
        "estado" => $estadoInicial
    ]);
} else {
    http_response_code(500);
    echo json_encode(["ok" => false, "error" => "Error al guardar el pedido: " . $stmt->error]);
}

$stmt->close();
$conn->close();