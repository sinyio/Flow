# Backend и инфраструктура — карта навигации

Базовый путь кода: `backend/src/`. Открывай нужный модуль напрямую вместо обхода дерева.

## Модули и контроллеры

| Модуль | HTTP / WS префикс | Ключевые файлы |
| --- | --- | --- |
| `auth` | `/auth` | `auth.controller.ts`, `auth.service.ts`, `guards/auth.guard.ts`, `roles.guard.ts`, `decorators/` |
| `auth/email-confirmation` | `/auth/email-confirmation` | `email-confirmation.controller.ts`, `email-confirmation.service.ts`, `dto/` |
| `user` | `/users` | `user.controller.ts`, `user.service.ts`, `dto/` |
| `ad` | `/ads` | `ad.controller.ts`, `ad.service.ts`, `guards/can-edit.guard.ts`, `dto/`, `types.ts` |
| `chat` | `/chats`, WS `/chat` | `chat.controller.ts`, `chat.gateway.ts`, `chat.service.ts`, `chat.constants.ts`, `dto/` |
| `review` | `/review` | `review.controller.ts`, `review.service.ts`, `dto/` |
| `media` | `/media` | `media.controller.ts`, `media.service.ts`, `guards/can-edit-post.guard.ts`, `can-edit-comment.guard.ts` |
| `admin` | `/admin` | `admin.controller.ts`, `admin.service.ts`, `guards/admin.guard.ts`, `dto/` |

## Базовые сервисы и конфиг (`backend/src/`)

- Точка входа: `main.ts`, `app.module.ts`, `express-session.d.ts`
- Конфигурация: `config/cors.config.ts`, `config/mailer.config.ts`
- БД: `prisma/prisma.module.ts`, `prisma/prisma.service.ts`
- Файлы (MinIO): `s3/s3.module.ts`, `s3/s3.service.ts`
- Почта: `mail/mail.module.ts`, `mail/mail.service.ts`, `mail/templates/` (`confirmation.template.tsx`, `password-reset.template.tsx`)
- Общее: `common/dto/pagination.dto.ts`, `common/helpers/`, `common/swagger-examples.ts`, `common/types.ts`, `decorators/is-passwords.decorator.ts`, `utils/` (`is-dev.util.ts`, `ms.util.ts`, `parse-boolean.util.ts`)

## Prisma (`backend/prisma/schema.prisma`)

- Модели: `User`, `Token`, `Ad`, `AdResponse`, `Chat`, `ChatMember`, `Message`, `MessageFile`, `Review`, `MediaPost`, `MediaPostLike`, `MediaPostFavorite`, `MediaComment`, `MediaCommentLike`, `Complaint`
- Enum: `Gender`, `UserRole`, `TokenType`, `AdStatus`, `Packaging`, `AdResponseStatus`, `ChatRole`, `MessageType`, `ReviewType`, `ComplaintType`

## Инфраструктура и деплой (корень и `deployment/`)

- Локальный запуск: `docker-compose.yml`, `backend/package.json`, `frontend/package.json`
- Production: `compose.production.yml`, `nginx/nginx.conf`, `minio/Dockerfile`, `backend/Dockerfile`, `frontend/Dockerfile`
- Скрипты деплоя: `deployment/README.md`, `deployment/bootstrap.cjs`, `deployment/seed-demo.cjs`, `deployment/smoke.cjs`
