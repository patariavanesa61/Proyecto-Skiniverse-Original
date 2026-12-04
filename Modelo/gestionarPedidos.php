<?php
header('Content-Type: application/json; charset=utf-8');
mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

try {
    $host = "127.0.0.1";
    $user = "root";
    $pass = "";
    $db   = "skiniverse";

    $conn = new mysqli($host, $user, $pass, $db);
    $conn->set_charset("utf8mb4");

    $accion = $_GET['accion'] ?? $_POST['accion'] ?? 'listar';
    $buscar = trim($_GET['buscar'] ?? $_POST['buscar'] ?? '');
    $estado = trim($_GET['estado'] ?? $_POST['estado'] ?? '');

    if ($accion === 'actualizar_estado' || $accion === 'cambiar_estado') {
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
            exit;
        }

        $stmtUpd = $conn->prepare("UPDATE `pedidos` SET `Estado` = ? WHERE `IdPedido` = ?");
        $stmtUpd->bind_param("si", $nuevoEstado, $idPedido);
        $stmtUpd->execute();
        $stmtUpd->close();
        $conn->close();

        echo json_encode([
            "ok" => true,
            "idPedido" => $idPedido,
            "estado" => $nuevoEstado
        ]);
        exit;
    }

    $sql = "SELECT
                p.`IdPedido`,
                p.`IdPedido` AS `idPedido`,
                p.`IdUsuario`,
                p.`IdUsuario` AS `idUsuario`,
                COALESCE(u.`Correo`, 'Cliente') AS `Cliente`,
                COALESCE(u.`Correo`, 'Cliente') AS `cliente`,
                p.`Total`,
                p.`Total` AS `total`,
                p.`DireccionEntrega`,
                p.`DireccionEntrega` AS `direccionEntrega`,
                p.`Estado`,
                p.`Estado` AS `estado`,
                p.`FechaPedido`,
                p.`FechaPedido` AS `fechaPedido`
            FROM `pedidos` p
            LEFT JOIN `usuarios` u ON u.`idUsuario` = p.`IdUsuario`
            WHERE 1=1";

    $types  = "";
    $params = [];

    if ($estado !== '' && strtolower($estado) !== 'todos' && strtolower($estado) !== 'todos los estados') {
        $sql .= " AND p.`Estado` = ?";
        $types .= "s";
        $params[] = $estado;
    }

    if ($buscar !== '') {
        $sql .= " AND (CAST(p.`IdPedido` AS CHAR) LIKE ? OR COALESCE(u.`Correo`, '') LIKE ? OR COALESCE(p.`DireccionEntrega`, '') LIKE ?)";
        $types .= "sss";
        $like = "%" . $buscar . "%";
        $params[] = $like;
        $params[] = $like;
        $params[] = $like;
    }

    $sql .= " ORDER BY p.`IdPedido` DESC";

    $stmt = $conn->prepare($sql);
    if (!empty($params)) {
        $stmt->bind_param($types, ...$params);
    }
    $stmt->execute();
    $result = $stmt->get_result();

    $pedidos = [];
    while ($row = $result->fetch_assoc()) {
        $pedidos[] = $row;
    }

    $stmt->close();
    $conn->close();

    echo json_encode([
        "ok" => true,
        "total" => count($pedidos),
        "totalPedidos" => count($pedidos),
        "pedidos" => $pedidos,
        "data" => $pedidos
    ]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        "ok" => false,
        "error" => "Error en servidor/BD: " . $e->getMessage(),
        "mensaje" => "Error en servidor/BD: " . $e->getMessage()
    ]);
}