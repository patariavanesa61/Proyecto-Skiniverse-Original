<?php
require_once __DIR__ . '/../config/Conexion.php';

class ProductoModelo {
    private $db;

    public function __construct() {
        $conexion = new Conexion();
        $this->db = $conexion->conectar();
    }

    public function listar($genero = 'todos') {
        $sql = "SELECT id, imagen, nombre, genero, categoria, tipo_piel, precio, stock FROM productos WHERE 1=1";
        $params = [];

        if ($genero !== 'todos' && in_array($genero, ['hombre', 'mujer'], true)) {
            $sql .= " AND genero = :genero";
            $params[':genero'] = $genero;
        }

        $sql .= " ORDER BY id DESC";

        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function crear($datos) {
        $sql = "INSERT INTO productos (imagen, nombre, genero, categoria, tipo_piel, precio, stock)
                VALUES (:imagen, :nombre, :genero, :categoria, :tipo_piel, :precio, :stock)";
        $stmt = $this->db->prepare($sql);
        return $stmt->execute([
            ':imagen'    => $datos['imagen'] ?? '',
            ':nombre'    => $datos['nombre'],
            ':genero'    => $datos['genero'],
            ':categoria' => $datos['categoria'],
            ':tipo_piel' => $datos['tipoPiel'] ?? ($datos['tipo_piel'] ?? ''),
            ':precio'    => $datos['precio'],
            ':stock'     => $datos['stock']
        ]);
    }

    public function actualizar($id, $datos) {
        $sql = "UPDATE productos
                SET imagen = :imagen,
                    nombre = :nombre,
                    genero = :genero,
                    categoria = :categoria,
                    tipo_piel = :tipo_piel,
                    precio = :precio,
                    stock = :stock
                WHERE id = :id";
        $stmt = $this->db->prepare($sql);
        return $stmt->execute([
            ':id'        => $id,
            ':imagen'    => $datos['imagen'] ?? '',
            ':nombre'    => $datos['nombre'],
            ':genero'    => $datos['genero'],
            ':categoria' => $datos['categoria'],
            ':tipo_piel' => $datos['tipoPiel'] ?? ($datos['tipo_piel'] ?? ''),
            ':precio'    => $datos['precio'],
            ':stock'     => $datos['stock']
        ]);
    }

    public function eliminar($id) {
        $sql = "DELETE FROM productos WHERE id = :id";
        $stmt = $this->db->prepare($sql);
        return $stmt->execute([':id' => $id]);
    }

    public function manejarPeticion() {
        if (php_sapi_name() === 'cli' || !isset($_SERVER['REQUEST_METHOD'])) {
            return;
        }

        header('Content-Type: application/json; charset=utf-8');
        $input = json_decode(file_get_contents('php://input'), true);
        $accion = $_GET['accion'] ?? $_POST['accion'] ?? ($input['accion'] ?? 'listar');

        try {
            switch ($accion) {
                case 'listar':
                    $genero = $_GET['genero'] ?? 'todos';
                    echo json_encode(['ok' => true, 'data' => $this->listar($genero)]);
                    break;

                case 'crear':
                    $datos = $input ?? $_POST;
                    echo json_encode(['ok' => $this->crear($datos)]);
                    break;

                case 'actualizar':
                    $datos = $input ?? $_POST;
                    $id = (int)($datos['id'] ?? 0);
                    echo json_encode(['ok' => $this->actualizar($id, $datos)]);
                    break;

                case 'eliminar':
                    $datos = $input ?? $_POST;
                    $id = (int)($datos['id'] ?? $_GET['id'] ?? 0);
                    echo json_encode(['ok' => $this->eliminar($id)]);
                    break;

                default:
                    echo json_encode(['ok' => false, 'mensaje' => 'Acción no válida']);
            }
        } catch (Throwable $e) {
            http_response_code(500);
            echo json_encode(['ok' => false, 'mensaje' => $e->getMessage()]);
        }
    }
}

$productoModelo = new ProductoModelo();
$productoModelo->manejarPeticion();