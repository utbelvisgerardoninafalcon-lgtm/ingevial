<div align="center">

# INGEVIAL
### Sistema Integrado de Básculas · Planta Central de Mezclas

**Gestión de despachos, obras, flota, tickets y seguimiento de entregas de mezcla asfáltica.**

![PHP](https://img.shields.io/badge/PHP-Backend-777BB4?logo=php&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-Database-4479A1?logo=mysql&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-Frontend-F7DF1E?logo=javascript&logoColor=black)
![Estado](https://img.shields.io/badge/Estado-En%20desarrollo-orange)

</div>

---

## 📚 Índice

1. [¿Qué es INGEVIAL?](#-1-qué-es-ingevial)
2. [¿Para qué sirve?](#-2-para-qué-sirve)
3. [Módulos principales](#-3-módulos-principales)
4. [Tecnologías](#-4-tecnologías)
5. [Requisitos](#-5-requisitos)
6. [Descargar e instalar Laragon](#-6-descargar-e-instalar-laragon)
7. [Instalar INGEVIAL](#-7-instalar-ingevial)
8. [Instalar la base de datos](#-8-instalar-la-base-de-datos-en-phpmyadmin)
9. [Configurar PHP y MySQL](#-9-configurar-la-conexión-phpmysql)
10. [Iniciar el sistema](#-10-iniciar-el-sistema)
11. [Manual de uso](#-11-manual-de-uso)
12. [Flujo del sistema](#-12-flujo-general)
13. [Base de datos y relaciones](#-13-base-de-datos-y-relaciones)
14. [Seguridad y respaldos](#-14-seguridad-y-respaldos)
15. [Solución de problemas](#-15-solución-de-problemas)
16. [Derechos de autor](#-16-derechos-de-autor-y-licencia)
17. [Contacto](#-17-contacto)

---

## 🏗️ 1. ¿Qué es INGEVIAL?

**INGEVIAL – Sistema Integrado de Básculas** es una aplicación web orientada a organizar y controlar los despachos de mezcla asfáltica desde una planta central hacia diferentes obras.

Centraliza los datos de cada operación: vehículo, conductor, tipo de mezcla, volumen, temperatura registrada, obra de destino, ticket y estado de entrega.

Su finalidad es facilitar el control operativo, mantener la trazabilidad de los despachos y disponer de información organizada para consultas y reportes.

## 🎯 2. ¿Para qué sirve?

- Registrar despachos de mezcla asfáltica.
- Administrar obras, direcciones y ubicaciones geográficas.
- Administrar vehículos, placas y conductores.
- Registrar cantidades de mezcla en metros cúbicos.
- Registrar la temperatura manualmente mientras no exista un sensor integrado.
- Generar tickets correlativos.
- Consultar despachos en tránsito.
- Confirmar entregas en obra.
- Consultar reportes por periodo, tipo de mezcla, destino y estado.
- Identificar usuarios responsables de las operaciones, según la auditoría implementada.

> [!IMPORTANT]
> La temperatura se registra manualmente mientras no exista un sensor físico integrado. No debe interpretarse como lectura automática ni como calibración del equipo.

## 🧩 3. Módulos principales

| Módulo | Función |
|---|---|
| Inicio de sesión | Acceso mediante usuario y contraseña. |
| Panel principal | Accesos y resumen operativo, según la versión instalada. |
| Obras y destinos | Registro de obras, dirección, municipio, departamento y referencias. |
| Mapa / GPS | Selección de coordenadas y autocompletado cartográfico cuando está disponible. |
| Flota | Administración de conductores, placas y disponibilidad. |
| Nuevo despacho | Registro de mezcla, volumen, temperatura, vehículo y destino. |
| Tickets | Identificación de cada operación. |
| En ruta | Consulta de despachos pendientes de entrega. |
| Entrega | Confirmación de recepción en obra. |
| Reportes | Consolidación de cantidades y operaciones. |
| Usuarios y roles | Cuentas y perfiles, según permisos configurados. |

## 🛠️ 4. Tecnologías

| Tecnología | Uso |
|---|---|
| PHP | Backend, validaciones y acceso a datos. |
| MySQL | Base de datos relacional. |
| phpMyAdmin | Administración visual de MySQL e importación SQL. |
| HTML5 / CSS3 | Estructura y presentación web. |
| Bootstrap | Componentes e interfaz adaptable, si está incluido en la versión. |
| JavaScript | Interacciones del frontend. |
| Leaflet / OpenStreetMap | Mapa, si está habilitado en la versión. |
| Laragon | Entorno local para Windows. |

### Arquitectura

```mermaid
flowchart LR
    U[Usuario] --> F[Frontend web]
    F <-->|HTTP / JSON| P[Backend PHP]
    P <-->|SQL| DB[(MySQL)]
    PMA[phpMyAdmin] -->|Administración| DB
```

El frontend no debe conectarse directamente a MySQL. Las solicitudes pasan por el backend, que valida los datos y ejecuta las operaciones. phpMyAdmin es una herramienta administrativa, no el motor de base de datos.

## 💻 5. Requisitos

- Windows 10 u 11 de 64 bits.
- Laragon.
- Apache.
- PHP compatible con el código del proyecto.
- MySQL compatible con el archivo SQL.
- phpMyAdmin.
- Navegador actualizado.
- Carpeta del proyecto INGEVIAL.
- Archivo SQL de la base de datos correspondiente a la misma versión.

> [!WARNING]
> Verifica las versiones de PHP y MySQL requeridas por el proyecto antes de instalar. No todas las versiones son necesariamente compatibles entre sí.

## ⬇️ 6. Descargar e instalar Laragon

Laragon es un entorno de desarrollo local para Windows que permite gestionar servicios como Apache, PHP y MySQL.

### 6.1 Descargar

Descarga Laragon desde su sitio oficial:

**[https://laragon.org/download/](https://laragon.org/download/)**

Consulta también la [guía oficial de instalación](https://laragon.org/docs/install).

### 6.2 Instalar

1. Ejecuta el instalador descargado.
2. Selecciona el idioma, si corresponde.
3. Elige una carpeta de instalación; por ejemplo, `C:\laragon`.
4. Continúa con el asistente.
5. Finaliza la instalación y abre Laragon.

### 6.3 Iniciar servicios

1. Abre Laragon.
2. Presiona **Start All**.
3. Comprueba que Apache y MySQL estén iniciados.

### 6.4 Agregar phpMyAdmin

Según la edición y versión, phpMyAdmin puede no estar instalado. Si no aparece:

1. Abre el menú de Laragon.
2. Entra en **Tools → Quick add**.
3. Selecciona `phpmyadmin` o una versión compatible.
4. Espera a que finalice la instalación.

Guía oficial: [Operaciones de Laragon](https://laragon.org/docs/operations).

### 6.5 Abrir phpMyAdmin

En el navegador ingresa:

```text
http://localhost/phpmyadmin
```

Utiliza las credenciales configuradas en tu instalación local de MySQL. No asumas que todos los equipos utilizan la misma contraseña.

## 📦 7. Instalar INGEVIAL

1. Descarga el repositorio o recibe la carpeta del proyecto.
2. Si recibiste un ZIP, extráelo.
3. Copia la carpeta principal dentro de:

```text
C:\laragon\www\
```

Ejemplo:

```text
C:\laragon\www\ingevial\
```

4. Conserva la estructura interna de carpetas.
5. Localiza el archivo de configuración de la conexión PHP–MySQL.
6. Revisa los datos de host, puerto, base de datos, usuario y contraseña.

La estructura exacta de carpetas debe corresponder al repositorio real. No se deben inventar rutas ni mover archivos sin revisar sus referencias.

## 🗄️ 8. Instalar la base de datos en phpMyAdmin

> [!IMPORTANT]
> Para este paso necesitas el archivo `.sql` correspondiente a la versión del proyecto que estás instalando. El nombre y la ubicación exactos deben verificarse en el paquete entregado.

### Paso 1. Crear la base

1. Abre phpMyAdmin.
2. Selecciona **Nueva**.
3. Escribe el nombre:

```text
ingevial_db
```

4. Selecciona una intercalación compatible, por ejemplo `utf8mb4_unicode_ci` si el archivo y el motor lo admiten.
5. Presiona **Crear**.

### Paso 2. Importar el SQL

1. Selecciona la base `ingevial_db`.
2. Abre **Importar**.
3. Presiona **Seleccionar archivo**.
4. Elige el archivo SQL del proyecto.
5. Mantén el formato SQL.
6. Presiona **Importar** o **Continuar**.

### Paso 3. Comprobar la importación

En la pestaña SQL ejecuta:

```sql
SHOW TABLES;
```

También puedes revisar las estructuras:

```sql
DESCRIBE usuarios;
DESCRIBE obras;
DESCRIBE flota;
DESCRIBE despachos;
```

Si aparecen las tablas y sus columnas, la importación se realizó. Revisa los mensajes de phpMyAdmin para detectar errores o importaciones incompletas.

## ⚙️ 9. Configurar la conexión PHP/MySQL

La aplicación debe conectarse a la base `ingevial_db`.

Ejemplo de parámetros locales:

| Parámetro | Ejemplo |
|---|---|
| Host | `127.0.0.1` |
| Puerto | `3307` |
| Base de datos | `ingevial_db` |
| Usuario | El usuario configurado en MySQL |
| Contraseña | La contraseña configurada en MySQL |

Ejemplo orientativo con PDO:

```php
<?php

$host = '127.0.0.1';
$port = '3307';
$db   = 'ingevial_db';
$user = 'TU_USUARIO_MYSQL';
$pass = 'TU_PASSWORD_MYSQL';

$dsn = "mysql:host=$host;port=$port;dbname=$db;charset=utf8mb4";

$options = [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES => false,
];

try {
    $pdo = new PDO($dsn, $user, $pass, $options);
} catch (PDOException $e) {
    error_log($e->getMessage());
    exit('No se pudo conectar con la base de datos.');
}
```

Este fragmento es una referencia. No reemplaces el archivo de conexión existente sin revisar cómo lo utiliza el backend del proyecto.

**Nunca publiques en GitHub:** contraseñas, tokens, claves privadas, archivos `.env` reales ni datos operativos sensibles.

## 🚀 10. Iniciar el sistema

1. Abre Laragon.
2. Presiona **Start All**.
3. Verifica Apache y MySQL.
4. Abre el navegador.

Si la carpeta se llama `ingevial`, prueba:

```text
http://localhost/ingevial/
```

Si están habilitados los virtual hosts automáticos, Laragon también puede generar una dirección local como:

```text
http://ingevial.test
```

Utiliza la dirección que corresponda a tu configuración.

---

# 📘 11. Manual de uso

## 11.1 Inicio de sesión

1. Abre la dirección local del sistema.
2. Escribe tu usuario.
3. Introduce tu contraseña.
4. Presiona **Iniciar sesión**.

El backend debe verificar las credenciales, la vigencia de la cuenta y los permisos correspondientes.

Las credenciales iniciales dependen de los usuarios creados en la base de datos. No se debe asumir que existe un usuario predeterminado.

## 11.2 Gestión de obras y destinos

Este módulo registra los lugares donde se entregará la mezcla.

1. Abre **Obras y destinos**.
2. Selecciona **Nueva obra**.
3. Introduce el nombre de la obra.
4. Marca el punto en el mapa o utiliza el GPS.
5. Revisa la dirección, localidad, municipio y departamento que recupere el servicio cartográfico.
6. Completa la referencia adicional.
7. Guarda el registro.

El autocompletado depende de la conexión y disponibilidad del servicio de geocodificación.

### Quitar una ubicación

Si la versión dispone de esta función:

1. Abre la obra.
2. Selecciona la opción para quitar ubicación.
3. Confirma la acción.
4. Comprueba que la obra siga registrada.

Quitar coordenadas no debe confundirse con eliminar la obra ni sus despachos históricos.

## 11.3 Gestión de flota

1. Ingresa a **Flota**.
2. Selecciona agregar vehículo.
3. Registra la placa.
4. Registra el conductor.
5. Guarda.
6. Verifica el registro en el listado.

Los vehículos inactivos no deberían ofrecerse para nuevos despachos si esa regla está habilitada en el backend.

## 11.4 Registrar un despacho

1. Abre **Nuevo despacho**.
2. Selecciona la volqueta o introduce los datos disponibles.
3. Selecciona el tipo de mezcla.
4. Introduce la cantidad en metros cúbicos.
5. Registra la temperatura, cuando corresponda.
6. Selecciona la obra de destino.
7. Indica el uso de lona.
8. Revisa los datos.
9. Presiona **Guardar despacho**.

El backend debe validar y guardar la operación.

### Temperatura

Mientras no exista un sensor integrado, el operador introduce manualmente la lectura obtenida con un instrumento externo. El valor se expresa en °C. No debe presentarse como una lectura automática.

### Cantidad y volumen neto

El volumen neto solo debe calcularse mediante una regla técnica documentada. Si existe un factor de descuento, debe mostrarse su valor y justificación. No se debe presentar un volumen calculado como si fuera una medición física independiente.

## 11.5 Ticket

Después de guardar correctamente el despacho, el sistema puede generar un ticket según el formato configurado.

Puede incluir:

- Número de ticket.
- Fecha y hora.
- Placa y conductor.
- Tipo de mezcla.
- Volumen registrado.
- Temperatura.
- Obra de destino.
- Estado.

El número correlativo debe generarse de forma segura para evitar duplicaciones.

## 11.6 Despachos en tránsito

1. Ingresa a **En ruta** o **Despachos activos**.
2. Busca por ticket, placa o conductor, según los filtros disponibles.
3. Selecciona el despacho.
4. Revisa sus datos y destino.

El estado `transito` identifica una operación pendiente de confirmación de entrega, según el esquema descrito.

## 11.7 Confirmar entrega

1. Busca el despacho.
2. Verifica ticket, placa y obra.
3. Selecciona confirmar entrega.
4. Confirma la operación.

El sistema debe actualizar el estado a `entregado` y registrar fecha y hora cuando esa operación esté implementada.

## 11.8 Reportes

1. Ingresa a **Reportes**.
2. Selecciona el periodo.
3. Consulta los indicadores.
4. Revisa el detalle de despachos.
5. Utiliza las opciones de impresión o exportación disponibles.

Los reportes pueden mostrar cantidades, tipos de mezcla, temperaturas, destinos y estados.

---

## 🔄 12. Flujo general

```mermaid
flowchart TD
    A[Inicio de sesión] --> B[Seleccionar módulo]
    B --> C[Administrar obras y flota]
    C --> D[Registrar despacho]
    D --> E[Validar información]
    E --> F[Generar ticket y guardar]
    F --> G[Despacho en tránsito]
    G --> H{¿Llegó a la obra?}
    H -- No --> G
    H -- Sí --> I[Confirmar entrega]
    I --> J[Actualizar estado]
    J --> K[Consultar reportes]
```

## 🗃️ 13. Base de datos y relaciones

En el diagrama de estructura compartido se identificaron **ocho tablas principales**:

| Tabla | Función |
|---|---|
| `roles` | Perfiles de usuario. |
| `usuarios` | Cuentas y datos de acceso. |
| `api_tokens` | Tokens de autenticación. |
| `audit_logs` | Registro de acciones. |
| `flota` | Conductores, placas y disponibilidad. |
| `obras` | Obras y ubicaciones geográficas. |
| `despachos` | Operaciones de despacho. |
| `ticket_counter` | Control de numeración correlativa. |

### Modelo de relaciones

```mermaid
erDiagram
    ROLES ||--o{ USUARIOS : asigna
    USUARIOS ||--o{ API_TOKENS : posee
    USUARIOS ||--o{ AUDIT_LOGS : genera
    USUARIOS ||--o{ DESPACHOS : registra
    OBRAS ||--o{ DESPACHOS : recibe
```

**Lectura:**

- Un rol puede asignarse a muchos usuarios.
- Un usuario puede tener varios tokens.
- Un usuario puede generar muchos registros de auditoría.
- Un usuario puede registrar muchos despachos.
- Una obra puede recibir muchos despachos.

> [!IMPORTANT]
> Este modelo se reconstruyó a partir del diagrama compartido. Verifica las claves foráneas reales mediante `INFORMATION_SCHEMA` o `SHOW CREATE TABLE`. No se identificó una FK directa entre `flota` y `despachos`. Una tabla de historial de temperaturas también sería una ampliación, no una tabla confirmada.

## 🔐 14. Seguridad y respaldos

### Buenas prácticas

- Guardar contraseñas con `password_hash()` y verificarlas con `password_verify()`.
- Utilizar consultas preparadas.
- Validar sesión, tokens y permisos en el backend.
- No publicar credenciales.
- Utilizar HTTPS en producción.
- Mantener PHP, MySQL y dependencias actualizados.
- Restringir el acceso a la auditoría.

### Exportar un respaldo

1. Selecciona `ingevial_db` en phpMyAdmin.
2. Abre **Exportar**.
3. Selecciona el método rápido o personalizado.
4. Elige formato SQL.
5. Descarga el archivo y guárdalo en un lugar seguro.

### Restaurar

1. Selecciona la base de destino.
2. Abre **Importar**.
3. Selecciona el archivo `.sql`.
4. Ejecuta la importación.
5. Verifica tablas y registros.

Realiza un respaldo antes de modificar tablas o importar una nueva versión.

## 🧰 15. Solución de problemas

| Problema | Posible causa | Qué revisar |
|---|---|---|
| Apache no inicia | Puerto ocupado | Puertos 80 y 443. |
| MySQL no inicia | Otro servicio MySQL | Puerto 3306 y servicios activos. |
| Error de conexión PHP | Credenciales incorrectas | Host, puerto, usuario, contraseña y base. |
| No existe `ingevial_db` | Base no creada | Crear e importar el SQL correcto. |
| No aparecen tablas | Importación incompleta | Revisar el resultado de phpMyAdmin. |
| Error 404 | Ruta incorrecta | Carpeta dentro de `www` y URL. |
| Error 500 | Error PHP | Registros de Apache y PHP. |
| No inicia sesión | Credenciales o cuenta | Usuario, estado y hash. |
| No guarda una obra | Sesión o validación | Respuesta del backend y registros PHP. |
| No carga el mapa | Servicio o conexión | Internet y consola del navegador. |

---

## ©️ 16. Derechos de autor y licencia

**INGEVIAL – Sistema Integrado de Básculas**

© **2026 ELVIS GERARDO NINA FALCON**. Todos los derechos reservados.

El código fuente, la estructura, el diseño de interfaz, la documentación y los componentes originales del sistema están protegidos por los derechos de autor que correspondan a sus respectivos titulares.

Queda prohibida la reproducción, distribución, modificación o comercialización del sistema sin autorización del titular, salvo que exista una licencia escrita que permita expresamente esas actividades.

### Completar antes de publicar

| Dato | Información |
|---|---|
| Titular legal | `Elvis Gerardo Nina Falcon` |
| Autor / desarrollador | `Elvis Gerardo Nina Falcon` |
| Año de creación | `2026` |
| Licencia | `Todos los derechos reservados / licencia elegida` |
| Empresa o institución | `INGEVIAL` |

> [!WARNING]
> Completa los datos de titularidad antes de publicar. La autoría legal debe corresponder a quien posee los derechos sobre el código y los componentes originales. Si se incluyen bibliotecas de terceros, deben respetarse sus licencias y avisos.
>
> Si deseas restringir la reutilización del código, no agregues una licencia abierta como MIT por defecto. La publicación en GitHub no concede automáticamente permiso para reutilizar el código.

## 📬 17. Contacto

Para consultas, soporte técnico, reportes de errores o solicitudes de autorización:

| Canal | Información |
|---|---|
| Responsable | `Elvis Gerardo Nina Falcon` |
| Correo | `utb.elvisgerardoninafalcon@gamil.com` |
| Teléfono / WhatsApp | `79514318` |
| Repositorio | `https://github.com/utbelvisgerardoninafalcon-lgtm` |

---

<div align="center">

### INGEVIAL
**Sistema Integrado de Básculas**

*Control, trazabilidad y gestión de despachos de mezcla asfáltica.*

© 2026 - ELVIS GERARDO NINA FALCON. Todos los derechos reservados.

</div>
