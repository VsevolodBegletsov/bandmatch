# BandMatch

Веб-платформа для поиска музыкантов и музыкальных групп: профили музыкантов,
лента поиска со свайпами, взаимные матчи и переписка (Django REST Framework +
Channels/WebSocket + React).

- **Backend:** Django 5.2 + Django REST Framework + Channels (ASGI)
- **Frontend:** React 18 + Vite
- **БД:** SQLite (в dev; в `pyproject.toml` заложен PostgreSQL/PostGIS)
- **Аутентификация:** самописный JWT на `PyJWT` (`ArtistJWTAuthentication` в
  `bandmatch/api/v1/utils/jwt_auth.py`, `HS256` по `SECRET_KEY`); выдача токенов
  через `djangorestframework_jwt` (`rest_framework_jwt` в `auth_views.py`)

## Структура проекта

```
.
├── backend/                  # Django-проект
│   ├── manage.py
│   ├── bandmatch/
│   │   ├── settings/base.py  # настройки (единый модуль настроек)
│   │   ├── urls.py           # корневые URL: /admin/, /api/v1/, /api/auth/token/
│   │   ├── asgi.py           # ASGI: HTTP + WebSocket (Channels)
│   │   └── api/v1/           # эндпоинты v1 (views, serializers, consumers)
│   ├── apps/                 # доменные приложения: profiles, feed, chat, bandmatch
│   ├── docs/api_spec.yaml    # OpenAPI-спекуляция (устаревает относительно кода)
│   └── uploads/profiles/     # загрузки аватаров
└── frontend/                 # React + Vite
    └── src/                  # страницы, компоненты, API-клиент
```

## Требования

- Python **3.10+** (проект проверяется на 3.14; в `pyproject.toml` заявлено
  `>=3.10,<3.15`)
- Node.js **18+** и npm
- (опционально) PostgreSQL с PostGIS, если переключаетесь с SQLite

Установленное окружение уже лежит в `backend/venv` (Python 3.14).

## Установка

### Backend

```bash
cd backend

# если venv не настроен локально:
python3 -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt   # или: poetry install (см. pyproject.toml)
```

> `requirements.txt` и `pyproject.toml` могут расходиться. Для локального
> запуска достаточно того, что установлено в активном venv: Django, DRF,
> Channels, daphne, драйвер БД.

Проверка конфигурации:

```bash
python manage.py check
```

### Frontend

```bash
cd frontend
npm install
```

## Запуск

### 1. База данных и миграции

```bash
cd backend
python manage.py migrate
```

Если нужны демо-данные (если в проекте есть соответствующая команда/скрипт —
проверьте `python manage.py help`):

```bash
python manage.py createsuperuser
```

### 2. API + WebSocket через daphne (ASGI)

`daphne` нужен, потому что `bandmatch/asgi.py` поднимает и HTTP, и WebSocket
роутинг Channels. Запускать `runserver` не обязательно, но daphne корректно
обслуживает WS-соединения.

```bash
cd backend
daphne -b 127.0.0.1 -p 8000 bandmatch.asgi:application
```

Ожидаемо в логе: `Starting Daphne Django/version ...` и
`Starting server at http://127.0.0.1:8000`.

Полезные флаги daphne:

| Флаг | Значение по умолчанию | Назначение |
| --- | --- | --- |
| `-b/--bind` | `127.0.0.1` | интерфейс; для доступа с другого устройства — `0.0.0.0` |
| `-p/--port` | `8000` | порт |
| `-e/--heartbeat` | `20` | интервал heartbeat, сек |
| `-v` | — | подробный лог |
| `--access-log` | выключен | логи HTTP-запросов |

Пример с доступом из LAN и доступом к загрузкам:

```bash
daphne -b 0.0.0.0 -p 8000 bandmatch.asgi:application
```

Альтернативы для HTTP (без WebSocket, если WS не нужен):

```bash
python manage.py runserver 8000        # разработка, автоперезагрузка
gunicorn bandmatch.wsgi:application -b 127.0.0.1:8000   # production HTTP
```

> `gunicorn` не обслуживает WebSocket — для реального трафика с WS нужен
> ASGI-сервер (daphne или uvicorn) либо отдельный reverse-proxy с поддержкой
> upgrade (nginx).

### 3. Frontend (dev-сервер Vite)

```bash
cd frontend
npm run dev        # http://localhost:5173
```

Vite проксирует `/api` на `http://localhost:8001` (см. `frontend/vite.config.js`),
поэтому для API на 8000 либо запускайте daphne на 8001, либо поправьте `target`.
Для production-сборки:

