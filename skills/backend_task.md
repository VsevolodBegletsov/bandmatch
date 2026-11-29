# BandMatch — Техническое задание для Backend-разработчика

## 1. Общие сведения о проекте

Backend отвечает за бизнес-логику, обработку запросов, хранение данных, взаимодействие модулей и реализацию API для трёх функциональных областей: Profile, Feed, Chat.

Технологический стек:
- Python 3.x
- Django (web framework)
- Django REST Framework (DRF) (API layer)
- PostgreSQL/MySQL/MongoDB (BDD — TBD)

## 2. Задачи backend-разработчика

### 2.1. Файловая структура проекта (Django + DRF)

**Рекомендуемая структура проекта:**

```
bandmatch_backend/
├── manage.py                       # Запуск devserver, миграций
├── requirements.txt                # Python пакеты
├── .env                            # Переменные окружения ( secrets )
│   └── .env.example               # Шаблон с примерами переменных
│
├── bandmatch/                      # Основной пакет проекта
│   ├── __init__.py
│   ├── settings.py                 # Настройки Django
│   │   ├── base.py                # Базовые настройки (все модули)
│   │   ├── profiles.py             # Настройки Profile (бэка)
│   │   ├── feed.py                 # Настройки Feed (бэка)
│   │   └── chat.py                 # Настройки Chat (бэка)
│   ├── urls.py                     # Основные URL-паттерны
│   ├── wsgi.py                     # WSGI конфигурация
│   │
│   ├── api/                        # Слой DRF API
│   │   ├── __init__.py
│   │   ├── v1/                    # Версия API v1
│   │   │   ├── __init__.py
│   │   │   ├── urls.py            # URL-паттерны для v1
│   │   │   └── views.py           # DRF Views (Profile, Feed, Chat)
│   │   │
│   │   ├── models/                 # Базовые модели ORM
│   │   │   ├── __init__.py
│   │   │   ├── user_models.py     # User/Artist/Group (AuthUser)
│   │   │   ├── profile_models.py  # Профили, Инструменты, Жанры
│   │   │   ├── feed_models.py     # Фильтры, ранжирование, лайки
│   │   │   └── chat_models.py     # Чаты, сообщения
│   │   │
│   │   ├── serializers/            # DRF сериализаторы
│   │   │   ├── __init__.py
│   │   │   ├── profile_serializers.py
│   │   │   ├── feed_serializers.py
│   │   │   └── chat_serializers.py
│   │   │
│   │   ├── views/                  # DRF Views (классы и функционал)
│   │   │   ├── __init__.py
│   │   │   ├── profile_views.py   # Profile API
│   │   │   ├── feed_views.py      # Feed API
│   │   │   └── chat_views.py      # Chat API
│   │   │
│   │   ├── permissions/            # Классы авторизации
│   │   │   ├── __init__.py
│   │   │   ├── is_authenticated.py
│   │   │   └── is_profile_owner.py
│   │   │
│   │   ├── utils/                  # Вспомогательные утилиты
│   │   │   ├── __init__.py
│   │   │   ├── geo_utils.py       # Геокодинг, радиусный поиск
│   │   │   └── file_utils.py      # Загрузка и обработка фото
│   │   │
│   │   └── tests/                 # Unit-тесты (pytest)
│   │       ├── __init__.py
│   │       ├── test_models.py
│   │       ├── test_profile_views.py
│   │       ├── test_feed_views.py
│   │       └── test_chat_views.py
│   │
│   ├── services/                   # Бизнес-логика
│   │   ├── __init__.py
│   │   ├── profile_service.py     # Логика работы с профилями
│   │   ├── feed_service.py        # Логика поиска и ранжирования
│   │   └── chat_service.py        # Логика чатов и сообщений
│   │
│   ├── managers/                   # Кастомные менеджеры моделей
│   │   ├── __init__.py
│   │   ├── artist_manager.py
│   │   └── profile_manager.py
│   │
│   └── apps/                       # Django приложения (по модулям)
│       ├── profiles_app/           # Приложение для Profile (бэка)
│       ├── feed_app/               # Приложение для Feed (бэка)
│       └── chat_app/               # Приложение для Chat (бэка)
│
├── uploads/                        # Файловое хранилище
│   └── profiles/                  # Фотографии профилей
│       ├── v1/                    # Временные файлы, если нужно
│       └── processed/             # Оптимизированные версии фото
│
├── static/                         # Статические медиа (CSS, JS) для бэка
├── templates/                      # Django HTML-шаблоны (если нужно)
├── media/                          # Загруженные медиафайлы через Django
│
└── docs/                           # Документация (Swagger/OpenAPI)
    ├── api_spec.yaml               # OpenAPI spec для всех модулей
    └── architecture.md             # ER-диаграммы, схемы данных
```

