# BandMatch — Архитектурная документация

## 1. Обзор проекта

BandMatch — веб-платформа для поиска музыкантов и музыкальных групп для совместного творчества. Приложение реализует принцип знакомств: пользователи просматривают профили, находят единомышленников и взаимодействуют через встроенный чат.

### 1.1. Ключевые характеристики
- **Тип приложения:** веб-сервис с REST API
- **Технологический стек:** Python/Django/DRF (Backend), React.js (Frontend)
- **Разработка:** модульная, 3 разработчика (Profile, Feed, Chat)
- **Единая система:** общий пользовательский интерфейс + общая база данных

## 2. Архитектурные паттерны

### 2.1. Распределение ответственности по модулям

| Модуль | Backend-разработчик | Frontend-разработчик | Функциональная зона |
|--------|---------------------|----------------------|---------------------|
| Profile | CRUD профилей, инструменты, жанры, геолокация | Просмотр/редактирование профилей, фото | Управление данными исполнителя |
| Feed | Поиск с фильтрами (жанры, локации, инструменты), ранжирование | Карточки, фильтры, свайпы/лайки | Рекомендация и визуализация |
| Chat | Чаты, сообщения, история переписки | Список чатов, окно переписки | Обмен коммуникация |

### 2.2. Модульная структура (monorepo)

```
bandmatch_project/                      # Общий репозиторий с общим UI и базой данных
├── frontend/                           # React приложение (единый для всех модулей)
│   └── src/
│       ├── components/                 # Профили, Лента, Чат (общие компоненты)
│       ├── pages/                      # Роутинг профилей/ленты/чат
│       ├── api/                        # Единый API клиент к backend
│       └── app.js                      # Точка входа
│
├── backend/                            # Django сервер с 3 модулями
│   ├── bandmatch/                     # Основной пакет
│   │   ├── settings/                  # Настройки по модулям (base, profiles, feed, chat)
│   │   ├── apps/                      # Django приложения по модулям
│   │   │   ├── profiles_app/         # Профили (бэка)
│   │   │   ├── feed_app/              # Лента и поиск (бэка)
│   │   │   └── chat_app/              # Чаты и сообщения (бэка)
│   │   ├── api/                       # DRF эндпоинты (единый API v1)
│   │   ├── services/                  # Бизнес-логика по модулям
│   │   └── managers/                  # Кастомные ORM менеджеры
│   │
│   └── uploads/                       # Файловое хранилище (фотографий)
│
├── docs/                               # Общая документация
│   ├── architecture.md                 # ЭТОЙ ФАЙЛ
│   ├── api_spec.yaml                   # Swagger/OpenAPI spec
│   └── deployment.md                   # Инфраструктура
```

### 2.3. Модульная архитектура backend

Каждый модуль (Profile, Feed, Chat) реализует свою зону ответственности, но:
- **Используют общую базу данных** (единая схема с общими моделями User/Artist)
- **Взаимодействуют через API эндпоинты** в `api/v1/`
- **Делят общий пакет Django**, но с разделением подпапок `apps/`, `services/`, `views/`

## 3. Структура директорий (Backend)

### 3.1. Основные папки

| Путь | Ответственность | Модули |
|------|-----------------|--------|
| `bandmatch/settings/base.py` | Базовые настройки Django (все модули используют это) | Все (Profile, Feed, Chat) |
| `bandmatch/settings/profiles.py` | Настройки профилей (файлы, модели, валидация) | Profile |
| `bandmatch/settings/feed.py` | Настройки ленты (фильтры, ранжирование, поисковые оптимизации) | Feed |
| `bandmatch/settings/chat.py` | Настройки чатов (срок жизни истории, хранение, лимиты сообщений) | Chat |
| `bandmatch/api/v1/urls.py` | Связь всех эндпоинтов через API v1 | Все модули |
| `bandmatch/apps/profiles_app/` | CRUD профилей + инструменты/жанры/фото | Profile |
| `bandmatch/apps/feed_app/` | Поиск с фильтрами, ранжирование, лайки | Feed |
| `bandmatch/apps/chat_app/` | Чаты 1:1, истории сообщений | Chat |

### 3.2. Общие слои (для всех модулей)

