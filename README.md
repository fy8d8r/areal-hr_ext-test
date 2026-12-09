# areal-hr_ext-test

Веб-приложение для специалиста по кадрам: учёт сотрудников в нескольких организациях.

## Инструментарий

| Что | Выбор |
|---|---|
| Операционная система | Windows 11 + WSL2 |
| IDE | Visual Studio Code |
| Клиент БД | DBeaver |
| PostgreSQL 17 | Docker-контейнер через Docker Desktop |
| Backend | Node.js 22, NestJS 10 |
| Frontend | Vue 3.5, Quasar, Vite |
| Контейнеры | Docker, Docker Compose |

### Запуск PostgreSQL

```bash
cp .env.example .env
docker compose up -d db
docker compose ps
docker compose down
```

Данные БД сохраняются в docker volume `pgdata`. Подключение из DBeaver: хост `localhost`, порт и учётные данные из `.env`.

## Структура проекта

```
areal-hr_ext-test/
├── api/              backend (NestJS)
│   └── migrations/   миграции БД (node-pg-migrate)
├── app/              frontend (Vue + Quasar)
├── containers/       Dockerfile для api и app
├── docs/             документация и схема БД
├── .env.example
├── docker-compose.yml
└── README.md
```

## Схема базы данных

Исходник: `docs/db-schema.drawio`. Изображение: `docs/db-schema.png`.

![Схема БД](docs/db-schema.png)

Во всех таблицах используется мягкое удаление (поле `deleted_at`).

