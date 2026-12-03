<?php
declare(strict_types=1);

namespace Skiniverse\Modelo;

use Conexion;
use PDO;

class UsuarioModelo
{
    private PDO $db;
    private string $tabla = "usuarios";

    private string $colId = "idUsuario";
    private string $colNombre = "Nombre";
    private string $colCorreo = "Correo";
    private string $colPassword = "Contraseña";
    private string $colRol = "Rol";

    public function __construct(?Conexion $conexion = null)
    {
        $conn = $conexion ?? new Conexion();
        $this->db = $conn->conectar();
    }

    public function autenticarCredenciales(string $correo, string $password): ?array
    {
        $sql = "SELECT {$this->colId} AS id,
                       {$this->colNombre} AS nombre,
                       {$this->colCorreo} AS correo,
                       `{$this->colPassword}` AS password_hash,
                       {$this->colRol} AS rol
                FROM {$this->tabla}
                WHERE {$this->colCorreo} = :correo
                LIMIT 1";

        $stmt = $this->db->prepare($sql);
        $stmt->execute(["correo" => trim($correo)]);
        $usuario = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$usuario || empty($usuario["password_hash"])) {
            return null;
        }

        if (!password_verify($password, (string) $usuario["password_hash"])) {
            return null;
        }

        unset($usuario["password_hash"]);
        $usuario["id"] = (int) $usuario["id"];
        $usuario["proveedor"] = "credenciales";
        return $usuario;
    }
}