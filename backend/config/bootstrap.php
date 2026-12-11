<?php
declare(strict_types=1);

function load_env(string $file): void {
    if (!is_file($file)) return;
    foreach (file($file, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $line) {
        $line = trim($line);
        if ($line === '' || str_starts_with($line, '#') || !str_contains($line, '=')) continue;
        [$key, $value] = explode('=', $line, 2);
        $key = trim($key); $value = trim(trim($value), "\"'");
        if (getenv($key) === false) putenv("$key=$value");
    }
}
load_env(dirname(__DIR__) . '/.env');
date_default_timezone_set(getenv('APP_TIMEZONE') ?: 'America/La_Paz');

function envv(string $key, string $default = ''): string {
    $v = getenv($key);
    return $v === false ? $default : $v;
}
function db(): PDO {
    static $pdo = null;
    if ($pdo instanceof PDO) return $pdo;
    $dsn = sprintf('mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4',
        envv('DB_HOST', '127.0.0.1'), envv('DB_PORT', '3306'), envv('DB_NAME', 'ingevial_db'));
    $pdo = new PDO($dsn, envv('DB_USER', 'root'), envv('DB_PASSWORD'), [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    return $pdo;
}
function json_response(array $data, int $status = 200): never {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}
function request_json(): array {
    $raw = file_get_contents('php://input');
    if (!$raw) return [];
    $data = json_decode($raw, true);
    if (!is_array($data)) json_response(['message' => 'El cuerpo JSON no es válido.'], 400);
    return $data;
}
function audit(?int $userId, string $action, string $entity, ?string $entityId = null, array $detail = []): void {
    $stmt = db()->prepare('INSERT INTO audit_logs (usuario_id, accion, entidad, entidad_id, detalle, ip) VALUES (?, ?, ?, ?, ?, ?)');
    $stmt->execute([$userId, $action, $entity, $entityId, $detail ? json_encode($detail, JSON_UNESCAPED_UNICODE) : null, $_SERVER['REMOTE_ADDR'] ?? null]);
}
function get_authorization_header(): string {
    // Apache mod_php, Apache + PHP-FPM y distintos proxies exponen
    // Authorization con nombres diferentes. Se revisan todas las variantes.
    $candidates = [
        $_SERVER['HTTP_AUTHORIZATION'] ?? '',
        $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '',
        $_SERVER['Authorization'] ?? '',
        $_SERVER['HTTP_AUTHORIZATION'] ?? '',
    ];

    if (function_exists('getallheaders')) {
        $headers = getallheaders();
        if (is_array($headers)) {
            foreach ($headers as $name => $value) {
                if (strcasecmp((string)$name, 'Authorization') === 0) {
                    $candidates[] = (string)$value;
                }
            }
        }
    }

    foreach ($candidates as $candidate) {
        $candidate = trim((string)$candidate);
        if ($candidate !== '') return $candidate;
    }
    return '';
}

function current_user(bool $required = true): ?array {
    $header = get_authorization_header();
    if (!preg_match('/^Bearer\\s+([a-f0-9]{64})$/i', $header, $m)) {
        if ($required) {
            json_response([
                'message' => $header === ''
                    ? 'El servidor no recibió el token de sesión. Cierra sesión, vuelve a ingresar y verifica la configuración de Apache.'
                    : 'El formato del token de sesión no es válido. Cierra sesión e ingresa nuevamente.'
            ], 401);
        }
        return null;
    }
    $hash = hash('sha256', $m[1]);
    $stmt = db()->prepare('SELECT u.id, u.nombre, u.username, r.nombre AS rol, r.codigo AS rol_codigo, r.nivel
        FROM api_tokens t JOIN usuarios u ON u.id=t.usuario_id JOIN roles r ON r.id=u.rol_id
        WHERE t.token_hash=? AND t.expira_en > NOW() AND u.activo=1 LIMIT 1');
    $stmt->execute([$hash]);
    $user = $stmt->fetch();
    if (!$user && $required) json_response(['message' => 'La sesión expiró o fue revocada. Inicia sesión nuevamente.'], 401);
    return $user ?: null;
}
function require_method(string $method): void {
    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== $method) json_response(['message' => 'Método no permitido.'], 405);
}
