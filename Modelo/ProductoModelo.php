<?php
require_once __DIR__ . '/../config/Conexion.php';

class ProductoModelo {
    private $db;

    public function __construct() {
        $conexion = new Conexion();
        $this->db = $conexion->conectar();
    }

    private function formatearFila(array $row): array {
        $precioLimpio = (float) preg_replace('/[^\d.]/', '', (string) ($row['PrecioRegular'] ?? '0'));
        $tipoPiel = $row['TipoPielRecomendada'] ?? '';
        $generoInferido = stripos($tipoPiel, 'hombre') !== false ? 'hombre' : 'mujer';

        return [
            'id'        => (int) ($row['IdProducto'] ?? 0),
            'imagen'    => $row['ImagenUrl'] ?? '',
            'nombre'    => $row['NombreProducto'] ?? '',
            'genero'    => $generoInferido,
            'categoria' => $row['Categoria'] ?? '',
            'tipoPiel'  => $tipoPiel,
            'activos'   => $row['Ingredientes Activos'] ?? '',
            'precio'    => $precioLimpio,
            'stock'     => (int) ($row['StockActual'] ?? 0)
        ];
    }

    public function listar($genero = 'todos') {
        $sql = "SELECT `IdProducto`, `NombreProducto`, `Categoria`, `TipoPielRecomendada`,
                       `Ingredientes Activos`, `PrecioRegular`, `StockActual`, `ImagenUrl`
                FROM `productos`
                ORDER BY `IdProducto` DESC";

        $stmt = $this->db->prepare($sql);
        $stmt->execute();
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

        $productos = array_map([$this, 'formatearFila'], $rows);

        if ($genero !== 'todos' && in_array(strtolower($genero), ['hombre', 'mujer'], true)) {
            $g = strtolower($genero);
            $productos = array_values(array_filter($productos, function ($p) use ($g) {
                return stripos($p['tipoPiel'], $g) !== false || $p['genero'] === $g;
            }));
        }

        return $productos;
    }

    public function crear($datos) {
        $tipoPiel = $datos['tipoPiel'] ?? ($datos['tipo_piel'] ?? '');
        if (!empty($datos['genero']) && stripos($tipoPiel, $datos['genero']) === false) {
            $generoFmt = ucfirst(strtolower($datos['genero']));
            $tipoPiel = $tipoPiel !== '' ? "{$tipoPiel} ({$generoFmt})" : $generoFmt;
        }

        $sql = "INSERT INTO `productos`
                    (`NombreProducto`, `Categoria`, `TipoPielRecomendada`, `Ingredientes Activos`, `PrecioRegular`, `StockActual`, `ImagenUrl`)
                VALUES
                    (:nombre, :categoria, :tipo_piel, :activos, :precio, :stock, :imagen)";

        $stmt = $this->db->prepare($sql);
        $ok = $stmt->execute([
            ':nombre'    => $datos['nombre'] ?? '',
            ':categoria' => $datos['categoria'] ?? '',
            ':tipo_piel' => $tipoPiel,
            ':activos'   => $datos['activos'] ?? ($datos['Ingredientes Activos'] ?? ''),
            ':precio'    => (string) ($datos['precio'] ?? '0'),
            ':stock'     => (int) ($datos['stock'] ?? 0),
            ':imagen'    => $datos['imagen'] ?? ''
        ]);

        return [
            'ok' => $ok,
            'id' => $ok ? (int) $this->db->lastInsertId() : null
        ];
    }

    public function actualizar($id, $datos) {
        $tipoPiel = $datos['tipoPiel'] ?? ($datos['tipo_piel'] ?? '');
        if (!empty($datos['genero']) && stripos($tipoPiel, $datos['genero']) === false) {
            $generoFmt = ucfirst(strtolower($datos['genero']));
            $tipoPiel = $tipoPiel !== '' ? "{$tipoPiel} ({$generoFmt})" : $generoFmt;
        }

        $sql = "UPDATE `productos`
                SET `NombreProducto` = :nombre,
                    `Categoria` = :categoria,
                    `TipoPielRecomendada` = :tipo_piel,
                    `Ingredientes Activos` = :activos,
                    `PrecioRegular` = :precio,
                    `StockActual` = :stock,
                    `ImagenUrl` = :imagen
                WHERE `IdProducto` = :id";

        $stmt = $this->db->prepare($sql);
        return $stmt->execute([
            ':id'        => $id,
            ':nombre'    => $datos['nombre'] ?? '',
            ':categoria' => $datos['categoria'] ?? '',
            ':tipo_piel' => $tipoPiel,
            ':activos'   => $datos['activos'] ?? ($datos['Ingredientes Activos'] ?? ''),
            ':precio'    => (string) ($datos['precio'] ?? '0'),
            ':stock'     => (int) ($datos['stock'] ?? 0),
            ':imagen'    => $datos['imagen'] ?? ''
        ]);
    }

    public function eliminar($id) {
        $sql = "DELETE FROM `productos` WHERE `IdProducto` = :id";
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
                    $lista = $this->listar($genero);
                    echo json_encode([
                        'ok'   => true,
                        'data' => $lista,
                        'items'=> $lista
                    ]);
                    break;

                case 'crear':
                    $datos = $input ?? $_POST;
                    $res = $this->crear($datos);
                    echo json_encode($res);
                    break;

                case 'actualizar':
                    $datos = $input ?? $_POST;
                    $id = (int) ($datos['id'] ?? 0);
                    $ok = $this->actualizar($id, $datos);
                    echo json_encode(['ok' => $ok, 'id' => $id]);
                    break;

                case 'eliminar':
                    $datos = $input ?? $_POST;
                    $id = (int) ($datos['id'] ?? $_GET['id'] ?? 0);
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
```[cite: 10]

### Pequeño ajuste en tu `AdminProductos.js`
Como tu `ProductoModelo.php` ahora responde `{'ok': true, 'data': [...]}` al listar, asegúrate de leer `data.data` (o `Array.isArray(data) ? data : data.data`) en `sincronizarConModelo`:

```javascript
const resp = await fetch(url, opciones);
if (!resp.ok) return null;
const json = await resp.json();
return Array.isArray(json) ? json : (json.data || null);