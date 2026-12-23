# Frontend — карта навигации

Базовый путь: `frontend/src/`. Открывай нужный узел напрямую вместо обхода дерева.

## Маршруты (`app/` → `views/`)

| URL | Страница (`app/`) | Экран (`views/`) |
| --- | --- | --- |
| `/` | `app/page.tsx` | `views/feed` |
| `/feed` | `app/feed/page.tsx` | `views/feed` |
| `/ads` | `app/ads/page.tsx` | `views/ad/create` |
| `/ads/preview` | `app/ads/preview/page.tsx` | `views/ad/preview` |
| `/ads/[id]` | `app/ads/[id]/page.tsx` | `views/ad/view.tsx` |
| `/ads/[id]/edit` | `app/ads/[id]/edit/page.tsx` | `views/ad/edit` |
| `/auth` | `app/auth/page.tsx` | `views/authorization` |
| `/auth/new-verification` | `app/auth/new-verification/page.tsx` | `views/authorization/new-verification` |
| `/auth/password-reset` | `app/auth/password-reset/page.tsx` | `views/authorization/password-reset` |
| `/chats`, `/chats/[chatId]` | `app/chats/page.tsx`, `[chatId]/page.tsx` | `views/chats/layout` |
| `/media` | `app/media/page.tsx` | `views/media` |
| `/media/posts/new`, `[id]`, `[id]/edit` | `app/media/posts/.../page.tsx` | `views/media` |
| `/profile`, `/profile/[id]` | `app/profile/page.tsx`, `[id]/page.tsx` | `views/profile` |
| `/profile/settings`, `[slug]` | `app/profile/settings/.../page.tsx` | `views/profile/settings` |
| `/invitation/[token]` | `app/invitation/[token]/page.tsx` | `views/invitation` |
| `/review/create` | `app/review/create/page.tsx` | `views/review/create` |
| `/admin`, `/admin/[tab]` | `app/admin/page.tsx`, `[tab]/page.tsx` | `views/admin` |
| `/privacy-policy` | `app/privacy-policy/page.tsx` | — |

Глобальный каркас: `app/layout.tsx`, `app/error.tsx`, `app/not-found.tsx`, `src/proxy.ts` (проверка сессии).

## API-клиенты (`api/` и `contexts/`)

- `api/auth`: `login`, `register`, `logout`, `me`, `email-confirmation`, `password-reset`, `send-password-reset-token`
- `api/ads`: `get-ads`, `get-ad-by-id`, `get-ads-by-user`, `get-popular-routes`, `create-ad`, `update-ad`, `delete-ad`, `respond-to-ad`, `assign-courier`, `confirm-courier`, `remove-courier`, `remove-recipient`, `complete-ad`, `generate-recipient-invite`, `accept-recipient-invite`
- `api/chats`: `get-chats`, `get-messages`
- `api/media`: `get-posts`, `get-post-by-id`, `create-post`, `patch-post`, `delete-post`, `add-post-view`, `get-post-comments`, `create-comment`, `patch-comment`, `delete-comment`
- `api/reviews`, `api/user`, `api/admin` (`create-complaint`, `get-complaints`)
- HTTP/SSR: `contexts/api-context/context.tsx`, `utils/server-data-provider.tsx`, `utils/load-api-resource.ts`

## Состояние, хуки и утилиты (`utils/`)

- Stores (Zustand): `utils/stores/authorization`, `chats`, `create-ad-draft`, `current-user`
- Hooks: `utils/hooks/use-chat-socket.ts`, `use-media-query.ts`, `use-responsive.ts`, `use-isomorphic-layout-effect.ts`
- Доступ и сессия: `src/proxy.ts`, `utils/is-protected-path.ts`, `utils/auth-events.ts`, `utils/session-not-found.ts`
- Прочее: `build-search-url.ts`, `load-profile-tabs-data.ts`, `format-user-name.ts`, `get-date.ts`, `get-noun.ts`, `get-package-type.ts`, `normalize-content.ts`

## UI-слои

- `entities/`: `ad/ad-card`, `comment/comment-card|comment-input`, `main/main-card`, `post/post-card`, `review/review-card`
- `widgets/`: `ad/` (`ad-details`, `ad-header`, `ad-name`, `ad-participants`), `chat/chat-support-banner`, `main/phone-section`, `media/` (`media-search`, `post-header`), `profile/` (`profile-ads`, `profile-details`, `profile-header`, `profile-name`, `profile-reviews`), `search-block/`
- `components/global/`: `app-shell`, `page-container`, `admin-fab`
- `components/atoms/`: `form/*` (поля форм), `svgr/*` (иконки), `route`, `stats`, `rating-selector`, `formatted-text`, `legal-block`, `liquid-glass-block`, `media-card`, `not-found-ad`
- `components/molecules/`: `ad-mini-card`, `card`, `chat-input-bar`, `chat-list-item`, `complaint-modal`, `courier-selected-message`, `deal-confirm-bar`, `divider-list`, `message-bubble`, `password-requirements`, `share-modal`, `tabs`
- `components/organisms/`: `header`, `footer`, `mobile-bottom-menu`, `chat-header`, `chat-room`, `chat-sidebar`
- `ui-kit/`: `modal`, `skeleton`; тема: `src/theme.css`, `src/fonts.css`
