<?php
session_start();
require_once __DIR__ . '/../config/Conexion.php';

$conexion = new Conexion();
$pdo = $conexion->conectar();

$clientId = "954896025303-bj9atg3e6d5qrpjpe5ig702b9t2rou7m.apps.googleusercontent.com";
$clientSecret = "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";
$redirectUri = "http://localhost/Skiniverse-Original/Proyecto-Skiniverse-Original/Modelo/googleCallback.php";
if (
    !isset($_GET['code']) || !isset($_GET['state']) || !isset($_SESSION['oauth2_state']) || $_GET['state'] !== $_SESSION['oauth2_state']) {
    die("Error de validación en el inicio de sesión con Google.");
}
unset($_SESSION['oauth2_state']);

// 1. Intercambiar el código por token de acceso
$tokenUrl = "https://oauth2.googleapis.com/token";
$postData = [
    'code'          => $_GET['code'],
    'client_id'     => $clientId,
    'client_secret' => $clientSecret,
    'redirect_uri'  => $redirectUri,
    'grant_type'  => 'authorization_code'
];

$ch = curl_init($tokenUrl);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query($postData));
$tokenResponse = curl_exec($ch);
curl_close($ch);

$tokenData = json_decode($tokenResponse, true);
if (empty($tokenData['access_token'])) {
    die("No se pudo obtener el token de Google.");
}

// 2. Obtener correo y nombre del usuario en Google
$userInfoUrl = "https://www.googleapis.com/oauth2/v2/userinfo";
$ch = curl_init($userInfoUrl);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, ["Authorization: Bearer " . $tokenData['access_token']]);
$userInfoResponse = curl_exec($ch);
curl_close($ch);

$googleUser = json_decode($userInfoResponse, true);
$correo = $googleUser['email'] ?? '';
$nombre = $googleUser['name'] ?? 'Usuario Google';

if (empty($correo)) {
    die("Google no devolvió un correo válido.");
}

// 3. Buscar o registrar en la tabla usuarios de Skiniverse
$stmt = $pdo->prepare("SELECT idUsuario, Correo, Rol FROM usuarios WHERE Correo = :correo LIMIT 1");
$stmt->execute([':correo' => $correo]);
$usuario = $stmt->fetch();

if (!$usuario) {
    $nextIdStmt = $pdo->query("SELECT COALESCE(MAX(idUsuario), 0) + 1 AS siguiente_id FROM usuarios");
    $nextId = (int) $nextIdStmt->fetch()['siguiente_id'];

    $rolPorDefecto = "Cliente";
    $passHash = password_hash(bin2hex(random_bytes(16)), PASSWORD_DEFAULT);

    $insert = $pdo->prepare("
        INSERT INTO usuarios (idUsuario, Correo, Contraseña, Rol, FechaDeRegistro)
        VALUES (:id, :correo, :pass, :rol, NOW())
    ");
    $insert->execute([
        ':id'     => $nextId,
        ':correo' => $correo,
        ':pass'   => $passHash,
        ':rol'    => $rolPorDefecto
    ]);

    $idUsuario = $nextId;
    $rol = $rolPorDefecto;
} else {
    $idUsuario = $usuario['idUsuario'];
    $rol = $usuario['Rol'];
}

// 4. Guardar sesión y redirigir a la página principal
$_SESSION['idUsuario'] = $idUsuario;
$_SESSION['correo'] = $correo;
$_SESSION['nombre'] = $nombre;
$_SESSION['rol'] = $rol;

$rolUsuario = strtolower($_SESSION['rol'] ?? 'cliente');
if ($rolUsuario === 'admin') {
    header("Location: ../Vistas/AdminPedidos.html");
} else {
    header("Location: ../Vistas/Cliente.html");
}
exit;

// Validación de inicio de sesión con Google y registro en la base de datos Skiniverse