```
bandmatch/api/v1/models/          # ORM модели (единая для всех)
├── user_models.py                 # AuthUser, Artist, Group, UserAuth
├── profile_models.py              # Profile, Genre, Instrument
├── feed_models.py                 # FeedResult, Like/Match, FavoriteProfile
└── chat_models.py                 # ChatSession, Message, ReadReceipt

bandmatch/api/v1/serializers/     # DRF сериализаторы (единые типы данных)
├── user_serializers.py            # Serializer для Artist/User/Group
├── profile_serializers.py         # Serializer профиля
├── feed_serializers.py            # Serializer карточки и фильтрации
└── chat_serializers.py            # Serializer чата и сообщения

bandmatch/api/v1/views/           # DRF Views (разделено по модулям)
├── views.py                       # Профили CRUD, лайки, блокировки [Profile]
├── feed_views.py                  # Лента, поиск с фильтрами [Feed]
└── chat_views.py                  # Чаты и сообщения [Chat]

bandmatch/services/                # Бизнес-логика (единая для всех)
├── profile_service.py             # Валидация профилей, сохранение фото [Profile]
├── feed_service.py                # Фильтрация, ранжирование [Feed]
└── chat_service.py                # Создание чатов, обработка сообщений [Chat]

bandmatch/permissions/             # Авторизация (единые классы)
├── is_authenticated.py            # Требуется JWT токен
├── is_profile_owner.py             # Доступ только к своему профилю
└── can_like_dislike.py             # Разрешено лайкать дислайковать профиль
```

### 3.3. Файловое хранилище и медиа

| Путь | Назначение |
|------|------------|
| `uploads/profiles/` | Фотографии профилей (загружаются через сервис) |
| `media/` | Загруженные файлы через Django admin/file storage (если нужно) |
| `static/` | Статические медиа CSS/JS/иные для frontend (опционально) |

## 4. Взаимодействие между модулями

### 4.1. Общие модели и структура данных

**Единая модель пользователя:**
```python
# bandmatch/api/v1/models/user_models.py
class Artist(AbstractUser):
    IS_GROUP = False
    
class Group(Artist):
    IS_GROUP = True
    group_name = TextField()
    members = ManyToManyField(Artist)  # Группа + участники
```

**Профиль:**
```python
# bandmatch/api/v1/models/profile_models.py
class Profile(models.Model):
    ARTIST = 'artist'
    GROUP = 'group'
    
    artist_or_group = ForeignKey(Artist, on_delete=models.CASCADE)
    profile_type = CharField(choices=[ARTIST, GROUP])
    
    full_name = CharField()
    bio = TextField(blank=True)
    instruments = ManyToManyField(Instrument)
    genres = ManyToManyField(Genre)
    experience = TextField()
    skills = TextField()
    photos = One2Many(Photo)
    location = GeoPointField(null=True, db_index=True)  # индекс для геопоида
    
    created_at = DateTimeField(auto_now_add=True)
    updated_at = DateTimeField(auto_now=True)
```

**Фильтры Feed:**
```python
# bandmatch/api/v1/models/feed_models.py
class FeedRequest(models.Model):
    target_user_or_group = ForeignKey(Artist, on_delete=models.CASCADE)
    user_id = ForeignKey(Artist, null=True, related_name='feed_preferences')  # опционально для фильтрации
    
    filter_genres = ManyToManyField(Genre)          # OR логика (любой жанр)
    filter_instruments = ManyToManyField(Instrument) # OR логика
    location_radius = FloatField(null=True)          # в км
    user_location = GeoPointField(null=True)         # для вычисления радиуса
    
    sort_by = CharField(choices=[['score', 'distance'], ['recent', 'random']])
    
    likes_count = IntegerField(default=0)            # для ранжирования
    last_viewed_at = DateTimeField(null=True)
```

**Чат:**
```python
# bandmatch/api/v1/models/chat_models.py
class ChatSession(models.Model):
    creator = ForeignKey(Artist, on_delete=models.CASCADE)
    
    messages = GenericRelation(Message)  # GenericForeignKey через Message
    
    created_at = DateTimeField(auto_now_add=True)
    last_message_at = DateTimeField(null=True)

class Message(models.Model):
    chat_session = ForeignKey(ChatSession, on_delete=models.CASCADE)
    sender = ForeignKey(Artist, on_delete=models.CASCADE)
    text = TextField()
    read_by = GenericForeignKey('read_user', 'message')  # кто прочитал
    
    created_at = DateTimeField(auto_now_add=True)
```

### 4.2. API контракты и эндпоинты (единые для всех модулей)

