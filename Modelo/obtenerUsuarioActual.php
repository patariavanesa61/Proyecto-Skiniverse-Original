<?php
declare(strict_types=1);
session_start();
header('Content-Type: application/json; charset=utf-8');

$usuarioSesion = $_SESSION['usuario'] ?? null;

$id     = $usuarioSesion['id']     ?? $_SESSION['idUsuario'] ?? $_SESSION['id']     ?? null;
$nombre = $usuarioSesion['nombre'] ?? $_SESSION['Nombre']    ?? $_SESSION['nombre'] ?? null;
$correo = $usuarioSesion['correo'] ?? $_SESSION['Correo']    ?? $_SESSION['correo'] ?? null;
$rol    = $usuarioSesion['rol']    ?? $_SESSION['Rol']       ?? $_SESSION['rol']    ?? 'cliente';

if (!$id && !$correo && !$nombre) {
    echo json_encode(["ok" => false]);
    exit;
}

echo json_encode([
    "ok"     => true,
    "id"     => $id,
    "name"   => $nombre ?: "Usuario",
    "nombre" => $nombre ?: "Usuario",
    "email"  => $correo ?: "",
    "rol"    => $rol
]);