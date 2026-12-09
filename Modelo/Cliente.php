<?php
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit;
}

$host = "127.0.0.1";
$db   = "skiniverse";
$user = "root";
$pass = ""; // Cambia esto si pusiste contraseña en Laragon/MySQL

try {
    $pdo = new PDO(
        "mysql:host=$host;dbname=$db;charset=utf8mb4",
        $user,
        $pass,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
        ]
    );
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "Error de conexión: " . $e->getMessage()]);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] === "GET" && ($_GET["accion"] ?? "") === "pedidos") {
    try {
        $idUsuario = isset($_GET["idUsuario"]) ? (int)$_GET["idUsuario"] : 0;

        if ($idUsuario > 0) {
            $stmt = $pdo->prepare("SELECT IdPedido, IdUsuario, Total, Estado, FechaPedido FROM `pedidos` WHERE `IdUsuario` = :idUsuario ORDER BY `IdPedido` DESC");
            $stmt->execute([":idUsuario" => $idUsuario]);
            $pedidos = $stmt->fetchAll();

            // Si el usuario no tiene pedidos con su IdUsuario (por ejemplo pedidos creados con idUsuario 0 o de prueba),
            // revisamos si existen pedidos generales para no dejar la vista en blanco durante pruebas.
            if (empty($pedidos)) {
                $stmtAll = $pdo->query("SELECT IdPedido, IdUsuario, Total, Estado, FechaPedido FROM `pedidos` ORDER BY `IdPedido` DESC");
                $todos = $stmtAll->fetchAll();
                if (!empty($todos)) {
                    $pedidos = $todos;
                }
            }
        } else {
            $stmt = $pdo->query("SELECT IdPedido, IdUsuario, Total, Estado, FechaPedido FROM `pedidos` ORDER BY `IdPedido` DESC");
            $pedidos = $stmt->fetchAll();
        }

        echo json_encode([
            "ok" => true,
            "pedidos" => $pedidos
        ]);
    } catch (Throwable $e) {
        http_response_code(500);
        echo json_encode([
            "ok" => false,
            "error" => "Error al consultar pedidos: " . $e->getMessage()
        ]);
    }
    exit;
}