# Ferrova

Catálogo de materiales de construcción y sistema de inventario desarrollado con React, Vite, Bootstrap, Express y PostgreSQL.

## Requisitos

- Node.js 22.12 o superior.
- PostgreSQL (probado con la versión 19).
- pgAdmin o un cliente SQL para cargar la base de datos.

## Instalación

Desde la raíz del proyecto:

```bash
npm ci
```

En pgAdmin:

1. Conectarse al servidor PostgreSQL con el usuario `postgres`.
2. Abrir Query Tool en la base `postgres` y ejecutar `database/01_crear_base.sql` una sola vez.
3. Abrir un nuevo Query Tool conectado a `ferrova` y ejecutar completo `database/ferrova-dump.sql` sobre la base vacía. El respaldo carga las tablas y los datos; no borra tablas existentes.

Crear un archivo llamado `.env` dentro de `server` y escribir únicamente la contraseña del usuario PostgreSQL `postgres` de ese computador:

```dotenv
PGPASSWORD="CONTRASEÑA_DE_POSTGRESQL_DE_ESTE_COMPUTADOR"
```

La conexión utiliza por defecto `127.0.0.1:5432`, base `ferrova` y usuario `postgres`. Si el servidor utiliza otro host, puerto o usuario, se pueden agregar `PGHOST`, `PGPORT` o `PGUSER` al mismo archivo.


## Ejecución

```bash
npm run check:db
npm run dev
```

- Aplicación: http://localhost:5173
- API: http://localhost:3001/api
- Acceso del personal: http://localhost:5173/ingresar



## Usuarios de demostración

| Rol           | Usuario     | Contraseña    |
| ------------- | ----------- | ------------- |
| Administrador | `admin`     | `Admin1234!`  |
| Bodeguero     | `bodeguero` | `Bodega1234!` |

El administrador gestiona materiales, precios, entradas de mercadería y usuarios. El bodeguero consulta existencias y precios, registra ventas y revisa sus propios movimientos.


Fotografías de materiales: [Barraca MyC](https://barracamyc.cl/). Ferrova es una marca ficticia para este proyecto.
