# Flow — рабочий контекст

Сервис доставки посылок. Frontend — Next.js 16, React, TypeScript. Backend — NestJS, Prisma, PostgreSQL. Сессии — Redis, файлы — MinIO.

| Задача | Начни здесь |
| --- | --- |
| Страница, форма, store, UI | [Карта frontend](docs/frontend-map.md) |
| Модуль API, guard, Prisma, infra | [Карта backend](docs/backend-map.md) |
| Вход и доступ к страницам | `frontend/src/proxy.ts`, `frontend/src/app/auth`, `backend/src/auth` |
| Чат и файлы | [Протокол чатов](backend/docs/chat-ws.md) |
| Архитектура, инварианты и запуск | [Контекст по подсистемам](docs/project-context.md) |
| Production flowcarry.ru | [Инструкция развёртывания](deployment/README.md) |

- Сначала открой нужную карту (`frontend-map.md` / `backend-map.md`) или `project-context.md`, затем ищи узко (`rg` или `Select-String`) и читай только нужные диапазоны строк. Не перечитывай весь проект.
- Не открывай lock-файлы, сгенерированный Prisma-код и артефакты сборки целиком. Схему меняй в `schema.prisma`.
- Frontend и backend — отдельные npm-проекты. Проверяй затронутый пакет, для сборки используй `npm run build`. Backend lint и format изменяют файлы.
- Для production используй `compose.production.yml`. Перед изменениями Prisma проверь целевую БД. Секреты из `.env` не выводи и не записывай в контекст.
- После изменений обновляй раздел, которого они касаются. Здесь держи только карту проекта и общие правила.
