<?php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../config/Conexion.php';

$accion = $_GET['accion'] ?? $_POST['accion'] ?? 'listar';
$vista  = $_GET['vista'] ?? $_POST['vista'] ?? 'admin'; // 'admin' o 'usuario'

try {
    if ($accion === 'listar') {
        $buscar = trim($_GET['buscar'] ?? '');
        $estado = trim($_GET['estado'] ?? 'Todos');
        $idUsuario = isset($_GET['idUsuario']) && $_GET['idUsuario'] !== '' ? (int)$_GET['idUsuario'] : null;

        $sql = "SELECT IdPedido, IdUsuario, Total, Estado, FechaPedido
                FROM pedidos
                WHERE 1=1";
        $params = [];

        // Si es vista de usuario, solo muestra los pedidos de ese IdUsuario
        if ($vista === 'usuario') {
            if ($idUsuario === null) {
                echo json_encode([
                    'ok' => false,
                    'mensaje' => 'Falta el IdUsuario para mostrar los pedidos del cliente.'
                ]);
                exit;
            }
            $sql .= " AND IdUsuario = :idUsuario";
            $params[':idUsuario'] = $idUsuario;
        } elseif ($idUsuario !== null) {
            // En vista admin, si se filtra por un IdUsuario específico
            $sql .= " AND IdUsuario = :idUsuario";
            $params[':idUsuario'] = $idUsuario;
        }

        if ($buscar !== '') {
            $sql .= " AND (CAST(IdPedido AS CHAR) LIKE :buscar OR CAST(IdUsuario AS CHAR) LIKE :buscar)";
            $params[':buscar'] = '%' . $buscar . '%';
        }

        if ($estado !== '' && $estado !== 'Todos') {
            $sql .= " AND Estado = :estado";
            $params[':estado'] = $estado;
        }

        $sql .= " ORDER BY FechaPedido DESC, IdPedido DESC";

        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $pedidos = $stmt->fetchAll();

        // Estadísticas según la misma regla (todos si es admin, solo suyos si es usuario)
        $sqlStats = "SELECT
                        COUNT(*) AS totalPedidos,
                        COALESCE(SUM(Total), 0) AS montoTotal,
                        SUM(CASE WHEN Estado = 'Pendiente' THEN 1 ELSE 0 END) AS pendientes,
                        SUM(CASE WHEN Estado = 'Completado' THEN 1 ELSE 0 END) AS completados
                     FROM pedidos";
        $paramsStats = [];

        if ($vista === 'usuario' && $idUsuario !== null) {
            $sqlStats .= " WHERE IdUsuario = :idUsuario";
            $paramsStats[':idUsuario'] = $idUsuario;
        }

        $stmtStats = $pdo->prepare($sqlStats);
        $stmtStats->execute($paramsStats);
        $stats = $stmtStats->fetch();

        echo json_encode([
            'ok' => true,
            'vista' => $vista,
            'pedidos' => $pedidos,
            'stats' => $stats
        ]);
        exit;
    }

    if ($accion === 'actualizarEstado') {
        if ($vista !== 'admin') {
            http_response_code(403);
            echo json_encode([
                'ok' => false,
                'mensaje' => 'Solo el administrador puede cambiar el estado de un pedido.'
            ]);
            exit;
        }

        $idPedido = isset($_POST['idPedido']) ? (int)$_POST['idPedido'] : 0;
        $nuevoEstado = trim($_POST['estado'] ?? '');
        $estadosPermitidos = ['Pendiente', 'En proceso', 'Completado', 'Cancelado'];

        if ($idPedido <= 0 || !in_array($nuevoEstado, $estadosPermitidos, true)) {
            echo json_encode([
                'ok' => false,
                'mensaje' => 'Datos inválidos para actualizar el estado.'
            ]);
            exit;
        }

        $stmt = $pdo->prepare("UPDATE pedidos SET Estado = :estado WHERE IdPedido = :idPedido");
        $stmt->execute([
            ':estado' => $nuevoEstado,
            ':idPedido' => $idPedido
        ]);

        echo json_encode([
            'ok' => true,
            'mensaje' => 'Estado actualizado correctamente.'
        ]);
        exit;
    }

    echo json_encode([
        'ok' => false,
        'mensaje' => 'Acción no reconocida.'
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'mensaje' => 'Error en base de datos: ' . $e->getMessage()
    ]);
}