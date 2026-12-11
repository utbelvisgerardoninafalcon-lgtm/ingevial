# INGEVIAL · Backend PHP + MySQL

## Requisitos
- PHP 8.1 o superior.
- Extensiones `pdo_mysql`, `mbstring`, `json` y `openssl`.
- MySQL 8.0+ o MariaDB 10.5+.
- Apache con `mod_rewrite` habilitado (Laragon/XAMPP lo incluyen normalmente).

## Instalación local con Laragon
1. Copia la carpeta `ingevial-frontend` a `C:\laragon\www\ingevial`.
2. Inicia Apache y MySQL desde Laragon.
3. Abre `http://localhost/phpmyadmin`.
4. Importa `database/ingevial.sql`. Esto crea `ingevial_db`, las tablas, relaciones, índices y catálogos iniciales.
5. Copia `backend/.env.example` como `backend/.env` y configura `DB_HOST`, `DB_NAME`, `DB_USER` y `DB_PASSWORD`.
6. Desde una terminal en la carpeta del proyecto ejecuta:
   `php backend/scripts/create_admin.php admin "Cambia-Esta-Clave-2026!" "Administrador INGEVIAL"`
   Sustituye la contraseña por una propia de al menos 12 caracteres. No compartas ni reutilices la clave del ejemplo.
7. Abre `http://localhost/ingevial/`.
8. Comprueba la API en `http://localhost/ingevial/backend/public/health`. Debe devolver `{"ok":true,...}`.
9. Inicia sesión con el usuario y contraseña que acabas de crear.

## Configuración
- `APP_DEBUG=false` en uso normal. Solo activa `true` temporalmente en entorno local.
- `SENSOR_MODE=simulado`: el frontend recibido no contiene controlador ni protocolo de comunicación con un sensor físico. La ruta devuelve temperatura simulada y la identifica como tal.
- `CAPACIDAD_MAX`, `FACTOR_NETO` y `META_DIARIA` deben mantenerse coordinados con las constantes de `js/api.js`.
- La ruta API se configura en `js/api.js` mediante `BASE_URL: 'backend/public'`.

## Endpoints que consume el frontend
| Método | Ruta | Función |
|---|---|---|
| POST | `/auth/login` | Autentica y entrega token |
| GET | `/auth/me` | Valida token de sesión |
| POST | `/auth/logout` | Revoca token |
| GET | `/catalogos` | Obras y flota activas |
| GET | `/despachos/siguiente-ticket` | Próximo correlativo |
| GET | `/sensores/tolva/temperatura?mezcla=caliente` | Lectura simulada |
| POST | `/despachos` | Registra salida |
| GET | `/despachos?estado=transito` | Lista en tránsito |
| PATCH | `/despachos/{id}/entrega` | Confirma entrega |
| GET | `/reportes/despachos?rango=hoy|semana|mes` | Reportes |

## Seguridad
- Contraseñas con `password_hash` y `password_verify`.
- Tokens aleatorios de 256 bits; solo se guarda su SHA-256 en la base.
- Consultas PDO preparadas.
- Validaciones en servidor y autorización Bearer.
- Auditoría de inicio/cierre de sesión, registro y entrega.
- No expongas `backend/.env` ni habilites listado de directorios.
- En producción usa HTTPS, credenciales MySQL de privilegio mínimo y copias de seguridad.

## Modelo de datos
- `roles`, `usuarios`: identidad y nivel.
- `obras`, `flota`: catálogos utilizados por los formularios.
- `despachos`: ticket, pesaje, mezcla, temperatura, destino, estado y operador.
- `ticket_counter`: correlativo seguro frente a registros simultáneos.
- `api_tokens`: sesiones con vencimiento.
- `audit_logs`: trazabilidad de operaciones.

## Alcance funcional y pendientes reales
La aplicación recibida contiene los módulos Nuevo Despacho, En Ruta y Reportes. El backend implementa sus operaciones y mantiene los catálogos iniciales incluidos en `js/api.js`. No hay pantalla para administrar usuarios, obras o flota; tampoco se recibió documentación del protocolo de un sensor físico. Esas funciones no se inventan y pueden añadirse en una etapa posterior.
