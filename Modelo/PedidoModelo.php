<?php
class PedidoModelo
{
    private object $db;

    public function __construct(object $db)
    {
        $this->db = $db;
    }

    public function listarPedidos(string $buscar = '', string $estado = 'Todos'): array
    {
        $sql = "SELECT
                    p.`IdPedido`,
                    p.`IdPedido` AS `idPedido`,
                    p.`IdUsuario`,
                    p.`IdUsuario` AS `idUsuario`,
                    COALESCE(u.`Nombre`, u.`Correo`, CONCAT('Cliente #', p.`IdUsuario`)) AS `Cliente`,
                    COALESCE(u.`Nombre`, u.`Correo`, CONCAT('Cliente #', p.`IdUsuario`)) AS `cliente`,
                    p.`Total`,
                    p.`Total` AS `total`,
                    p.`Estado`,
                    p.`Estado` AS `estado`,
                    p.`FechaPedido`,
                    p.`FechaPedido` AS `fechaPedido`
                FROM `pedidos` p
                LEFT JOIN `usuarios` u ON u.`idUsuario` = p.`IdUsuario`
                WHERE 1=1";

        $params = [];

        if ($estado !== '' && strtolower($estado) !== 'todos' && strtolower($estado) !== 'todos los estados') {
            $sql .= " AND p.`Estado` = :estado";
            $params[':estado'] = $estado;
        }

        if ($buscar !== '') {
            $sql .= " AND (CAST(p.`IdPedido` AS CHAR) LIKE :buscar
                        OR CAST(p.`IdUsuario` AS CHAR) LIKE :buscar
                        OR COALESCE(u.`Nombre`, '') LIKE :buscar
                        OR COALESCE(u.`Correo`, '') LIKE :buscar)";
            $params[':buscar'] = '%' . $buscar . '%';
        }

        $sql .= " ORDER BY p.`FechaPedido` DESC, p.`IdPedido` DESC";

        if ($this->db instanceof PDO) {
            $stmt = $this->db->prepare($sql);
            $stmt->execute($params);
            return $stmt->fetchAll(PDO::FETCH_ASSOC);
        }

        if ($this->db instanceof mysqli) {
            $sqlMysqli = str_replace(':estado', '?', $sql);
            $sqlMysqli = str_replace(':buscar', '?', $sqlMysqli);
            $types = '';
            $values = [];

            if (isset($params[':estado'])) {
                $types .= 's';
                $values[] = $params[':estado'];
            }
            if (isset($params[':buscar'])) {
                $types .= 's';
                $values[] = $params[':buscar'];
            }

            $stmt = $this->db->prepare($sqlMysqli);
            if ($types !== '') {
                $stmt->bind_param($types, ...$values);
            }
            $stmt->execute();
            $res = $stmt->get_result();
            return $res ? $res->fetch_all(MYSQLI_ASSOC) : [];
        }

        return [];
    }

    public function obtenerEstadisticas(): array
    {
        $sql = "SELECT
                    COUNT(*) AS totalPedidos,
                    COALESCE(SUM(`Total`), 0) AS montoTotal,
                    SUM(CASE WHEN `Estado` = 'Completado' THEN 1 ELSE 0 END) AS completados,
                    SUM(CASE WHEN `Estado` IN ('En proceso', 'Pendiente') THEN 1 ELSE 0 END) AS enProceso,
                    SUM(CASE WHEN `Estado` = 'Pendiente' THEN 1 ELSE 0 END) AS pendientes,
                    SUM(CASE WHEN `Estado` = 'Cancelado' THEN 1 ELSE 0 END) AS cancelados
                FROM `pedidos`";

        $fila = [];
        if ($this->db instanceof PDO) {
            $fila = $this->db->query($sql)->fetch(PDO::FETCH_ASSOC) ?: [];
        } elseif ($this->db instanceof mysqli) {
            $res = $this->db->query($sql);
            $fila = $res ? ($res->fetch_assoc() ?: []) : [];
        }

        return [
            'totalPedidos' => (int)($fila['totalPedidos'] ?? 0),
            'montoTotal'   => (float)($fila['montoTotal'] ?? 0),
            'completados'  => (int)($fila['completados'] ?? 0),
            'enProceso'    => (int)($fila['enProceso'] ?? 0),
            'pendientes'   => (int)($fila['pendientes'] ?? 0),
            'cancelados'   => (int)($fila['cancelados'] ?? 0),
        ];
    }

    public function actualizarEstado(int $idPedido, string $nuevoEstado): bool
    {
        $permitidos = ['Pendiente', 'En proceso', 'Completado', 'Cancelado', 'pendiente', 'entregado'];
        if ($idPedido <= 0 || !in_array($nuevoEstado, $permitidos, true)) {
            return false;
        }

        if ($this->db instanceof PDO) {
            $stmt = $this->db->prepare("UPDATE `pedidos` SET `Estado` = :estado WHERE `IdPedido` = :idPedido");
            return $stmt->execute([
                ':estado'   => $nuevoEstado,
                ':idPedido' => $idPedido,
            ]);
        }

        if ($this->db instanceof mysqli) {
            $stmt = $this->db->prepare("UPDATE `pedidos` SET `Estado` = ? WHERE `IdPedido` = ?");
            $stmt->bind_param("si", $nuevoEstado, $idPedido);
            $ok = $stmt->execute();
            $stmt->close();
            return $ok;
        }

        return false;
    }
}