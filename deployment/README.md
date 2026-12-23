# Production: flowcarry.ru

Сервер: `31.77.232.49`, каталог приложения: `/opt/flowcarry`.

17 декабря база PostgreSQL и файлы MinIO перенесены с прежнего VPS. Caddy на
новом сервере остановлен, его политика автозапуска отключена. Порты 80/443
обслуживает nginx Flow. Прежний сайт `ru8.holodok.site` обслуживался Caddy.
Сайт и API: `https://flowcarry.ru`, `https://flowcarry.ru/api`.
Почта: REG.RU, `info@flowcarry.ru`, SMTP на порту 465 с TLS.
С нового VPS IPv4-адрес SMTP недоступен. Backend подключён к Docker-сети
с IPv6 и использует `MAIL_HOST=2a00:f940:2:2:1:1:0:141` и
`MAIL_TLS_SERVERNAME=server141.hosting.reg.ru` для проверки сертификата.

Используется **отдельный** файл `compose.production.yml`, без профиля prod.
Конфигурация разработки `docker-compose.yml` для этого сервера не используется.

## Окружение

Секреты хранятся только на сервере: `.env`, `backend/.env`, `frontend/.env`.
Права файлов — 600. Не добавлять их в Git и не выводить в логи.
Для инфраструктуры созданы отдельные случайные пароли.

Backend настроен на `NODE_ENV=production`, `FRONT_DOMAIN=https://flowcarry.ru`,
`MINIO_PUBLIC_BASE=https://flowcarry.ru/storage`, secure/httpOnly session cookie.
Frontend получает `NEXT_PUBLIC_API_HOST=https://flowcarry.ru/api` при сборке.
Публичный SESSION_KEY в production не используется.

Только nginx публикует порты 80/443. База, Redis, приложения и MinIO доступны
внутри сети Docker. Данные находятся в именованных volumes проекта flowcarry.

## Обновление

Из `/opt/flowcarry`:

```sh
docker compose -f compose.production.yml build backend frontend
docker compose -f compose.production.yml up -d
docker compose -f compose.production.yml ps
docker compose -f compose.production.yml logs --tail=80 backend frontend nginx
```

После изменения nginx/nginx.conf пересоздать контейнер, чтобы обновить bind mount:
`docker compose -f compose.production.yml up -d --no-deps --force-recreate nginx`.

Собирать MinIO отдельно командой `docker compose -f compose.production.yml build minio`.
Исходный образ MinIO недоступен для анонимного скачивания из Docker Hub и Quay.
`minio/Dockerfile` собирает официальный release tag из github.com/minio/minio.
На сервере с двумя ядрами первая сборка хранилища может занять несколько минут.

Backend при старте применяет `prisma db push`. Перед изменениями схемы делать
резервную копию БД. Не запускать `down -v`: это удаляет постоянные данные.
Старый GitHub Actions workflow требует адаптации перед использованием с этим
сервером: он рассчитан на другой путь и старый Compose-файл.

## Первичная инициализация

После запуска backend и MinIO, только на новой установке:

```sh
umask 077
docker compose -f compose.production.yml exec -T backend node < deployment/bootstrap.cjs > /root/flowcarry-admin.json
```

Скрипт создаёт bucket flow и публичный доступ только к изображениям в префиксах
users/ads/posts. Файлы чатов остаются приватными. Добавляет стандартные изображения
и пользователя поддержки с ID adminuser, ролью ADMIN и email info@flowcarry.ru.
Случайный пароль сайта сохраняется в указанном файле и отличается от пароля почты.
Не перезаписывать файл credentials повторным запуском: если пользователь уже
существует, его пароль не меняется и новые credentials не выводятся.

## HTTPS

Сертификат Let's Encrypt включает flowcarry.ru и www.flowcarry.ru.
Файлы находятся в `/etc/letsencrypt/live/flowcarry.ru/` и монтируются в nginx.
Продление должно использовать webroot `/var/www/certbot`, доступный по HTTP через
`/.well-known/acme-challenge/`. После продления требуется reload nginx.

Для проверки:

```sh
certbot renew --dry-run
docker compose -f compose.production.yml exec -T nginx nginx -t
```

DNS: A для основного домена и www — 31.77.232.49. AAAA для этих двух имён
не должно быть без настроенного IPv6. Почтовые MX/TXT и адреса mail/smtp/pop
относятся к REG.RU и не заменяются на IP сервера сайта.

## Демонстрационные данные

`deployment/seed-demo.cjs` создаёт 20 вымышленных пользователей с ID demo-user-01…20
и 20 активных объявлений demo-ad-01…20. Email используют example.invalid;
реальных телефонов и искусственных отзывов/рейтингов нет. В описаниях объявлений
и контактах профилей есть отметка о демонстрационных данных. Изображения —
иллюстрации упаковки и стандартные аватары, загруженные в MinIO.

```sh
docker compose -f compose.production.yml exec -T backend node < deployment/seed-demo.cjs
```

Повторный запуск обновляет те же записи. Даты доставки вычисляются относительно
дня запуска по Москве. Перед приёмом реальных заказов демоданные следует убрать:

```sh
docker compose -f compose.production.yml exec -T backend node - --remove < deployment/seed-demo.cjs
```

Удаление откажется работать при наличии откликов, чатов, отзывов или жалоб,
чтобы не уничтожить взаимодействия реальных пользователей. Изображения при
удалении записей остаются в хранилище.

## Проверки развёртывания

9 декабря 2026 года: production-сборки backend/frontend успешны, HTTPS обоих
доменов отвечает 200, HTTP перенаправляет на HTTPS. SMTP verify успешно проходит.
Проверено продление сертификата через webroot. `deployment/smoke.cjs` проверяет
вход, secure/httpOnly cookie, Redis-сессию, WebSocket-подключение, комнату,
отправку сообщения, HTTP-историю, публичные изображения и запрет листинга bucket.
Созданные проверкой пользователь и чат удаляются в finally.

Демонстрационное наполнение проверено снаружи: API возвращает ровно 20 объявлений,
страница /feed, прямые URL иллюстраций и Next.js image optimization отвечают 200.

```sh
docker compose -f compose.production.yml exec -T backend node < deployment/smoke.cjs
```
