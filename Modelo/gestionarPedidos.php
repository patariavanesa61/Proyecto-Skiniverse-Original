<?php
header('Content-Type: application/json; charset=utf-8');
mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

require_once __DIR__ . '/PedidoModelo.php';

try {
    $host = "127.0.0.1";
    $user = "root";
    $pass = "";
    $db   = "skiniverse";

    $conn = new mysqli($host, $user, $pass, $db);
    $conn->set_charset("utf8mb4");

    $modelo = new PedidoModelo($conn);

    $accion = $_GET['accion'] ?? $_POST['accion'] ?? 'listar';
    $buscar = trim($_GET['buscar'] ?? $_POST['buscar'] ?? '');
    $estado = trim($_GET['estado'] ?? $_POST['estado'] ?? 'Todos');

    if ($accion === 'actualizar_estado' || $accion === 'cambiar_estado' || $accion === 'actualizarEstado') {
        $input = json_decode(file_get_contents("php://input"), true);
        if (!is_array($input)) {
            $input = $_POST;
        }
        $idPedido    = intval($input['idPedido'] ?? $input['IdPedido'] ?? 0);
        $nuevoEstado = trim($input['estado'] ?? $input['Estado'] ?? '');

        if ($idPedido <= 0 || $nuevoEstado === '') {
            http_response_code(400);
            echo json_encode([
                "ok" => false,
                "error" => "Datos incompletos para actualizar el estado",
                "mensaje" => "Datos incompletos para actualizar el estado"
            ]);
            $conn->close();
            exit;
        }

        $actualizado = $modelo->actualizarEstado($idPedido, $nuevoEstado);
        $conn->close();

        if (!$actualizado) {
            http_response_code(400);
            echo json_encode([
                "ok" => false,
                "error" => "Estado no válido o no se pudo actualizar",
                "mensaje" => "Estado no válido o no se pudo actualizar"
            ]);
            exit;
        }

        echo json_encode([
            "ok" => true,
            "idPedido" => $idPedido,
            "estado" => $nuevoEstado
        ]);
        exit;
    }

    $pedidos = $modelo->listarPedidos($buscar, $estado);
    $stats   = $modelo->obtenerEstadisticas();
    $conn->close();

    echo json_encode([
        "ok" => true,
        "vista" => "admin",
        "total" => count($pedidos),
        "totalPedidos" => $stats['totalPedidos'],
        "pedidos" => $pedidos,
        "data" => $pedidos,
        "stats" => $stats
    ]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        "ok" => false,
        "error" => "Error en servidor/BD: " . $e->getMessage(),
        "mensaje" => "Error en servidor/BD: " . $e->getMessage()
    ]);
}