**Требования:**
1. Разделение по функциональным модулям (Profile, Feed, Chat) — но с общими слоями (models/, serializers/)
2. Сервисный слой (services/) для инкапсуляции бизнес-логики
3. Единые настройки в `settings/` — Profile, Feed, Chat могут переопределять значения из `base.py`
4. Базовые модели User/Artist в одном месте (models/user_models.py)
5. API v1 лежит в `api/v1/`, все эндпоинты должны быть через `/api/v1/`


### 2.1. Архитектура БД и модели данных

**Необходимо реализовать модели:**

#### 2.1.1. Основная сущность пользователя
```python
class Artist(AbstractUser):
    IS_GROUP = False
    
class Group(Artist):
    IS_GROUP = True
    
    group_name = TextField()
    members = ManyToManyField(Artist)  # Группа + участники
```

**Необходимо уточнить:**
- Исходить ли из единой модели Artist с флагом `is_group`?
- Или создавать отдельные модели User и Group?
- Нужны ли суперпользователи (SuperUser/Staff)?

#### 2.1.2. Профиль пользователя/группы
```python
class Profile(models.Model):
    ARTIST = 'artist'
    GROUP = 'group'
    
    artist_or_group = ForeignKey(Artist, on_delete=models.CASCADE)
    profile_type = ChoiceField([ARTIST, GROUP])  # или через FK к Artist
    
    full_name = CharField()
    bio = TextField(blank=True)
    instruments = ManyToManyField(Instrument)
    genres = ManyToManyField(Genre)
    experience = TextField()  # years playing, bands participated
    skills = TextField()  # teaching, producing, etc.
    photos = FilePathField(paths=['/uploads/profiles'])
    
    location = GeoPointField(null=True)  # для радиус-фильтрации
    
    created_at = DateTimeField(auto_now_add=True)
    updated_at = DateTimeField(auto_now=True)
```

**Необходимо реализовать:**
- Манипуляции с сохранением фото (хранение в файловом хранилище)
- Валидацию данных при создании/редактировании
- Индексирование для поиска (genres, instruments, location)

#### 2.1.3. Модуль Feed — поиск и фильтрация
```python
class FeedRequest(models.Model):
    target_user = ForeignKey(Artist)
    target_is_group = BooleanField()
    
    filter_genres = ManyToManyField(Genre)  # OR логики
    filter_instruments = ManyToManyField(Instrument)
    location_radius = FloatField(null=True, default=0)
    user_location = GeoPointField(null=True)
    sort_by = CharField(choices=[['score', 'distance'], ['recent', 'random']])
```

**Необходимо реализовать:**
- Фильтрацию по жанрам (OR логика: пользователь хочет любой жанр?)
- Радиусную фильтрацию геолокации (WHERE distance(<radius>) < <value>)
- Сортировку и ранжирование профилей
- Механизм «заинтересованности» (сохранённые профили, лайки)

#### 2.1.4. Модуль Чат
```python
class ChatSession(models.Model):
    creator = ForeignKey(Artist)
    start_time = DateTimeField(auto_now_add=True)
    
    messages = GenericRelation(MessageModel)  # многократные сообщения
    
    def participants(self):
        return self.creator.get_profile().artist_or_group
        
        # Для групповой переписки с участниками группы
```

**Модель сообщения:**
```python
class Message(models.Model):
    chat_session = ForeignKey(ChatSession)
    sender = ForeignKey(Artist)
    text = TextField()
    created_at = DateTimeField(auto_now_add=True)
    read_by = GenericForeignKey('read_user', 'message')  # кто прочитал?
```

