<?php
session_start();
require_once __DIR__ . "/conexion.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    header("Location: ../Vistas/Registro.php");
    exit;
}

$nombre = trim($_POST["nombre"] ?? "");
$correo = trim($_POST["correo"] ?? "");
$password = $_POST["password"] ?? "";
$confirm_password = $_POST["confirm_password"] ?? "";

// Validación de campos vacios y formato de correo electronico
if ($nombre === "" || $correo === "" || $password === "" || $confirm_password === "") {
    $_SESSION["registro_error"] = "Por favor completa todos los campos.";
    header("Location: ../Vistas/Registro.php");
    exit;
}

if (!filter_var($correo, FILTER_VALIDATE_EMAIL)) {
    $_SESSION["registro_error"] = "Ingresa un correo electrónico válido.";
    header("Location: ../Vistas/Registro.php");
    exit;
}

if (strlen($password) < 6) {
    $_SESSION["registro_error"] = "La contraseña debe tener al menos 6 caracteres.";
    header("Location: ../Vistas/Registro.php");
    exit;
}

if ($password !== $confirm_password) {
    $_SESSION["registro_error"] = "Las contraseñas no coinciden.";
    header("Location: ../Vistas/Registro.php");
    exit;
}

try {
    // Verificar si el correo ya existe
    $stmtCheck = $pdo->prepare("SELECT idUsuario FROM usuarios WHERE Correo = :correo LIMIT 1");
    $stmtCheck->execute([":correo" => $correo]);

    if ($stmtCheck->fetch()) {
        $_SESSION["registro_error"] = "Este correo electrónico ya está registrado.";
        header("Location: ../Vistas/Registro.php");
        exit;
    }

    // Encriptar contraseña y guardar usuario
    $passwordHash = password_hash($password, PASSWORD_DEFAULT);
    $rol = "usuario";

    $stmtInsert = $pdo->prepare("
        INSERT INTO usuarios (Correo, Contraseña, Rol, FechaDeRegistro)
        VALUES (:correo, :contrasena, :rol, NOW())
    ");

    $stmtInsert->execute([
        ":correo" => $correo,
        ":contrasena" => $passwordHash,
        ":rol" => $rol
    ]);

    $_SESSION["registro_exito"] = "¡Cuenta creada con éxito! Ya puedes iniciar sesión.";
    header("Location: ../Vistas/Login.html");
    exit;

} catch (PDOException $e) {
    $_SESSION["registro_error"] = "Error al registrar el usuario: " . $e->getMessage();
    header("Location: ../Vistas/Registro.php");
    exit;
}