-- --------------------------------------------------------
-- Host:                         127.0.0.1
-- Versión del servidor:         8.4.3 - MySQL Community Server - GPL
-- SO del servidor:              Win64
-- HeidiSQL Versión:             12.8.0.6908
-- --------------------------------------------------------

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET NAMES utf8 */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;


-- Volcando estructura de base de datos para skiniverse
DROP DATABASE IF EXISTS `skiniverse`;
CREATE DATABASE IF NOT EXISTS `skiniverse` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;
USE `skiniverse`;

-- Volcando estructura para tabla skiniverse.consejos
DROP TABLE IF EXISTS `consejos`;
CREATE TABLE IF NOT EXISTS `consejos` (
  `IdConsejo` int NOT NULL AUTO_INCREMENT,
  `Titulo` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `Contenido` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `ImagenUrl` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `FechaPublicacion` datetime NOT NULL DEFAULT (now()),
  PRIMARY KEY (`IdConsejo`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Volcando datos para la tabla skiniverse.consejos: ~0 rows (aproximadamente)

-- Volcando estructura para tabla skiniverse.detallepedido
DROP TABLE IF EXISTS `detallepedido`;
CREATE TABLE IF NOT EXISTS `detallepedido` (
  `IdDetalle` int NOT NULL AUTO_INCREMENT,
  `IdPedido` int NOT NULL,
  `IdProducto` int NOT NULL,
  `Cantidad` int NOT NULL,
  `PrecioUnitario` decimal(10,2) NOT NULL,
  PRIMARY KEY (`IdDetalle`),
  KEY `FK__pedidos` (`IdPedido`),
  KEY `FK__pedido_productos` (`IdProducto`),
  CONSTRAINT `FK__pedido_productos` FOREIGN KEY (`IdProducto`) REFERENCES `productos` (`IdProducto`) ON DELETE CASCADE,
  CONSTRAINT `FK__pedidos` FOREIGN KEY (`IdPedido`) REFERENCES `pedidos` (`IdPedido`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Volcando datos para la tabla skiniverse.detallepedido: ~0 rows (aproximadamente)

-- Volcando estructura para tabla skiniverse.favoritos
DROP TABLE IF EXISTS `favoritos`;
CREATE TABLE IF NOT EXISTS `favoritos` (
  `IdFavorito` int NOT NULL AUTO_INCREMENT,
  `IdUsuario` int NOT NULL,
  `IdProducto` int NOT NULL,
  `FechaAgregado` datetime NOT NULL DEFAULT (now()),
  PRIMARY KEY (`IdFavorito`),
  KEY `FK1_favorito_usuario` (`IdUsuario`),
  KEY `FK2_favorito_producto` (`IdProducto`),
  CONSTRAINT `FK1_favorito_usuario` FOREIGN KEY (`IdUsuario`) REFERENCES `usuarios` (`idUsuario`),
  CONSTRAINT `FK2_favorito_producto` FOREIGN KEY (`IdProducto`) REFERENCES `productos` (`IdProducto`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Volcando datos para la tabla skiniverse.favoritos: ~0 rows (aproximadamente)

-- Volcando estructura para tabla skiniverse.mensajecontacto
DROP TABLE IF EXISTS `mensajecontacto`;
CREATE TABLE IF NOT EXISTS `mensajecontacto` (
  `IdMensaje` int NOT NULL AUTO_INCREMENT,
  `Nombre` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `Correo` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `Asunto` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `Mensaje` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci,
  `FechaEnvio` datetime DEFAULT NULL,
  PRIMARY KEY (`IdMensaje`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Volcando datos para la tabla skiniverse.mensajecontacto: ~0 rows (aproximadamente)

-- Volcando estructura para tabla skiniverse.pedidos
DROP TABLE IF EXISTS `pedidos`;
CREATE TABLE IF NOT EXISTS `pedidos` (
  `IdPedido` int NOT NULL AUTO_INCREMENT,
  `IdUsuario` int NOT NULL,
  `Total` decimal(10,2) NOT NULL,
  `Estado` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'Pendiente',
  `FechaPedido` datetime NOT NULL DEFAULT (now()),
  PRIMARY KEY (`IdPedido`),
  KEY `IdUsuario` (`IdUsuario`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Volcando datos para la tabla skiniverse.pedidos: ~2 rows (aproximadamente)
INSERT INTO `pedidos` (`IdPedido`, `IdUsuario`, `Total`, `Estado`, `FechaPedido`) VALUES
	(1, 3, 139500.00, 'entregado', '2026-12-09 22:26:42'),
	(2, 3, 71500.00, 'entregado', '2026-12-09 22:54:11');

-- Volcando estructura para tabla skiniverse.productos
DROP TABLE IF EXISTS `productos`;
CREATE TABLE IF NOT EXISTS `productos` (
  `IdProducto` int NOT NULL AUTO_INCREMENT,
  `NombreProducto` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `Categoria` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `TipoPielRecomendada` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `Ingredientes Activos` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `PrecioRegular` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `StockActual` int DEFAULT NULL,
  `ImagenUrl` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  PRIMARY KEY (`IdProducto`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Volcando datos para la tabla skiniverse.productos: ~3 rows (aproximadamente)
INSERT INTO `productos` (`IdProducto`, `NombreProducto`, `Categoria`, `TipoPielRecomendada`, `Ingredientes Activos`, `PrecioRegular`, `StockActual`, `ImagenUrl`) VALUES
	(1, 'Kit bioaqua de arroz', 'Hidratantes', 'Todo tipo de piel (Mujer)', 'Fórmula dermatológica Skiniverse', '68000', 100, 'https://bioaqua.com.co/wp-content/uploads/2024/05/Kit-rejuvenecimiento-arroz-blanco-Photoroom.webp'),
	(2, 'Mascarilla negra', 'Limpiadores', 'Todo tipo de piel (Hombre)', 'Fórmula dermatológica Skiniverse', '68000', 100, 'https://m.media-amazon.com/images/I/71T-+StxkiL._AC_UF1000,1000_QL80_.jpg'),
	(3, 'Mascarilla negra', 'Limpiadores', 'Todo tipo de piel (Mujer)', 'Fórmula dermatológica Skiniverse', '3500', 100, 'https://encrypted-tbn1.gstatic.com/images?q=tbn:ANd9GcQiolgfesVTCmq1I8-_2VquH9OVyaEPeJInLpWg9djrWNBvhr1B');

-- Volcando estructura para tabla skiniverse.reseñas
DROP TABLE IF EXISTS `reseñas`;
CREATE TABLE IF NOT EXISTS `reseñas` (
  `IdReseña` int NOT NULL AUTO_INCREMENT,
  `IdProducto` int NOT NULL,
  `Usuario` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `Calificacion` int NOT NULL,
  `Comentario` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `FechaCreacion` datetime NOT NULL DEFAULT (now()),
  PRIMARY KEY (`IdReseña`),
  KEY `FK__productos` (`IdProducto`),
  CONSTRAINT `FK__productos` FOREIGN KEY (`IdProducto`) REFERENCES `productos` (`IdProducto`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Volcando datos para la tabla skiniverse.reseñas: ~0 rows (aproximadamente)

-- Volcando estructura para tabla skiniverse.resultadostest
DROP TABLE IF EXISTS `resultadostest`;
CREATE TABLE IF NOT EXISTS `resultadostest` (
  `IdTest` int NOT NULL AUTO_INCREMENT,
  `IdUsuario` int DEFAULT NULL,
  `TipoPiel` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `Recomendaciones` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `FechaTest` datetime NOT NULL DEFAULT (now()),
  PRIMARY KEY (`IdTest`),
  KEY `FK1_test_usuario` (`IdUsuario`),
  CONSTRAINT `FK1_test_usuario` FOREIGN KEY (`IdUsuario`) REFERENCES `usuarios` (`idUsuario`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Volcando datos para la tabla skiniverse.resultadostest: ~0 rows (aproximadamente)

-- Volcando estructura para tabla skiniverse.usuarios
DROP TABLE IF EXISTS `usuarios`;
CREATE TABLE IF NOT EXISTS `usuarios` (
  `idUsuario` int NOT NULL AUTO_INCREMENT,
  `Nombre` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `Contraseña` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `Telefono` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `TipoPiel` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `Direccion` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `Correo` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `Rol` enum('admin','cliente','domiciliario') CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT 'cliente',
  `FechaDeRegistro` datetime DEFAULT NULL,
  PRIMARY KEY (`idUsuario`),
  UNIQUE KEY `Correo` (`Correo`),
  UNIQUE KEY `Correo_2` (`Correo`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Volcando datos para la tabla skiniverse.usuarios: ~3 rows (aproximadamente)
INSERT INTO `usuarios` (`idUsuario`, `Nombre`, `Contraseña`, `Telefono`, `TipoPiel`, `Direccion`, `Correo`, `Rol`, `FechaDeRegistro`) VALUES
	(1, 'vanesa', '$2y$10$KSjQ1Rouo2brmQFp0kt.jOzyC5H8EhOrF/1WoS5ztzotfxrYQOmDS', '3125371153', 'Normal', 'Calle 13 a # 5-60', 'vanesa@gmail.com', 'admin', '2026-12-09 17:26:28'),
	(2, 'johan', '$2y$10$0J9TtQQXwLsR9bxvXgCuEemJRWZ6NxJJWZ/mCiRNY8K1Jqnxh5zpK', '3105021236', 'Seca', 'Calle 13 # 5-49', 'johan@gmail.com', 'domiciliario', '2026-12-09 17:28:25'),
	(3, 'Jenifer', '$2y$10$NQMflDTxJCq.nWhpzrINUuwNXndh5/3REHbLgR/Cmxi1FQNQR0Ne6', '3105021236', 'Mixta', 'Calle 12 # 12-45', 'jennifer@gmail.com', 'cliente', '2026-12-09 18:10:26');

/*!40103 SET TIME_ZONE=IFNULL(@OLD_TIME_ZONE, 'system') */;
/*!40101 SET SQL_MODE=IFNULL(@OLD_SQL_MODE, '') */;
/*!40014 SET FOREIGN_KEY_CHECKS=IFNULL(@OLD_FOREIGN_KEY_CHECKS, 1) */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40111 SET SQL_NOTES=IFNULL(@OLD_SQL_NOTES, 1) */;
