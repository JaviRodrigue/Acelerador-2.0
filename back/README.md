# Acelerador 2.0 — Backend

API REST desarrollada con NestJS, TypeORM y PostgreSQL.

## Requisitos

- Node.js
- pnpm
- Docker con Docker Compose

## Configuración local

```bash
cp .env.example .env
pnpm install
docker compose up -d
pnpm migration:run
pnpm start:dev
```

La API utiliza el puerto definido en `PORT`. La documentación Swagger queda
disponible en `/api`.

## Base de datos

El esquema se administra con dos piezas:

- `database/init.sql`: baseline para inicializar un volumen Docker vacío.
- `src/database/migrations`: cambios incrementales para bases nuevas y
  existentes.

Después de actualizar la rama o crear una base nueva, ejecutar:

```bash
pnpm migration:show
pnpm migration:run
```

Para revertir únicamente la última migración:

```bash
pnpm migration:revert
```

Para comparar las entidades TypeORM con el esquema real sin modificar datos:

```bash
pnpm schema:log
```

`DB_SYNCHRONIZE` debe permanecer en `false`. Los cambios de esquema se realizan
mediante migraciones revisables; no mediante sincronización automática.

## Comandos principales

```bash
pnpm build
pnpm lint
pnpm test
pnpm test:e2e
pnpm start:dev
```

## Estructura

```text
src/
├── database/
│   ├── migrations/
│   ├── data-source.ts
│   └── typeorm.config.ts
└── domain/
    ├── auth/
    ├── edition/
    ├── evaluation/
    ├── organization/
    ├── project/
    ├── team/
    └── user/
```
