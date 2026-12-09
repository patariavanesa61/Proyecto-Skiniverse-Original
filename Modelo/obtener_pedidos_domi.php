<?php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../config/Conexion.php';

try {
    $conexion = new Conexion();
    $db = $conexion->conectar();

    // Revisamos qué columnas existen en la tabla `usuarios` para no fallar si el nombre varía
    $colsStmt = $db->query("SHOW COLUMNS FROM `usuarios`");
    $columnasUsuarios = array_map(fn($c) => strtolower($c['Field']), $colsStmt->fetchAll(PDO::FETCH_ASSOC));

    $pkUsuario = in_array('idusuario', $columnasUsuarios, true) ? 'IdUsuario'
               : (in_array('id', $columnasUsuarios, true) ? 'id' : null);

    $colNombre = in_array('nombre', $columnasUsuarios, true) ? 'Nombre'
               : (in_array('nombrecompleto', $columnasUsuarios, true) ? 'NombreCompleto' : null);

    $colDireccion = in_array('direccion', $columnasUsuarios, true) ? 'Direccion'
                  : (in_array('direccionentrega', $columnasUsuarios, true) ? 'DireccionEntrega'
                  : (in_array('direccion_envio', $columnasUsuarios, true) ? 'Direccion_Envio' : null));

    if ($pkUsuario) {
        $selNombre = $colNombre ? "u.`{$colNombre}`" : "NULL";
        $selDir    = $colDireccion ? "u.`{$colDireccion}`" : "NULL";

        $sql = "SELECT
                    p.IdPedido,
                    p.IdUsuario,
                    p.Total,
                    p.Estado,
                    p.FechaPedido,
                    {$selNombre} AS ClienteNombre,
                    {$selDir} AS DireccionEntrega
                FROM `pedidos` p
                LEFT JOIN `usuarios` u ON u.`{$pkUsuario}` = p.IdUsuario
                WHERE p.Estado != 'Entregado'
                ORDER BY p.IdPedido DESC";
    } else {
        $sql = "SELECT
                    IdPedido,
                    IdUsuario,
                    Total,
                    Estado,
                    FechaPedido,
                    NULL AS ClienteNombre,
                    NULL AS DireccionEntrega
                FROM `pedidos`
                WHERE Estado != 'Entregado'
                ORDER BY IdPedido DESC";
    }

    $stmt = $db->prepare($sql);
    $stmt->execute();
    $pedidos = $stmt->fetchAll(PDO::FETCH_ASSOC);

    foreach ($pedidos as &$fila) {
        if (empty($fila['ClienteNombre'])) {
            $fila['ClienteNombre'] = "Usuario #" . $fila['IdUsuario'];
        }
        if (empty($fila['DireccionEntrega'])) {
            $fila['DireccionEntrega'] = "Dirección por confirmar";
        }
    }
    unset($fila);

    echo json_encode(["ok" => true, "pedidos" => $pedidos]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        "ok" => false,
        "error" => "Error al consultar pedidos: " . $e->getMessage()
    ]);
}