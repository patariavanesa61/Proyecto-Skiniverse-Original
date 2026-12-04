<?php
class PedidoModelo
{
    private PDO $db;

    public function __construct(PDO $db)
    {
        $this->db = $db;
    }

    public function listarPedidos(string $buscar = '', string $estado = 'Todos'): array
    {
        $sql = "SELECT IdPedido, IdUsuario, Total, Estado, FechaPedido
                FROM pedidos
                WHERE 1=1";
        $params = [];

        if ($buscar !== '') {
            $sql .= " AND (CAST(IdPedido AS CHAR) LIKE :buscar OR CAST(IdUsuario AS CHAR) LIKE :buscar)";
            $params[':buscar'] = '%' . $buscar . '%';
        }

        if ($estado !== '' && $estado !== 'Todos') {
            $sql .= " AND Estado = :estado";
            $params[':estado'] = $estado;
        }

        $sql .= " ORDER BY FechaPedido DESC, IdPedido DESC";

        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function obtenerEstadisticas(): array
    {
        $sql = "SELECT
                    COUNT(*) AS totalPedidos,
                    COALESCE(SUM(Total), 0) AS montoTotal,
                    SUM(CASE WHEN Estado = 'Completado' THEN 1 ELSE 0 END) AS completados,
                    SUM(CASE WHEN Estado IN ('En proceso', 'Pendiente') THEN 1 ELSE 0 END) AS enProceso,
                    SUM(CASE WHEN Estado = 'Cancelado' THEN 1 ELSE 0 END) AS cancelados
                FROM pedidos";

        $fila = $this->db->query($sql)->fetch(PDO::FETCH_ASSOC) ?: [];

        return [
            'totalPedidos' => (int)($fila['totalPedidos'] ?? 0),
            'montoTotal'   => (float)($fila['montoTotal'] ?? 0),
            'completados'  => (int)($fila['completados'] ?? 0),
            'enProceso'    => (int)($fila['enProceso'] ?? 0),
            'cancelados'   => (int)($fila['cancelados'] ?? 0),
        ];
    }

    public function actualizarEstado(int $idPedido, string $nuevoEstado): bool
    {
        $permitidos = ['Pendiente', 'En proceso', 'Completado', 'Cancelado'];
        if ($idPedido <= 0 || !in_array($nuevoEstado, $permitidos, true)) {
            return false;
        }

        $stmt = $this->db->prepare("UPDATE pedidos SET Estado = :estado WHERE IdPedido = :idPedido");
        return $stmt->execute([
            ':estado'   => $nuevoEstado,
            ':idPedido' => $idPedido,
        ]);
    }
}