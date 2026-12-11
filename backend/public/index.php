<?php
declare(strict_types=1);
require dirname(__DIR__) . '/config/bootstrap.php';

try {
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    $path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
    $marker = '/backend/public';
    $pos = strpos($path, $marker);
    if ($pos !== false) $path = substr($path, $pos + strlen($marker));
    $path = '/' . trim($path, '/');
    if ($path === '/') $path = '/health';

    if ($path === '/health' && $method === 'GET') {
        db()->query('SELECT 1');
        json_response(['ok' => true, 'app' => 'INGEVIAL API', 'database' => 'connected']);
    }

    if ($path === '/auth/login' && $method === 'POST') {
        $input = request_json();
        $username = trim((string)($input['usuario'] ?? ''));
        $password = (string)($input['password'] ?? '');
        if ($username === '' || $password === '') json_response(['message' => 'Usuario y contraseña son obligatorios.'], 422);
        $q = db()->prepare('SELECT u.id, u.nombre, u.username, u.password_hash, r.nombre AS rol, r.codigo AS rol_codigo, r.nivel
            FROM usuarios u JOIN roles r ON r.id=u.rol_id WHERE u.username=? AND u.activo=1 LIMIT 1');
        $q->execute([$username]); $u = $q->fetch();
        if (!$u || !password_verify($password, $u['password_hash'])) {
            usleep(250000);
            json_response(['message' => 'Usuario o contraseña incorrectos.'], 401);
        }
        $token = bin2hex(random_bytes(32));
        $ttl = max(1, min(24, (int)envv('TOKEN_TTL_HOURS', '8')));
        $ins = db()->prepare('INSERT INTO api_tokens (usuario_id, token_hash, expira_en) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ? HOUR))');
        $ins->execute([$u['id'], hash('sha256', $token), $ttl]);
        db()->prepare('UPDATE usuarios SET ultimo_acceso=NOW() WHERE id=?')->execute([$u['id']]);
        audit((int)$u['id'], 'LOGIN', 'usuarios', (string)$u['id']);
        json_response(['token' => $token, 'usuario' => ['id' => (int)$u['id'], 'nombre' => $u['nombre'], 'rol' => $u['rol'], 'nivel' => $u['nivel']]]);
    }

    if ($path === '/auth/me' && $method === 'GET') {
        $u = current_user();
        json_response(['usuario' => ['id' => (int)$u['id'], 'nombre' => $u['nombre'], 'rol' => $u['rol'], 'nivel' => $u['nivel']]]);
    }

    if ($path === '/auth/logout' && $method === 'POST') {
        $u = current_user();
        $header = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
        preg_match('/^Bearer\s+([a-f0-9]{64})$/i', $header, $m);
        db()->prepare('DELETE FROM api_tokens WHERE token_hash=?')->execute([hash('sha256', $m[1])]);
        audit((int)$u['id'], 'LOGOUT', 'usuarios', (string)$u['id']);
        json_response(['ok' => true]);
    }

    $user = current_user();


    if ($path === '/obras' && $method === 'GET') {
        $rows = db()->query('SELECT id, nombre, direccion, localidad, departamento, municipio, referencia, latitud, longitud
            FROM obras WHERE activa=1 ORDER BY nombre')->fetchAll();
        foreach ($rows as &$row) {
            $row['id'] = (int)$row['id'];
            $row['latitud'] = $row['latitud'] === null ? null : (float)$row['latitud'];
            $row['longitud'] = $row['longitud'] === null ? null : (float)$row['longitud'];
        }
        json_response(['obras' => $rows]);
    }

    if (($path === '/obras' && $method === 'POST') ||
        (preg_match('#^/obras/(\\d+)$#', $path, $obraMatch) && $method === 'PATCH')) {
        if (($user['rol_codigo'] ?? '') !== 'ADMIN') json_response(['message' => 'Solo el administrador puede gestionar obras y destinos.'], 403);
        $in = request_json();
        $obraMatch = $obraMatch ?? [];
        $id = isset($obraMatch[1]) ? (int)$obraMatch[1] : 0;
        $nombre = trim((string)($in['nombre'] ?? ''));
        $direccion = trim((string)($in['direccion'] ?? ''));
        $localidad = trim((string)($in['localidad'] ?? ''));
        $departamento = trim((string)($in['departamento'] ?? ''));
        $municipio = trim((string)($in['municipio'] ?? ''));
        $referencia = trim((string)($in['referencia'] ?? ''));
        $lat = filter_var($in['latitud'] ?? null, FILTER_VALIDATE_FLOAT);
        $lng = filter_var($in['longitud'] ?? null, FILTER_VALIDATE_FLOAT);
        if ($nombre === '' || mb_strlen($nombre) > 180 || $lat === false || $lng === false ||
            $lat < -90 || $lat > 90 || $lng < -180 || $lng > 180 ||
            mb_strlen($direccion) > 220 || mb_strlen($localidad) > 100 || mb_strlen($departamento) > 80 ||
            mb_strlen($municipio) > 100 || $referencia === '' || mb_strlen($referencia) > 255) {
            json_response(['message' => 'Completa el nombre y selecciona una ubicación válida en el mapa.'], 422);
        }
        try {
            if ($id > 0) {
                $q = db()->prepare('UPDATE obras SET nombre=?, direccion=?, localidad=?, departamento=?, municipio=?, referencia=?, latitud=?, longitud=?, activa=1 WHERE id=?');
                $q->execute([$nombre, $direccion ?: null, $localidad ?: null, $departamento ?: null, $municipio ?: null, $referencia, $lat, $lng, $id]);
                if (!$q->rowCount()) {
                    $check = db()->prepare('SELECT id FROM obras WHERE id=?'); $check->execute([$id]);
                    if (!$check->fetchColumn()) json_response(['message' => 'La obra no existe.'], 404);
                }
                audit((int)$user['id'], 'UPDATE', 'obras', (string)$id, ['nombre' => $nombre, 'latitud' => $lat, 'longitud' => $lng]);
                $savedId = $id;
            } else {
                $q = db()->prepare('INSERT INTO obras (nombre, direccion, localidad, departamento, municipio, referencia, latitud, longitud, activa) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)');
                $q->execute([$nombre, $direccion ?: null, $localidad ?: null, $departamento ?: null, $municipio ?: null, $referencia, $lat, $lng]);
                $savedId = (int)db()->lastInsertId();
                audit((int)$user['id'], 'CREATE', 'obras', (string)$savedId, ['nombre' => $nombre, 'latitud' => $lat, 'longitud' => $lng]);
            }
            $q = db()->prepare('SELECT id, nombre, direccion, localidad, departamento, municipio, referencia, latitud, longitud FROM obras WHERE id=?');
            $q->execute([$savedId]); $saved = $q->fetch();
            $saved['id'] = (int)$saved['id']; $saved['latitud'] = (float)$saved['latitud']; $saved['longitud'] = (float)$saved['longitud'];
            json_response(['obra' => $saved], $id > 0 ? 200 : 201);
        } catch (PDOException $e) {
            if ($e->getCode() === '23000') json_response(['message' => 'Ya existe una obra con ese nombre.'], 409);
            throw $e;
        }
    }

    if (preg_match('#^/obras/(\d+)/ubicacion$#', $path, $locationMatch) && $method === 'DELETE') {
        if (($user['rol_codigo'] ?? '') !== 'ADMIN') {
            json_response(['message' => 'Solo el administrador puede modificar la ubicación de las obras.'], 403);
        }
        $id = (int)$locationMatch[1];
        $q = db()->prepare('UPDATE obras
            SET direccion=NULL, localidad=NULL, departamento=NULL, municipio=NULL,
                latitud=NULL, longitud=NULL
            WHERE id=? AND activa=1');
        $q->execute([$id]);
        if (!$q->rowCount()) {
            $check = db()->prepare('SELECT id FROM obras WHERE id=? AND activa=1');
            $check->execute([$id]);
            if (!$check->fetchColumn()) json_response(['message' => 'La obra no existe o está desactivada.'], 404);
        }
        audit((int)$user['id'], 'CLEAR_LOCATION', 'obras', (string)$id);
        json_response(['ok' => true, 'message' => 'Ubicación eliminada. La obra y sus despachos se conservaron.']);
    }

    if (preg_match('#^/obras/(\\d+)$#', $path, $obraMatch) && $method === 'DELETE') {
        if (($user['rol_codigo'] ?? '') !== 'ADMIN') json_response(['message' => 'Solo el administrador puede gestionar obras y destinos.'], 403);
        $id = (int)$obraMatch[1];
        $q = db()->prepare('UPDATE obras SET activa=0 WHERE id=? AND activa=1'); $q->execute([$id]);
        if (!$q->rowCount()) json_response(['message' => 'La obra no existe o ya está desactivada.'], 404);
        audit((int)$user['id'], 'DEACTIVATE', 'obras', (string)$id);
        json_response(['ok' => true, 'message' => 'Obra desactivada. Los despachos históricos se conservan.']);
    }

    if ($path === '/catalogos' && $method === 'GET') {
        $obras = db()->query('SELECT nombre FROM obras WHERE activa=1 ORDER BY nombre')->fetchAll(PDO::FETCH_COLUMN);
        $flota = db()->query('SELECT chofer, placa FROM flota WHERE activa=1 ORDER BY placa')->fetchAll();
        json_response(['obras' => $obras, 'flota' => $flota]);
    }

    if ($path === '/despachos/siguiente-ticket' && $method === 'GET') {
        $n = (int)db()->query('SELECT ultimo_numero + 1 FROM ticket_counter WHERE id=1')->fetchColumn();
        json_response(['folio' => 'TK-' . $n]);
    }

    if ($path === '/sensores/tolva/temperatura' && $method === 'GET') {
        $mix = $_GET['mezcla'] ?? 'caliente';
        if (!in_array($mix, ['caliente', 'frio'], true)) json_response(['message' => 'Tipo de mezcla no válido.'], 422);
        // El frontend actual no contiene integración con hardware: este modo es una simulación configurable.
        $temp = $mix === 'caliente' ? random_int(150, 166) : random_int(19, 27);
        json_response(['temp' => $temp, 'origen' => 'simulado']);
    }

    if ($path === '/despachos' && $method === 'POST') {
        $in = request_json();
        $chofer = trim((string)($in['chofer'] ?? ''));
        $placa = strtoupper(trim((string)($in['placa'] ?? '')));
        $mix = (string)($in['mezcla'] ?? '');
        $m3 = filter_var($in['m3'] ?? null, FILTER_VALIDATE_FLOAT);
        $temp = filter_var($in['temp'] ?? null, FILTER_VALIDATE_INT);
        $obra = trim((string)($in['obra'] ?? ''));
        $hora = (string)($in['hora'] ?? '');
        $lona = !empty($in['lona']) ? 1 : 0;
        if ($chofer === '' || mb_strlen($chofer) > 120 || $placa === '' || mb_strlen($placa) > 20 ||
            !in_array($mix, ['caliente', 'frio'], true) || $m3 === false || $m3 <= 0 || $m3 > (float)envv('CAPACIDAD_MAX', '12') ||
            $temp === false || $temp < -20 || $temp > 300 || $obra === '' ||
            !preg_match('/^(?:[01]\d|2[0-3]):[0-5]\d$/', $hora)) {
            json_response(['message' => 'Verifica chofer, placa, mezcla, cantidad, temperatura, obra y hora.'], 422);
        }
        if ($mix === 'caliente' && !$lona) json_response(['message' => 'La lona térmica es obligatoria para asfalto caliente.'], 422);
        $q = db()->prepare('SELECT id FROM obras WHERE nombre=? AND activa=1 LIMIT 1'); $q->execute([$obra]); $obraId = $q->fetchColumn();
        if (!$obraId) json_response(['message' => 'La obra seleccionada no existe o está inactiva. Actualiza los catálogos.'], 422);

        $pdo = db(); $pdo->beginTransaction();
        try {
            $pdo->query('SELECT ultimo_numero FROM ticket_counter WHERE id=1 FOR UPDATE');
            $pdo->exec('UPDATE ticket_counter SET ultimo_numero=ultimo_numero+1 WHERE id=1');
            $folioNum = (int)$pdo->query('SELECT ultimo_numero FROM ticket_counter WHERE id=1')->fetchColumn();
            $ins = $pdo->prepare('INSERT INTO despachos (numero_ticket, fecha, hora, chofer, placa, mezcla, cantidad_m3, temperatura_c, obra_id, lona, estado, usuario_id)
                VALUES (?, CURDATE(), ?, ?, ?, ?, ?, ?, ?, ?, "transito", ?)');
            $ins->execute([$folioNum, $hora, $chofer, $placa, $mix, $m3, $temp, $obraId, $lona, $user['id']]);
            $id = (int)$pdo->lastInsertId();
            audit((int)$user['id'], 'CREATE', 'despachos', (string)$id, ['folio' => 'TK-' . $folioNum, 'placa' => $placa, 'cantidad_m3' => $m3]);
            $pdo->commit();
        } catch (Throwable $e) { if ($pdo->inTransaction()) $pdo->rollBack(); throw $e; }
        json_response(fetch_dispatch($id), 201);
    }

    if ($path === '/despachos' && $method === 'GET') {
        $estado = $_GET['estado'] ?? null;
        if ($estado !== null && !in_array($estado, ['transito', 'entregado'], true)) json_response(['message' => 'Estado no válido.'], 422);
        $sql = dispatch_select() . ($estado ? ' WHERE d.estado=?' : '') . ' ORDER BY d.fecha DESC, d.hora DESC, d.id DESC';
        $q = db()->prepare($sql); $q->execute($estado ? [$estado] : []);
        json_response(array_map('normalize_dispatch', $q->fetchAll()));
    }

    if (preg_match('#^/despachos/(\d+)/entrega$#', $path, $m) && $method === 'PATCH') {
        $id = (int)$m[1];
        $q = db()->prepare('UPDATE despachos SET estado="entregado", entregado_en=NOW() WHERE id=? AND estado="transito"');
        $q->execute([$id]);
        if (!$q->rowCount()) {
            $check = db()->prepare('SELECT estado FROM despachos WHERE id=?'); $check->execute([$id]); $st = $check->fetchColumn();
            if ($st === false) json_response(['message' => 'Despacho no encontrado.'], 404);
            json_response(['message' => 'Este despacho ya fue entregado.'], 409);
        }
        audit((int)$user['id'], 'DELIVER', 'despachos', (string)$id);
        json_response(fetch_dispatch($id));
    }

    if ($path === '/reportes/despachos' && $method === 'GET') {
        $range = $_GET['rango'] ?? 'hoy';
        if (!in_array($range, ['hoy', 'semana', 'mes'], true)) json_response(['message' => 'Rango no válido.'], 422);
        $days = ['hoy' => 0, 'semana' => 6, 'mes' => 29][$range];
        $sql = dispatch_select() . ' WHERE d.fecha >= DATE_SUB(CURDATE(), INTERVAL ' . $days . ' DAY) AND d.fecha <= CURDATE() ORDER BY d.fecha DESC, d.hora DESC, d.id DESC';
        $rows = db()->query($sql)->fetchAll();
        json_response(array_map('normalize_dispatch', $rows));
    }

    json_response(['message' => 'Ruta no encontrada.'], 404);
} catch (Throwable $e) {
    error_log('[INGEVIAL API] ' . $e->getMessage());
    $debug = envv('APP_DEBUG', 'false') === 'true';
    json_response(['message' => $debug ? $e->getMessage() : 'Error interno del servidor. Revisa el registro de errores.'], 500);
}

function dispatch_select(): string {
    return 'SELECT d.id, d.numero_ticket, d.fecha, d.hora, d.placa, d.chofer, d.mezcla, d.cantidad_m3, d.temperatura_c, o.nombre AS obra, d.estado
        FROM despachos d JOIN obras o ON o.id=d.obra_id';
}
function normalize_dispatch(array $r): array {
    return ['id' => (string)$r['id'], 'folio' => 'TK-' . $r['numero_ticket'], 'fecha' => $r['fecha'],
        'hora' => substr((string)$r['hora'], 0, 5), 'placa' => $r['placa'], 'chofer' => $r['chofer'],
        'mezcla' => $r['mezcla'], 'm3' => (float)$r['cantidad_m3'], 'temp' => (int)$r['temperatura_c'],
        'obra' => $r['obra'], 'estado' => $r['estado']];
}
function fetch_dispatch(int $id): array {
    $q = db()->prepare(dispatch_select() . ' WHERE d.id=?'); $q->execute([$id]);
    $r = $q->fetch();
    if (!$r) json_response(['message' => 'Despacho no encontrado.'], 404);
    return normalize_dispatch($r);
}
