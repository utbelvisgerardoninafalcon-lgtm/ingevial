<?php
declare(strict_types=1);
require dirname(__DIR__) . '/config/bootstrap.php';
if (PHP_SAPI !== 'cli') { http_response_code(403); exit("Solo CLI"); }
if ($argc < 4) {
    fwrite(STDERR, "Uso: php create_admin.php <usuario> <contraseña> <nombre completo>\n");
    exit(1);
}
[$script, $username, $password, $name] = $argv;
if (strlen($password) < 12) { fwrite(STDERR, "La contraseña debe tener al menos 12 caracteres.\n"); exit(1); }
$q = db()->prepare("SELECT id FROM roles WHERE codigo='ADMIN'"); $q->execute(); $roleId = $q->fetchColumn();
if (!$roleId) { fwrite(STDERR, "No existe el rol ADMIN. Importa primero database/ingevial.sql\n"); exit(1); }
$hash = password_hash($password, PASSWORD_DEFAULT);
$stmt = db()->prepare('INSERT INTO usuarios (nombre, username, password_hash, rol_id) VALUES (?, ?, ?, ?)');
$stmt->execute([$name, $username, $hash, $roleId]);
echo "Administrador creado correctamente: {$username}";