**Базовая структура ответа:**
```json
{
  "success": true,         // или false
  "data": { ... },        // payload или null
  "error": null           // если ошибка (всегда null при success=true)
}
```

**API v1 endpoints — сводка по модулям:**

| Endpoints | Модуль | Описание | Ответственность |
|-----------|--------|----------|-----------------|
| `POST /api/v1/profiles/` | Profile | Создать профиль | Profile (бэка) |
| `GET /api/v1/profiles/{user_id}/` | Profile | Получение профиля пользователя/группы | Все (Frontend может запрашивать через Feed или Chat) |
| `PUT /api/v1/profiles/{user_id}/` | Profile | Редактирование профиля | Profile (бэка) |
| `GET /api/v1/profiles/search/?genres=rock&location=50km` | Profile/Feed | Поиск по жанрам и локации | Feed (бэка), с поддержкой от Profile (модели) |
| `POST /api/v1/profiles/{user_id}/like/` | Feed | Выразить интерес к профилю | Feed (бэка), используется Chat (для связи) |
| `POST /api/v1/chats/` | Chat | Создать чат 1:1 | Chat (бэка), инициируется через Feed/Profile |
| `GET /api/v1/chats/{session_id}/messages/` | Chat | История сообщений | Chat (бэка) |
| `POST /api/v1/chats/{session_id}/messages/` | Chat | Отправить сообщение | Chat (бэка), использует Profile для отправки данных |

### 4.3. Сценарий взаимодействия модулей

```
1. Пользователь видит профиль в Feed (backend/feed_app)
2. Frontend загружает данные из /api/v1/profiles/{user_id}/ через feed_views.py
3. Запрос к Profile API возвращает полный объект с full_name, bio, instruments[], genres[]
4. Пользователь кликает на «Лайк» → POST /api/v1/profiles/{user_id}/like/
5. Feed API возвращает ID профиля, Frontend показывает подтверждение
6. Другой пользователь видит «он лайкнул вас», запуск нового чата через /api/v1/chats/
7. Создается ChatSession + первые сообщения отправляются по /api/v1/chats/{id}/messages/
8. Feed использует данные из Profile API для отрисовки информации о собеседнике
```

## 5. База данных (рекомендуемая структура)

**ДБ: PostgreSQL (для GeoPoint и продвинутых операций)**

**Ключевые сущности:**
- `Artist` — AuthUser + данные о музыканте/группе
- `Profile` — подробные данные профиля пользователя
- `Genre` / `Instrument` — справочники жанров и инструментов (включить в БД)
- `Photo` — фото профиля (отношение 1:N с Profile)
- `FeedResult` — результат фильтрации и ранжирования профилей
- `ChatSession` / `Message` — структура переписки

**Индексы:**
```sql
CREATE INDEX idx_genre ON genres(id);
CREATE INDEX idx_instrument ON instruments(id);
CREATE INDEX idx_location ON profiles(location) USING GIST;  -- для радиусных запросов
CREATE INDEX idx_messages_created_at ON messages(created_at);
```

## 6. Технологический стек (конкретные решения)

### Backend: Django + DRF

| Компонент | Решение | Ответственность |
|-----------|---------|-----------------|
| Web framework | Django 4.x | Все модули |
| API layer | Django REST Framework v3+ | Все модули |
| Auth | drf-jwt-auth (JWT токены) | Все модули |
| ORM | Django ORM с Postgres backend | Все модули |
| Геокодинг | GeoDjango (PostGIS) для location field | Feed, Profile (бэка) |
| Файлы | storage.backends (свойство + медиа файлы) | Profile (бэка) |
| Валидация | DRF validation/serializers | Все модули |

### Frontend: React.js

| Компонент | Решение | Ответственность |
|-----------|---------|-----------------|
| Framework | React 18+ (hooks, context API) | Все модули |
| Routing | React Router v6 | Все модули |
| HTTP client | Axios/React-query для Fetch API | Frontend Feed + Frontend Chat |
| UI components | Custom React + Tailwind CSS или Bootstrap | Все модули |
| Карта | Leaflet/OpenStreetMap (бесплатно) или Google Maps (если нужно) | Feed, Profile (фронтенд) |

## 7. API контракт — Swagger/OpenAPI spec

**Формат:** YAML в `docs/api_spec.yaml`

