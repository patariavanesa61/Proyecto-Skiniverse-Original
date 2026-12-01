<?php
declare(strict_types=1);

namespace Skiniverse\Modelo;

use PDO;
use PDOException;
use RuntimeException;

class Conexion
{
    private string $host;
    private string $dbName;
    private string $usuario;
    private string $password;
    private string $charset;
    private ?PDO $pdo = null;

    public function __construct(
        string $host = "localhost",
        string $dbName = "skiniverse",
        string $usuario = "root",
        string $password = "",
        string $charset = "utf8mb4"
    ) {
        $this->host = $host;
        $this->dbName = $dbName;
        $this->usuario = $usuario;
        $this->password = $password;
        $this->charset = $charset;
    }

    public function obtenerConexion(): PDO
    {
        if ($this->pdo instanceof PDO) {
            return $this->pdo;
        }

        $dsn = "mysql:host={$this->host};dbname={$this->dbName};charset={$this->charset}";
        $opciones = [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ];

        try {
            $this->pdo = new PDO($dsn, $this->usuario, $this->password, $opciones);
            return $this->pdo;
        } catch (PDOException $e) {
            throw new RuntimeException("Error al conectar con la base de datos skiniverse.", 0, $e);
        }
    }
}