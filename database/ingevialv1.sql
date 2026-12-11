-- INGEVIAL · Sistema Integrado de Básculas
-- MySQL 8.0+ / MariaDB 10.5+ · Importar desde phpMyAdmin.
CREATE DATABASE IF NOT EXISTS ingevial_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE ingevial_db;

-- Script no destructivo: no elimina tablas ni registros existentes.

CREATE TABLE IF NOT EXISTS roles (
  id TINYINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(30) NOT NULL UNIQUE,
  nombre VARCHAR(80) NOT NULL,
  nivel VARCHAR(20) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS usuarios (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  username VARCHAR(60) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  rol_id TINYINT UNSIGNED NOT NULL,
  activo TINYINT(1) NOT NULL DEFAULT 1,
  ultimo_acceso DATETIME NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_usuarios_rol FOREIGN KEY (rol_id) REFERENCES roles(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS obras (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(180) NOT NULL UNIQUE,
  activa TINYINT(1) NOT NULL DEFAULT 1,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS flota (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  chofer VARCHAR(120) NOT NULL,
  placa VARCHAR(20) NOT NULL UNIQUE,
  activa TINYINT(1) NOT NULL DEFAULT 1,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_flota_chofer (chofer)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS ticket_counter (
  id TINYINT UNSIGNED PRIMARY KEY,
  ultimo_numero INT UNSIGNED NOT NULL
) ENGINE=InnoDB;

INSERT IGNORE INTO ticket_counter (id, ultimo_numero) VALUES (1, 5000);

CREATE TABLE IF NOT EXISTS despachos (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  numero_ticket INT UNSIGNED NOT NULL UNIQUE,
  fecha DATE NOT NULL,
  hora TIME NOT NULL,
  chofer VARCHAR(120) NOT NULL,
  placa VARCHAR(20) NOT NULL,
  mezcla ENUM('caliente','frio') NOT NULL,
  cantidad_m3 DECIMAL(8,2) NOT NULL,
  temperatura_c SMALLINT NOT NULL,
  obra_id BIGINT UNSIGNED NOT NULL,
  lona TINYINT(1) NOT NULL DEFAULT 0,
  estado ENUM('transito','entregado') NOT NULL DEFAULT 'transito',
  usuario_id BIGINT UNSIGNED NOT NULL,
  entregado_en DATETIME NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_despacho_obra FOREIGN KEY (obra_id) REFERENCES obras(id),
  CONSTRAINT fk_despacho_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
  CONSTRAINT chk_despacho_cantidad CHECK (cantidad_m3 > 0 AND cantidad_m3 <= 12),
  INDEX idx_despacho_fecha_hora (fecha, hora),
  INDEX idx_despacho_estado (estado),
  INDEX idx_despacho_placa (placa),
  INDEX idx_despacho_mezcla (mezcla)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS api_tokens (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id BIGINT UNSIGNED NOT NULL,
  token_hash CHAR(64) NOT NULL UNIQUE,
  expira_en DATETIME NOT NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_token_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  INDEX idx_token_expira (expira_en)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id BIGINT UNSIGNED NULL,
  accion VARCHAR(60) NOT NULL,
  entidad VARCHAR(60) NOT NULL,
  entidad_id VARCHAR(60) NULL,
  detalle JSON NULL,
  ip VARCHAR(45) NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_audit_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL,
  INDEX idx_audit_fecha (creado_en),
  INDEX idx_audit_entidad (entidad, entidad_id)
) ENGINE=InnoDB;

INSERT IGNORE INTO roles (codigo, nombre, nivel) VALUES
('ADMIN', 'Administrador', 'LVL-01'),
('OPERADOR', 'Operador Báscula', 'LVL-02');

INSERT IGNORE INTO obras (nombre) VALUES
('Autopista Sur Tramo IV - Km 34 (Frente Principal)'),
('Corredor Norte - Km 12+400'),
('Repavimentación Calle 85 Norte'),
('Plan Bacheo Zona Industrial'),
('Variante Perimetral Este'),
('Circunvalar Tramo III'),
('Acceso Puerto Graneles'),
('Avenida Los Fundadores'),
('Bacheo Sector Industrial B'),
('Autopista Sur Km 14+200');

INSERT IGNORE INTO flota (chofer, placa) VALUES
('Carlos Mendoza S.', 'TRK-4091'),
('Hernán R. Duarte', 'TRK-8820'),
('Esteban P. Morales', 'VOL-1102'),
('Guillermo Arismendi', 'TRK-5544'),
('Julián Restrepo G.', 'VOL-7201'),
('Miguel Ángel Vaca', 'TRK-9003'),
('Rafael C. Domínguez', 'TRK-3112'),
('Jorge Eliécer Soto', 'VOL-9944'),
('Marcos Valencia', 'VQK-892'),
('Esteban Rosales', 'TRK-410'),
('Carlos Mendoza Morales', 'ASF-781'),
('Javier Morales', 'HMA-309'),
('Darío Benítez', 'VOL-512'),
('Luis Camacho', 'TRK-733'),
('Pablo Suárez', 'VOL-208'),
('Andrés Quispe', 'HMA-115');
