# Контекст Flow по подсистемам

Открывай раздел, относящийся к задаче. Источник актуального поведения — код и конфигурация.

## Backend и данные

NestJS 11, Express, Prisma 7, PostgreSQL, Redis, MinIO. Модули в `backend/src`: `auth` (включая подтверждение почты и восстановление), `user`, `ad`, `chat`, `review`, `media`, `admin`. HTTP и глобальный ValidationPipe настраиваются в `main.ts`. Swagger — `/docs` внутри backend. Публичный префикс `/api` добавляет nginx. При правке API сверяй controller, DTO, guard, service и клиент в `frontend/src/api`.

Схема — `backend/prisma/schema.prisma`. Runtime использует `@prisma/client`. Для моделей с `deletedAt` учитывай мягкое удаление. `Ad` хранит автора, отправителя, получателя и курьера отдельно. Отклик создаёт чат и сообщение `AD_RESPONSE`. Выбор курьера переводит отклик в `SELECTED`, его подтверждение назначает курьера, переводит отклик в `ACCEPTED` и отклоняет остальные. Завершение объявления отменяет ожидающие отклики. У токена `RECIPIENT_INVITE` поле `email` хранит ID объявления. Рейтинги заказчика и курьера считаются отдельно.

## Frontend и сессия

Next.js 16 App Router и React 19. Маршруты — `src/app`, экраны — `src/views`, переиспользуемые части — `src/widgets`, `src/entities`, `src/components`, `src/ui-kit`. Состояние — Zustand, формы — React Hook Form и Zod, UI — Gravity UI и CSS Modules.

Express хранит сессии в Redis, ID пользователя находится в `req.session.userId`. `frontend/src/proxy.ts` проверяет сессию через `/auth/me`. Гостю открыты главная, вход, подтверждение email и смена пароля. Другие страницы ведут на вход с локальным адресом возврата. При активной сессии `/auth` перенаправляет дальше. Backend проверяет права отдельно.

Клиентский Axios передаёт cookies, серверный экземпляр передаёт cookie текущего запроса. Для серверных запросов используется `INTERNAL_API_HOST`, если он задан. `NEXT_PUBLIC_API_HOST` используется клиентом и нужен при сборке. Вспомогательный `NEXT_PUBLIC_SESSION_KEY` публичен и не используется в production. ApiProvider при определённых условиях включает `/api-proxy`, но серверный Axios и Socket.IO эту ветку не наследуют.

## Чаты

Протокол описан в [backend/docs/chat-ws.md](../backend/docs/chat-ws.md). Точки входа — `backend/src/chat/chat.gateway.ts`, `chat.service.ts` и `frontend/src/utils/hooks/use-chat-socket.ts`. Socket.IO использует namespace `/chat` и комнату `user:<userId>`. История и файлы идут через HTTP с проверкой участия. Сессии HTTP и WebSocket настраиваются отдельно. При изменении API URL сверяй, как клиент строит Socket.IO path и как его проксирует nginx.

## Запуск и проверка

Локально установи зависимости через `npm ci` отдельно во frontend и backend. Сервисы разработки описаны в `docker-compose.yml`; нужны PostgreSQL, Redis, MinIO и локальные значения переменных. Для локального запуска есть `backend: npm run start:dev` и `frontend: npm run dev`. Prisma client генерируется при установке backend. Перед синхронизацией схемы проверь целевую БД.

Для изменений приложения используй `npm run build` соответствующего пакета. Backend lint и format изменяют файлы. У backend команда `start:prod` и Dockerfile указывают разные пути к точке входа; сверяй фактический результат сборки, если меняешь запуск.

Production и адреса сервисов описаны в [deployment/README.md](../deployment/README.md). Для нового VPS используется `compose.production.yml`. Старый workflow в `.github/workflows` не является инструкцией для ручного production-деплоя.
