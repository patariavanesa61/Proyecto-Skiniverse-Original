<?php
require_once "conexion.php";

$method = $_SERVER["REQUEST_METHOD"];

if ($method === "GET") {
    $stmt = $pdo->query("SELECT * FROM `productos` ORDER BY `IdProducto` DESC");
    $rows = $stmt->fetchAll();

    $productos = array_map(function ($row) {
        $pielRaw = $row["TipoPielRecomendada"] ?? "Mixta";
        $skinTypes = array_values(array_filter(array_map("trim", explode(",", $pielRaw))));
        if (empty($skinTypes)) {
            $skinTypes = ["Mixta"];
        }

        // Limpia símbolos si PrecioRegular está guardado como "$68.900" o "68900"
        $precioLimpio = preg_replace('/[^\d.]/', '', (string)($row["PrecioRegular"] ?? "0"));

        return [
            "id"        => (int)$row["IdProducto"],
            "name"      => $row["NombreProducto"] ?? "",
            "category"  => $row["Categoria"] ?? "Sérums",
            "audience"  => ["Mujer", "Hombre"],
            "skinTypes" => $skinTypes,
            "price"     => (float)$precioLimpio,
            "stock"     => (int)($row["StockActual"] ?? 0),
            "tag"       => $skinTypes[0],
            "img"       => $row["ImagenUrl"] ?? "",
            "desc"      => "Recomendado para piel: " . implode(", ", $skinTypes),
            "actives"   => $row["Ingredientes Activos"] ?? ""
        ];
    }, $rows);

    echo json_encode($productos);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true) ?? [];

if ($method === "POST") {
    $pielStr = is_array($data["skinTypes"] ?? null)
        ? implode(", ", $data["skinTypes"])
        : ($data["TipoPielRecomendada"] ?? $data["skinType"] ?? "Mixta");

    $stmt = $pdo->prepare("
        INSERT INTO `productos`
            (`NombreProducto`, `Categoria`, `TipoPielRecomendada`, `Ingredientes Activos`, `PrecioRegular`, `StockActual`, `ImagenUrl`)
        VALUES
            (:nombre, :categoria, :piel, :activos, :precio, :stock, :imagen)
    ");

    $stmt->execute([
        ":nombre"   => $data["NombreProducto"] ?? $data["name"] ?? "",
        ":categoria"=> $data["Categoria"] ?? $data["category"] ?? "Sérums",
        ":piel"     => $pielStr,
        ":activos"  => $data["Ingredientes Activos"] ?? $data["actives"] ?? "",
        ":precio"   => (string)($data["PrecioRegular"] ?? $data["price"] ?? "0"),
        ":stock"    => (int)($data["StockActual"] ?? $data["stock"] ?? 0),
        ":imagen"   => $data["ImagenUrl"] ?? $data["img"] ?? ""
    ]);

    echo json_encode(["ok" => true, "id" => (int)$pdo->lastInsertId()]);
    exit;
}

if ($method === "PUT") {
    $id = (int)($data["IdProducto"] ?? $data["id"] ?? 0);
    $pielStr = is_array($data["skinTypes"] ?? null)
        ? implode(", ", $data["skinTypes"])
        : ($data["TipoPielRecomendada"] ?? $data["skinType"] ?? "Mixta");

    $stmt = $pdo->prepare("
        UPDATE `productos`
        SET `NombreProducto` = :nombre,
            `Categoria` = :categoria,
            `TipoPielRecomendada` = :piel,
            `Ingredientes Activos` = :activos,
            `PrecioRegular` = :precio,
            `StockActual` = :stock,
            `ImagenUrl` = :imagen
        WHERE `IdProducto` = :id
    ");

    $stmt->execute([
        ":nombre"   => $data["NombreProducto"] ?? $data["name"] ?? "",
        ":categoria"=> $data["Categoria"] ?? $data["category"] ?? "Sérums",
        ":piel"     => $pielStr,
        ":activos"  => $data["Ingredientes Activos"] ?? $data["actives"] ?? "",
        ":precio"   => (string)($data["PrecioRegular"] ?? $data["price"] ?? "0"),
        ":stock"    => (int)($data["StockActual"] ?? $data["stock"] ?? 0),
        ":imagen"   => $data["ImagenUrl"] ?? $data["img"] ?? "",
        ":id"       => $id
    ]);

    echo json_encode(["ok" => true]);
    exit;
}

if ($method === "DELETE") {
    $id = isset($_GET["id"]) ? (int)$_GET["id"] : 0;
    $stmt = $pdo->prepare("DELETE FROM `productos` WHERE `IdProducto` = :id");
    $stmt->execute([":id" => $id]);
    echo json_encode(["ok" => true]);
    exit;
}