```bash
npm run build      # в frontend/dist
npm run preview    # локальный предпросмотр сборки
```

Совпадение портов: frontend по умолчанию `5173`, API в конфиге — `8001`.

## API

Базовый префикс: `/api/v1/`. Аутентификация — JWT в заголовке
`Authorization: Bearer <token>`; токен выдаётся `ObtainArtistJWTTokenView`
(`/api/auth/token/`, поля `token`/`access`/`refresh`), проверяется
`ArtistJWTAuthentication`. `SIMPLE_JWT` в настройках **не используется** и
`djangorestframework-simplejwt` не установлен — не полагайтесь на него.

Ключевые группы эндпоинтов (`backend/bandmatch/api/v1/urls.py`):

| Метод | Путь | Назначение |
| --- | --- | --- |
| POST | `/api/auth/token/` | получение токена (JWT) |
| POST | `/api/v1/auth/register/` | регистрация |
| GET/POST | `/api/v1/profiles/` | список / создание профиля |
| GET/PUT/PATCH/DELETE | `/api/v1/profiles/<pk>/` | профиль целиком |
| PATCH | `/api/v1/profiles/<pk>/update/` | частичное обновление |
| POST | `/api/v1/profiles/<pk>/like/` | лайк профиля |
| GET | `/api/v1/feed/` | лента профилей |
| GET | `/api/v1/feed/search/` | поиск в ленте |
| POST | `/api/v1/feed/<pk>/show/` | свайп/показ профиля |
| POST | `/api/v1/feed/reset/` | сброс истории свайпов |
| GET | `/api/v1/feed/likes/` | лайканные профили |
| GET | `/api/v1/feed/mutual/` | взаимные матчи |
| GET | `/api/v1/feed/likes/incoming/` | входящие лайки |
| GET/POST | `/api/v1/chats/` | список чатов / создание |
| GET/DELETE | `/api/v1/chats/<pk>/` | чат целиком |
| GET/POST | `/api/v1/chats/<pk>/messages/` | сообщения чата |
| GET | `/api/v1/chats/search/` | поиск чатов |

Спека: `backend/docs/api_spec.yaml` (OpenAPI 3.0, часть путей/операций может быть
неполной — актуальный список выше).

Ответы в стиле `{ "success": bool, "data": ..., "errors": ... }` — сверяйте с
сериализаторами и view-классами, т.к. форматирование задаётся в коде.

### WebSocket

ASGI-маршруты: `bandmatch/api/v1/consumers.py` → `websocket_urlpatterns` в
`bandmatch/asgi.py` (через `AuthMiddlewareStack`, т.е. нужна аутентификация
сессии/токена по правилам consumers). Точные пути смотрите в `consumers.py`.

## Переменные окружения / конфигурация

В `backend/bandmatch/settings/base.py` захардкожено:

- `SECRET_KEY = 'django-insecure-...'` — **обязательно** заменить в проде;
- `DEBUG = True`, `ALLOWED_HOSTS = ['*']`;
- SQLite: `db.sqlite3` в каталоге `backend/`;
- CORS: `http://localhost:5173`, `:5174`, `:5175` с `CORS_ALLOW_CREDENTIALS`;
- `CHANNEL_LAYERS`: `InMemoryChannelLayer` (в памяти процесса — для одного
  воркера/дева; для нескольких — Redis: `channels_redis`);
- JWT: access 15 минут, refresh 7 дней, `HS256` с `SECRET_KEY`.

Создайте `.env` и переведите настройки на `os.environ`, когда понадобится
многопроцессный/продакшн-режим (иначе in-memory channel layer и общий
`SECRET_KEY` в нескольких воркерах несовместимы с WS между воркерами).

Проверка загрузки без запуска сервера:

```bash
python manage.py check --deploy   # покажет предупреждения для prod
```

## Проблемы

- **В `backend/venv` нет pip/пакетов** — там только интерпретатор. Используйте
  системный Python с установленными зависимостями либо пересоздайте venv
  (`python3 -m venv venv && pip install -r requirements.txt`).
- **Порты**: daphne по умолчанию 8000, Vite-прокси смотрит на 8001 — приведите
  к одному значению (`-p 8001` или правка `vite.config.js`).
- **WS не работает через gunicorn/runserver** — используйте daphne/uvicorn.
- **SQLite + PostGIS**: если включите PostGIS-поля, понадобится PostgreSQL.
- **`SECRET_KEY` и `DEBUG`** из base.py не для продакшена.