**Структура документа:**
```yaml
openapi: "3.0.1"
info:
  title: BandMatch API
  version: 1.0.0
  description: Веб-платформа для поиска музыкантов
paths:
  /api/v1/profiles/{user_id}/:
    get:
      summary: Получить профиль пользователя
      tags: [Profile]
      responses:
        200:
          content:
            application/json:
              schema: ProfileResponse
```

**Версионность API:**
- Все эндпоинты через `/api/v1/` (v1 — минимальный)
- Версии API в URL-адресе для упрощения совместимости
- Новые версии могут быть добавлены без изменения старых

## 8. Безопасность и права доступа

### 8.1. Аутентификация
- JWT токены (Access Token + Refresh Token)
- Токен передается в заголовке: `Authorization: Bearer {token}`
- Refresh Token живет дольше (7 дней), Access Token — коротко (15 минут)

### 8.2. Авторизация (RBAC)

| Роль | Доступ к эндпоинтам |
|------|---------------------|
| SuperUser/Staff | Все эндпоинты, включая администрирование |
| Artist/Group | CRUD только своих профилей, чтение всех профилей, лайки других |
| GroupAdmin (если нужно) | CRUD участников группы |

### 8.3. Защита API
- CSRF токены на фронтенде (X-CSRFToken для Django)
- JWT валидация через `IsAuthenticated` permission
- Rate limiting на эндпоинтах с фильтрацией (Feed, поиск)
- HTTPS только для всех запросов

## 9. Общие требования к разработке

### 9.1. Разграничение по модулям

- **Profile-разработчик:** CRUD профилей, модели Profile/Photo/Genre/Instrument
- **Feed-разработчик:** Фильтрация, поиск с множественными критериями, ранжирование
- **Chat-разработчик:** Чаты, сообщения, история переписки

### 9.2. Общие правила для всех разработчиков

1. **Единая база данных** — все модули используют одну схему БД (PostgreSQL с PostGIS)
2. **Согласованная модель User/Artist** — единые модели во всех трех приложениях Django
3. **JWT аутентификация** — универсальные токены для всех API эндпоинтов
4. **API v1 в `/api/v1/`** — все эндпоинты должны быть через эту префиксную версионность
5. **Swagger/OpenAPI** — документация единый файл, обновляется после каждого изменения
6. **Тестирование** — pytest для Backend, Jest/React-Testing-Library для Frontend

### 9.3. Взаимодействие между разработчиками

| Сценарий | Кто инициирует | Кто участвует |
|----------|----------------|---------------|
| Создание профиля | Profile (бэка) + все фронтенды (визуализация) | Все (Frontend, Backend Profile) |
| Фильтрация Feed | Frontend + Backend Feed | Frontend Feed, Backend Feed, Backend Profile (модель) |
| Лайк профиля | Frontend/Feed API + Backend Profile | Frontend Feed, Backend Profile, Backend Feed |
| Чат после лайка | Frontend Feed → Backend Chat → Backend Profile | Frontend Chat, Backend Chat, Backend Profile |

## 10. Ограничения и риски

### 10.1. Архитектурные ограничения

1. **Модульная разработка** — из-за разделения на 3 разработчика, изменения в общих моделях/схемах БД требуют коммуникации
2. **Единая DB** — все модификации БД согласуются между тремя бэкендами (не дублирование)
3. **API контракты** — все новые эндпоинты должны быть согласованы через Swagger/OpenAPI
4. **Разделение фронтенда/бэка по модулям** — не рекомендуется создавать отдельные frontend приложения, один React для всех

### 10.2. Потенциальные риски и мигранты

- **Изменение модели User/Artist** → требует изменений во всех трёх бэкендах (профили, лента, чаты)
- **Добавление нового фильтра в Feed** → может затронуть Backend Feed + Frontend Feed, но не Profile/Chat
- **Внесение изменений в модель Profile** → затрагивает Profile-разработчика и Feed-разработчика (фильтрация)

## 11. Следующие шаги для разработчика

Для выполнения разработки используйте следующие принципы:

1. **Настрой окружение:** Python + Django, DRF, PostgreSQL (PostGIS), React.js
2. **Создай структуру проекта** — как описано в разделе `3.1` (бэка) и разделах 2.1-2.2 (фронтенда)
3. **Выполни миграции и настройки БД** — PostgreSQL, PostGIS extension для GeoPointField
4. **Реализуй API v1** — endpoints согласно разделу `4.2`
5. **Соблюдай Swagger/OpenAPI spec** — обновлять после изменений в эндпоинтах
