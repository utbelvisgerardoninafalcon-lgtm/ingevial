-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Servidor: localhost:3307
-- Tiempo de generación: 11-12-2026 a las 02:16:49
-- Versión del servidor: 8.0.30
-- Versión de PHP: 8.1.10

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `ingevial_db`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `api_tokens`
--

CREATE TABLE `api_tokens` (
  `id` bigint UNSIGNED NOT NULL,
  `usuario_id` bigint UNSIGNED NOT NULL,
  `token_hash` char(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `expira_en` datetime NOT NULL,
  `creado_en` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `api_tokens`
--

INSERT INTO `api_tokens` (`id`, `usuario_id`, `token_hash`, `expira_en`, `creado_en`) VALUES
(8, 1, '90bd911a1c9e60076c2a69087d2c0a005dda543c02bdfa5fe738c7b0d84a6010', '2026-11-26 07:52:18', '2026-11-26 03:52:18'),
(9, 1, '971e43006b6236503b9ac65038a7f6d802566c4e36dac4bf004c5564f6b9fd6c', '2026-11-26 08:34:00', '2026-11-26 04:34:00'),
(11, 1, '37f7c18cf1f94f99b343e1bb45a16582add4002d92841b76487467e0f4e3f5d4', '2026-12-03 02:55:56', '2026-12-02 22:55:56'),
(12, 1, 'e20daa5733f15e638c3a0426beba51da1945bd44b0aa5644498970112fbd26f2', '2026-12-03 02:59:27', '2026-12-02 22:59:27');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `audit_logs`
--

CREATE TABLE `audit_logs` (
  `id` bigint UNSIGNED NOT NULL,
  `usuario_id` bigint UNSIGNED DEFAULT NULL,
  `accion` varchar(60) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `entidad` varchar(60) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `entidad_id` varchar(60) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `detalle` json DEFAULT NULL,
  `ip` varchar(45) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `creado_en` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `audit_logs`
--

INSERT INTO `audit_logs` (`id`, `usuario_id`, `accion`, `entidad`, `entidad_id`, `detalle`, `ip`, `creado_en`) VALUES
(1, 1, 'LOGIN', 'usuarios', '1', NULL, '::1', '2026-11-26 00:21:21'),
(2, 1, 'LOGIN', 'usuarios', '1', NULL, '::1', '2026-11-26 00:32:02'),
(3, 1, 'LOGIN', 'usuarios', '1', NULL, '::1', '2026-11-26 01:11:37'),
(4, 1, 'CREATE', 'obras', '11', '{\"nombre\": \"Asfaltado cerca de los abogados\", \"latitud\": -16.5029286, \"longitud\": -68.1663428}', '::1', '2026-11-26 01:21:32'),
(5, 1, 'UPDATE', 'obras', '11', '{\"nombre\": \"Asfaltado cerca de los abogados v2\", \"latitud\": -16.5029286, \"longitud\": -68.1663428}', '::1', '2026-11-26 01:28:03'),
(6, 1, 'CREATE', 'despachos', '1', '{\"folio\": \"TK-5001\", \"placa\": \"ASF-781\", \"cantidad_m3\": 2}', '::1', '2026-11-26 01:31:32'),
(7, 1, 'DELIVER', 'despachos', '1', NULL, '::1', '2026-11-26 01:32:15'),
(8, 1, 'DEACTIVATE', 'obras', '7', NULL, '::1', '2026-11-26 01:33:45'),
(9, 1, 'DEACTIVATE', 'obras', '5', NULL, '::1', '2026-11-26 01:33:51'),
(10, 1, 'DEACTIVATE', 'obras', '3', NULL, '::1', '2026-11-26 01:33:54'),
(11, 1, 'DEACTIVATE', 'obras', '4', NULL, '::1', '2026-11-26 01:33:56'),
(12, 1, 'DEACTIVATE', 'obras', '2', NULL, '::1', '2026-11-26 01:33:58'),
(13, 1, 'DEACTIVATE', 'obras', '6', NULL, '::1', '2026-11-26 01:34:00'),
(14, 1, 'DEACTIVATE', 'obras', '9', NULL, '::1', '2026-11-26 01:34:03'),
(15, 1, 'DEACTIVATE', 'obras', '8', NULL, '::1', '2026-11-26 01:34:06'),
(16, 1, 'DEACTIVATE', 'obras', '1', NULL, '::1', '2026-11-26 01:34:09'),
(17, 1, 'DEACTIVATE', 'obras', '10', NULL, '::1', '2026-11-26 01:34:11'),
(18, 1, 'LOGOUT', 'usuarios', '1', NULL, '::1', '2026-11-26 02:20:43'),
(19, 1, 'LOGIN', 'usuarios', '1', NULL, '::1', '2026-11-26 02:20:51'),
(20, 1, 'CREATE', 'obras', '12', '{\"nombre\": \"bacheo santa fe\", \"latitud\": -16.5070422, \"longitud\": -68.2173482}', '::1', '2026-11-26 02:28:19'),
(21, 1, 'CREATE', 'despachos', '2', '{\"folio\": \"TK-5002\", \"placa\": \"TRK-410\", \"cantidad_m3\": 12}', '::1', '2026-11-26 02:28:31'),
(22, 1, 'DELIVER', 'despachos', '2', NULL, '::1', '2026-11-26 02:29:01'),
(23, 1, 'LOGIN', 'usuarios', '1', NULL, '::1', '2026-11-26 03:36:43'),
(24, 1, 'LOGIN', 'usuarios', '1', NULL, '::1', '2026-11-26 03:45:58'),
(25, 1, 'CREATE', 'obras', '13', '{\"nombre\": \"LA PAZ\", \"latitud\": -16.5060287, \"longitud\": -68.2186928}', '::1', '2026-11-26 03:49:18'),
(26, 1, 'CREATE', 'despachos', '3', '{\"folio\": \"TK-5003\", \"placa\": \"1712-UNY\", \"cantidad_m3\": 12}', '::1', '2026-11-26 03:49:28'),
(27, 1, 'DELIVER', 'despachos', '3', NULL, '::1', '2026-11-26 03:51:06'),
(28, 1, 'LOGIN', 'usuarios', '1', NULL, '::1', '2026-11-26 03:52:04'),
(29, 1, 'LOGOUT', 'usuarios', '1', NULL, '::1', '2026-11-26 03:52:06'),
(30, 1, 'LOGIN', 'usuarios', '1', NULL, '::1', '2026-11-26 03:52:18'),
(31, 1, 'LOGOUT', 'usuarios', '1', NULL, '::1', '2026-11-26 04:21:36'),
(32, 1, 'LOGIN', 'usuarios', '1', NULL, '127.0.0.1', '2026-11-26 04:34:01'),
(33, 1, 'LOGIN', 'usuarios', '1', NULL, '::1', '2026-11-26 04:45:27'),
(34, 1, 'LOGOUT', 'usuarios', '1', NULL, '::1', '2026-11-26 04:45:29'),
(35, 1, 'LOGIN', 'usuarios', '1', NULL, '::1', '2026-12-02 22:55:56'),
(36, 1, 'LOGIN', 'usuarios', '1', NULL, '::1', '2026-12-02 22:59:27'),
(37, 1, 'CREATE', 'despachos', '4', '{\"folio\": \"TK-5004\", \"placa\": \"1011-PLV\", \"cantidad_m3\": 12}', '::1', '2026-12-02 23:00:57'),
(38, 1, 'DELIVER', 'despachos', '4', NULL, '::1', '2026-12-02 23:01:02'),
(39, 1, 'LOGIN', 'usuarios', '1', NULL, '::1', '2026-12-03 05:43:17'),
(40, 1, 'LOGOUT', 'usuarios', '1', NULL, '::1', '2026-12-03 05:43:20'),
(41, 1, 'LOGIN', 'usuarios', '1', NULL, '::1', '2026-12-07 04:08:23'),
(42, 1, 'LOGOUT', 'usuarios', '1', NULL, '::1', '2026-12-07 04:08:26'),
(43, 1, 'LOGIN', 'usuarios', '1', NULL, '::1', '2026-12-08 01:00:48'),
(44, 1, 'LOGOUT', 'usuarios', '1', NULL, '::1', '2026-12-08 01:01:32'),
(45, 1, 'LOGIN', 'usuarios', '1', NULL, '::1', '2026-12-08 01:06:12'),
(46, 1, 'CREATE', 'despachos', '5', '{\"folio\": \"TK-5005\", \"placa\": \"1011-FYA\", \"cantidad_m3\": 12}', '::1', '2026-12-08 01:07:28'),
(47, 1, 'DELIVER', 'despachos', '5', NULL, '::1', '2026-12-08 01:08:22'),
(48, 1, 'LOGOUT', 'usuarios', '1', NULL, '::1', '2026-12-08 01:10:07'),
(49, 1, 'LOGIN', 'usuarios', '1', NULL, '::1', '2026-12-08 03:25:43'),
(50, 1, 'CREATE', 'despachos', '6', '{\"folio\": \"TK-5006\", \"placa\": \"HMA-309\", \"cantidad_m3\": 10}', '::1', '2026-12-08 03:26:47'),
(51, 1, 'LOGOUT', 'usuarios', '1', NULL, '::1', '2026-12-08 03:27:15');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `despachos`
--

CREATE TABLE `despachos` (
  `id` bigint UNSIGNED NOT NULL,
  `numero_ticket` int UNSIGNED NOT NULL,
  `fecha` date NOT NULL,
  `hora` time NOT NULL,
  `chofer` varchar(120) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `placa` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `mezcla` enum('caliente','frio') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `cantidad_m3` decimal(8,2) NOT NULL,
  `temperatura_c` smallint NOT NULL,
  `obra_id` bigint UNSIGNED NOT NULL,
  `lona` tinyint(1) NOT NULL DEFAULT '0',
  `estado` enum('transito','entregado') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'transito',
  `usuario_id` bigint UNSIGNED NOT NULL,
  `entregado_en` datetime DEFAULT NULL,
  `creado_en` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `actualizado_en` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Volcado de datos para la tabla `despachos`
--

INSERT INTO `despachos` (`id`, `numero_ticket`, `fecha`, `hora`, `chofer`, `placa`, `mezcla`, `cantidad_m3`, `temperatura_c`, `obra_id`, `lona`, `estado`, `usuario_id`, `entregado_en`, `creado_en`, `actualizado_en`) VALUES
(1, 5001, '2026-11-25', '21:31:00', 'Carlos Mendoza Morales', 'ASF-781', 'caliente', 2.00, 159, 11, 1, 'entregado', 1, '2026-11-25 21:32:15', '2026-11-26 01:31:32', '2026-11-26 01:32:15'),
(3, 5003, '2026-11-25', '23:47:00', 'ELVIS NINA FALCON', '1712-UNY', 'caliente', 12.00, 158, 13, 1, 'entregado', 1, '2026-11-25 23:51:06', '2026-11-26 03:49:28', '2026-11-26 03:51:06'),
(4, 5004, '2026-12-02', '18:59:00', 'ismael', '1011-PLV', 'caliente', 12.00, 165, 11, 1, 'entregado', 1, '2026-12-02 19:01:02', '2026-12-02 23:00:57', '2026-12-02 23:01:02'),
(5, 5005, '2026-12-07', '21:07:00', 'MARCOS QUISPE', '1011-FYA', 'caliente', 12.00, 165, 13, 1, 'entregado', 1, '2026-12-07 21:08:22', '2026-12-08 01:07:28', '2026-12-08 01:08:22'),
(6, 5006, '2026-12-07', '23:26:00', 'JULIO VELAZCO', 'HMA-309', 'caliente', 10.00, 152, 12, 1, 'transito', 1, NULL, '2026-12-08 03:26:47', '2026-12-08 03:26:47');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `flota`
--

CREATE TABLE `flota` (
  `id` bigint UNSIGNED NOT NULL,
  `chofer` varchar(120) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `placa` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `activa` tinyint(1) NOT NULL DEFAULT '1',
  `creado_en` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `actualizado_en` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `flota`
--

INSERT INTO `flota` (`id`, `chofer`, `placa`, `activa`, `creado_en`, `actualizado_en`) VALUES
(1, 'Carlos Mendoza S.', 'TRK-4091', 1, '2026-11-26 00:18:39', '2026-11-26 00:18:39'),
(2, 'Hernán R. Duarte', 'TRK-8820', 1, '2026-11-26 00:18:39', '2026-11-26 00:18:39'),
(3, 'Esteban P. Morales', 'VOL-1102', 1, '2026-11-26 00:18:39', '2026-11-26 00:18:39'),
(4, 'Guillermo Arismendi', 'TRK-5544', 1, '2026-11-26 00:18:39', '2026-11-26 00:18:39'),
(5, 'Julián Restrepo G.', 'VOL-7201', 1, '2026-11-26 00:18:39', '2026-11-26 00:18:39'),
(6, 'Miguel Ángel Vaca', 'TRK-9003', 1, '2026-11-26 00:18:39', '2026-11-26 00:18:39'),
(7, 'Rafael C. Domínguez', 'TRK-3112', 1, '2026-11-26 00:18:39', '2026-11-26 00:18:39'),
(8, 'Jorge Eliécer Soto', 'VOL-9944', 1, '2026-11-26 00:18:39', '2026-11-26 00:18:39'),
(9, 'Marcos Valencia', 'VQK-892', 1, '2026-11-26 00:18:39', '2026-11-26 00:18:39'),
(10, 'Esteban Rosales', 'TRK-410', 1, '2026-11-26 00:18:39', '2026-11-26 00:18:39'),
(11, 'Carlos Mendoza Morales', 'ASF-781', 1, '2026-11-26 00:18:39', '2026-11-26 00:18:39'),
(12, 'Javier Morales', 'HMA-309', 1, '2026-11-26 00:18:39', '2026-11-26 00:18:39'),
(13, 'Darío Benítez', 'VOL-512', 1, '2026-11-26 00:18:39', '2026-11-26 00:18:39'),
(14, 'Luis Camacho', 'TRK-733', 1, '2026-11-26 00:18:39', '2026-11-26 00:18:39'),
(15, 'Pablo Suárez', 'VOL-208', 1, '2026-11-26 00:18:39', '2026-11-26 00:18:39');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `obras`
--

CREATE TABLE `obras` (
  `id` bigint UNSIGNED NOT NULL,
  `nombre` varchar(180) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `direccion` varchar(220) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `localidad` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `departamento` varchar(80) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `municipio` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `referencia` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `latitud` decimal(10,7) DEFAULT NULL,
  `longitud` decimal(10,7) DEFAULT NULL,
  `activa` tinyint(1) NOT NULL DEFAULT '1',
  `creado_en` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `obras`
--

INSERT INTO `obras` (`id`, `nombre`, `direccion`, `localidad`, `departamento`, `municipio`, `referencia`, `latitud`, `longitud`, `activa`, `creado_en`) VALUES
(11, 'Asfaltado cerca de los abogados v2', 'Calle Unidad, FerroPetrol', 'El Alto', 'La Paz', 'El Alto', 'cerca de cruz papal', -16.5029286, -68.1663428, 1, '2026-11-26 01:21:32'),
(12, 'bacheo santa fe', 'Avenida 25 de Julio, Anexo 25 de Julio', 'El Alto', 'La Paz', 'El Alto', 'a lado de motos mecanico', -16.5070422, -68.2173482, 1, '2026-11-26 02:28:19'),
(13, 'LA PAZ', 'Cale Cala Cala, Anexo 25 de Julio', 'El Alto', 'La Paz', 'El Alto', 'AVENIDA SANTA FE', -16.5060287, -68.2186928, 1, '2026-11-26 03:49:18');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `roles`
--

CREATE TABLE `roles` (
  `id` tinyint UNSIGNED NOT NULL,
  `codigo` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `nombre` varchar(80) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `nivel` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `roles`
--

INSERT INTO `roles` (`id`, `codigo`, `nombre`, `nivel`) VALUES
(1, 'ADMIN', 'Administrador', 'LVL-01'),
(2, 'OPERADOR', 'Operador Báscula', 'LVL-02');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `ticket_counter`
--

CREATE TABLE `ticket_counter` (
  `id` tinyint UNSIGNED NOT NULL,
  `ultimo_numero` int UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `ticket_counter`
--

INSERT INTO `ticket_counter` (`id`, `ultimo_numero`) VALUES
(1, 5006);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuarios`
--

CREATE TABLE `usuarios` (
  `id` bigint UNSIGNED NOT NULL,
  `nombre` varchar(120) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `username` varchar(60) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_hash` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `rol_id` tinyint UNSIGNED NOT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT '1',
  `ultimo_acceso` datetime DEFAULT NULL,
  `creado_en` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `actualizado_en` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `usuarios`
--

INSERT INTO `usuarios` (`id`, `nombre`, `username`, `password_hash`, `rol_id`, `activo`, `ultimo_acceso`, `creado_en`, `actualizado_en`) VALUES
(1, 'INGENIERO ELVIS', 'ingevial', '$2y$10$4PnITf3/Prcp6sWaeHf1ge/8NTHgKwf7Qime.hR0XX1bgaRgHOguq', 1, 1, '2026-12-07 23:25:42', '2026-11-26 00:20:55', '2026-12-08 03:25:42');

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `api_tokens`
--
ALTER TABLE `api_tokens`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `token_hash` (`token_hash`),
  ADD KEY `fk_token_usuario` (`usuario_id`),
  ADD KEY `idx_token_expira` (`expira_en`);

--
-- Indices de la tabla `audit_logs`
--
ALTER TABLE `audit_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_audit_usuario` (`usuario_id`),
  ADD KEY `idx_audit_fecha` (`creado_en`),
  ADD KEY `idx_audit_entidad` (`entidad`,`entidad_id`);

--
-- Indices de la tabla `despachos`
--
ALTER TABLE `despachos`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `numero_ticket` (`numero_ticket`),
  ADD KEY `fk_despacho_obra` (`obra_id`),
  ADD KEY `fk_despacho_usuario` (`usuario_id`),
  ADD KEY `idx_despacho_fecha_hora` (`fecha`,`hora`),
  ADD KEY `idx_despacho_estado` (`estado`),
  ADD KEY `idx_despacho_placa` (`placa`),
  ADD KEY `idx_despacho_mezcla` (`mezcla`);

--
-- Indices de la tabla `flota`
--
ALTER TABLE `flota`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `placa` (`placa`),
  ADD KEY `idx_flota_chofer` (`chofer`);

--
-- Indices de la tabla `obras`
--
ALTER TABLE `obras`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `nombre` (`nombre`),
  ADD KEY `idx_obras_activa_nombre` (`activa`,`nombre`);

--
-- Indices de la tabla `roles`
--
ALTER TABLE `roles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `codigo` (`codigo`);

--
-- Indices de la tabla `ticket_counter`
--
ALTER TABLE `ticket_counter`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`),
  ADD KEY `fk_usuarios_rol` (`rol_id`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `api_tokens`
--
ALTER TABLE `api_tokens`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=18;

--
-- AUTO_INCREMENT de la tabla `audit_logs`
--
ALTER TABLE `audit_logs`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=52;

--
-- AUTO_INCREMENT de la tabla `despachos`
--
ALTER TABLE `despachos`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT de la tabla `flota`
--
ALTER TABLE `flota`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT de la tabla `obras`
--
ALTER TABLE `obras`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT de la tabla `roles`
--
ALTER TABLE `roles`
  MODIFY `id` tinyint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `api_tokens`
--
ALTER TABLE `api_tokens`
  ADD CONSTRAINT `fk_token_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `audit_logs`
--
ALTER TABLE `audit_logs`
  ADD CONSTRAINT `fk_audit_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE SET NULL;

--
-- Filtros para la tabla `despachos`
--
ALTER TABLE `despachos`
  ADD CONSTRAINT `fk_despacho_obra` FOREIGN KEY (`obra_id`) REFERENCES `obras` (`id`),
  ADD CONSTRAINT `fk_despacho_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`);

--
-- Filtros para la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD CONSTRAINT `fk_usuarios_rol` FOREIGN KEY (`rol_id`) REFERENCES `roles` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
