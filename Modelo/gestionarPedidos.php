<?php
header('Content-Type: application/json; charset=utf-8');
ini_set('display_errors', 0);
error_reporting(E_ALL);

require_once __DIR__ . '/../config/Conexion.php';

if (!isset($pdo) || !($pdo instanceof PDO)) {
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'mensaje' => 'No se encontró la conexión $pdo en config/Conexion.php.'
    ]);
    exit;
}

$accion = $_GET['accion'] ?? $_POST['accion'] ?? 'listar';
$vista  = 'admin'; // Panel principal de administrador

try {
    if ($accion === 'listar') {
        $buscar = trim($_GET['buscar'] ?? '');
        $estado = trim($_GET['estado'] ?? 'Todos');

        $sql = "SELECT IdPedido, IdUsuario, Total, Estado, FechaPedido
                FROM pedidos
                WHERE 1=1";
        $params = [];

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
        $pedidos = $stmt->fetchAll(PDO::FETCH_ASSOC);

        $sqlStats = "SELECT
                        COUNT(*) AS totalPedidos,
                        COALESCE(SUM(Total), 0) AS montoTotal,
                        SUM(CASE WHEN Estado = 'Completado' THEN 1 ELSE 0 END) AS completados,
                        SUM(CASE WHEN Estado IN ('En proceso', 'Pendiente') THEN 1 ELSE 0 END) AS enProceso,
                        SUM(CASE WHEN Estado = 'Cancelado' THEN 1 ELSE 0 END) AS cancelados
                     FROM pedidos";

        $stmtStats = $pdo->query($sqlStats);
        $stats = $stmtStats->fetch(PDO::FETCH_ASSOC) ?: [
            'totalPedidos' => 0,
            'montoTotal' => 0,
            'completados' => 0,
            'enProceso' => 0,
            'cancelados' => 0
        ];

        echo json_encode([
            'ok' => true,
            'vista' => $vista,
            'pedidos' => $pedidos,
            'stats' => $stats
        ]);
        exit;
    }

    if ($accion === 'actualizarEstado') {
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
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'mensaje' => 'Error en base de datos: ' . $e->getMessage()
    ]);
}