**Необходимо реализовать:**
- Чат один-на-один (предполагается, пока не сказано явно)
- Или групповые чаты через группу (нужно уточнить из brief)?
- Валидацию текста (размер, запрещённый контент?)
- История переписки (сохраняются все сообщения или с ограничения по времени?)

### 2.2. API-контракты и эндпоинты

**Необходимо реализовать следующие группы эндпоинтов:**

#### 2.2.1. Профиль (Profile module)
```
POST   /api/profiles/                    # создать профиль
GET    /api/profiles/{user_id}/           # получить профиль пользователя
PUT    /api/profiles/{user_id}/           # редактировать профиль
GET    /api/profiles/search/              # поиск по параметрам (по жанрам, локации)

POST   /api/profiles/{user_id}/like/      # выразить интерес к профилю
POST   /api/profiles/{user_id}/block/     # заблокировать пользователя
GET    /api/profiles/my/favorites/        # мои сохранённые профили
```

#### 2.2.2. Лента (Feed module)
```
GET    /api/feed/                         # получить карточки профилей в ленте
GET    /api/feed/search/                  # поиск с фильтрами (жанры, локации, инструменты)
PUT    /api/feed/{profile_id}/match/      # отписаться от профиля
DELETE /api/feed/{profile_id}/unmatch/    # «разблокировать» профиль
```

#### 2.2.3. Чат (Chat module)
```
GET    /api/chats/                        # список моих чатов
GET    /api/chats/{session_id}/           # детали чата + информация собеседника
POST   /api/chats/{session_id}/messages/  # отправить сообщение
GET    /api/chats/{session_id}/messages/  # история переписки

PUT    /api/chats/{session_id}/status/    # обновить статус «в разговоре»
```

**Необходимо:**
1. Унифицировать формат ответов во всех эндпоинтах
2. Версионность API (v1 — база)
3. Swagger/OpenAPI документация

### 2.3. Аутентификация и авторизация

**Необходимо реализовать:**
1. JWT токены для авторизации (Django-allauth или drf-jwt-auth?)
2. Регистрация пользователей с профилем
3. RBAC: SuperUser, GroupAdmin, Artist/Group
4. Валидация прав доступа на API

**Требования:**
- Логина по email и паролю
- Сессия JWT (15 минут жизни, refresh token)
- Проверка ролей в эндпоинтах

### 2.4. Файлы и медиа

**Необходимо реализовать:**
1. Загрузку фото для профиля
2. Хранение файлов (суперпользователь + Storage backend)
3. Обработка изображений (resize, формат?)

### 2.5. Базовые CRUD-операции и валидация

**Необходимо:**
1. Валидацию всех полей на уровне модели (DRF validation)
2. Уникальные ограничения (по одному профилю на пользователя)
3. Логирование действий для аудита

### 2.6. Безопасность

**Требования:**
- CSRF защита на фронтенде
- Валидация всех входных данных (DRF serializer validation)
- Rate limiting на API эндпоинтах
- Хешинг паролей (Django PasswordHasher)
- Защита от XSS и CSRF на клиенте

### 2.7. Расширяемость

**Требования:**
1. Новое поле в профиле не должно ломать существующий код
2. Легкое добавление фильтров для Feed без переписывания кода
3. Модульность кода для параллельной работы трёх разработчиков

## 3. Требования к результату backend-разработчика

Backend должен предоставить:
1. Рабочие DRF эндпоинты для всех трёх модулей (Profile, Feed, Chat)
2. База данных с реализованными моделями и мигрантами
3. JWT аутентификация и авторизация
4. Своевременную документацию API (Swagger/OpenAPI)

## 4. Неизвестные требования для backend-разработчика

1. **Выбор БД** — PostgreSQL, MySQL или MongoDB?
2. **Хранение фото** — локальная файловая система или S3/cloud?
3. **Геолокация** — PostGIS (для радиусных запросов) или сторонний API?
4. **Группы vs одиночные профили** — нужна ли поддержка групповой переписки?
5. **Rate limiting** — нужен ли ограничитель запросов на уровне DRF?
6. **Кэширование** — использовать ли Redis дляFeed и чата?
