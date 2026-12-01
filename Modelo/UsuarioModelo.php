<?php
declare(strict_types=1);

namespace Skiniverse\Modelo;

use PDO;

class UsuarioModelo
{
    private PDO $db;
    private string $tabla = "usuarios";

    // Ajusta estos nombres si en tu tabla `usuarios` tienen otro nombre exacto:
    private string $colId = "id";
    private string $colNombre = "nombre";
    private string $colCorreo = "correo";
    private string $colPassword = "password";
    private string $colProveedor = "proveedor";
    private string $colGoogleId = "google_id";

    public function __construct(Conexion $conexion)
    {
        $this->db = $conexion->obtenerConexion();
    }

    public function autenticarCredenciales(string $correo, string $password): ?array
    {
        $sql = "SELECT {$this->colId} AS id,
                       {$this->colNombre} AS nombre,
                       {$this->colCorreo} AS correo,
                       {$this->colPassword} AS password
                FROM {$this->tabla}
                WHERE {$this->colCorreo} = :correo
                LIMIT 1";

        $stmt = $this->db->prepare($sql);
        $stmt->execute(["correo" => $correo]);
        $usuario = $stmt->fetch();

        if (!$usuario || empty($usuario["password"])) {
            return null;
        }

        if (!password_verify($password, (string) $usuario["password"])) {
            return null;
        }

        unset($usuario["password"]);
        $usuario["proveedor"] = "credenciales";
        return $usuario;
    }

    public function autenticarConGoogle(string $correo, string $nombre, string $googleId): array
    {
        $sql = "SELECT {$this->colId} AS id,
                       {$this->colNombre} AS nombre,
                       {$this->colCorreo} AS correo,
                       {$this->colProveedor} AS proveedor,
                       {$this->colGoogleId} AS google_id
                FROM {$this->tabla}
                WHERE {$this->colCorreo} = :correo OR {$this->colGoogleId} = :google_id
                LIMIT 1";

        $stmt = $this->db->prepare($sql);
        $stmt->execute([
            "correo" => $correo,
            "google_id" => $googleId,
        ]);
        $usuario = $stmt->fetch();

        if ($usuario) {
            if (empty($usuario["google_id"])) {
                $sqlUpdate = "UPDATE {$this->tabla}
                              SET {$this->colGoogleId} = :google_id,
                                  {$this->colProveedor} = 'google'
                              WHERE {$this->colId} = :id";
                $update = $this->db->prepare($sqlUpdate);
                $update->execute([
                    "google_id" => $googleId,
                    "id" => $usuario["id"],
                ]);
                $usuario["google_id"] = $googleId;
                $usuario["proveedor"] = "google";
            }
            return $usuario;
        }

        $sqlInsert = "INSERT INTO {$this->tabla}
                          ({$this->colNombre}, {$this->colCorreo}, {$this->colPassword}, {$this->colProveedor}, {$this->colGoogleId})
                      VALUES
                          (:nombre, :correo, NULL, 'google', :google_id)";

        $insert = $this->db->prepare($sqlInsert);
        $insert->execute([
            "nombre" => $nombre,
            "correo" => $correo,
            "google_id" => $googleId,
        ]);

        return [
            "id" => (int) $this->db->lastInsertId(),
            "nombre" => $nombre,
            "correo" => $correo,
            "proveedor" => "google",
            "google_id" => $googleId,
        ];
    }
}