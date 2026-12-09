<?php
session_start();
header('Content-Type: application/json; charset=utf-8');

if (!isset($_SESSION['idUsuario']) && !isset($_SESSION['Correo']) && !isset($_SESSION['correo'])) {
    echo json_encode(["ok" => false]);
    exit;
}

echo json_encode([
    "ok" => true,
    "id" => $_SESSION['idUsuario'] ?? $_SESSION['id'] ?? 1,
    "name" => $_SESSION['Nombre'] ?? $_SESSION['nombre'] ?? "Usuario",
    "email" => $_SESSION['Correo'] ?? $_SESSION['correo'] ?? "",
    "rol" => $_SESSION['Rol'] ?? $_SESSION['rol'] ?? "cliente"
]);

