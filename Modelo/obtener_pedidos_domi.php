<?php
header('Content-Type: application/json; charset=utf-8');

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

$sql = "SELECT 
            IdPedido,
            IdUsuario,
            Total,
            DireccionEntrega,
            Estado,
            FechaPedido
        FROM `pedidos`
        WHERE Estado != 'Entregado'
        ORDER BY IdPedido DESC";

$resultado = $conn->query($sql);
$pedidos = [];

if ($resultado) {
    while ($fila = $resultado->fetch_assoc()) {
        $fila['ClienteNombre'] = "Usuario #" . $fila['IdUsuario'];
        $pedidos[] = $fila;
    }
}

echo json_encode(["ok" => true, "pedidos" => $pedidos]);
$conn->close();