// Enviamos al usuario a la página de inicio de sesión de Google para obtener el código de autorización

<?php
session_start();

$clientId = "954896025303-bj9atg3e6d5qrpjpe5ig702b9t2rou7m.apps.googleusercontent.com";
$redirectUri = "http://localhost/Skiniverse-Original/Proyecto-Skiniverse-Original/Modelo/googleCallback.php";

$state = bin2hex(random_bytes(16));
$_SESSION['oauth2_state'] = $state;

$params = [
    'client_id'     => $clientId,
    'redirect_uri'  => $redirectUri,
    'response_type' => 'code',
    'scope'         => 'openid email profile',
    'state'         => $state,
    'prompt'        => 'select_account'
];

$authUrl = "https://accounts.google.com/o/oauth2/v2/auth?" . http_build_query($params);
header("Location: " . $authUrl);
exit;