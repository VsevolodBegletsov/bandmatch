# BandMatch — Техническое задание для Архитектора

## 1. Общие сведения о проекте

BandMatch — веб-платформа для поиска музыкантов и музыкальных групп для совместного творчества. Приложение разделено на три модуля: Profile, Feed, Chat.

Технологический стек:
- Backend: Python, Django, Django REST Framework (DRF)
- Frontend: JavaScript, React.js

## 2. Задачи архитектора

### 2.1. Разработка общей архитектуры

#### 2.1.1. База данных
Предложить архитектуру базовых сущностей и их связей:

**Необходимо определить:**
- Единая модель пользователя/группы (User) или отдельные модели?
- Структура профиля: инструменты, жанры, опыт, навыки, фото, геолокация
- Связи между модулями (Profile ↔ Feed ↔ Chat)
- Таргетинг и ранжирование ленты

**Примерные эскизы сущностей:**
```
User/Artist
├── is_group: boolean
├── profile
│   ├── full_name
│   ├── bio
│   ├── instruments (many-to-many)
│   ├── genres (many-to-many)
│   ├── experience
│   ├── skills
│   ├── photos
│   └── location (geocoding required for radius filtering)

Group
├── is_group: boolean
├── group_name
└── members (list of User IDs)

FeedMatch
├── target_user_id
├── user_preferences (genres, location_radius, instruments)
└── relevance_score (для ранжирования)

ChatSession
├── creator_id
└── created_at

Message
├── chat_session_id
└── text

GroupProfileView (Feed-specific)
├── members count
└── group_info_aggregate
```

**Требования к архитектуре БД:**
1. Поддержка фильтрации по жанрам, локации (радиус), инструментам
2. Возможность комбинировать фильтры (AND/OR логика)
3. Эффективный поиск по геолокации и радиусу
4. Индексы для частых запросов в Feed

### 2.1.2. API-контракты между модулями

**Необходимо определить:**
- Общую модель пользователя (AuthUser, Registration, Profile)
- Связь чата с пользователями (кто может писать кому)
- Структура запросов и ответов по каждому модулю

**Примеры межмодульных контрактов:**
| Откуда | Куда | Параметры | Ответ |
|--------|------|-----------|-------|
| Feed → Profile | Детали профиля | user_id, group_id | Full profile data |
| Chat → Profile | Информация собеседника | session_id | User profile summary |
| Profile → Feed | Предложить пользователя/группу | target_user_id | Match suggestions |

**Требования к API:**
1. Единый формат ответов (common envelope)
2. Версионность API (v1, v2...)
3. Документация Swagger/OpenAPI
4. Обработка ошибок по единому стандарту

### 2.1.3. Разделение и взаимодействие модулей

**Архитектура трёх модулей:**

| Модуль | Backend эндпоинты | Frontend компоненты | Связь с другими |
|--------|-------------------|--------------------|-----------------|
| Profile | `/api/profile/`, `/users/` | Profile pages | Feed, Chat (via User model) |
| Feed | `/api/feed/`, `/search/` | Feed components | Profile (for details), Chat (interest signals) |
| Chat | `/api/chat/`, `/messages/` | Chat UI | Profile (user info), Feed (match triggers) |

**Совместимая архитектура:**
1. Общая база данных с единой схемой User/Auth
2. Модули используют общее API для аутентификации/авторизации
3. Чаты создаются через Feed (когда user выразил interest) или вручную
4. Общие ограничения и правила для всех модулей

### 2.1.4. Безопасность и права доступа

**Предложить:**
- JWT/OAuth для аутентификации
- RBAC модель (User, GroupAdmin, SuperAdmin)
- Валидация входных данных по всем модулям
- Rate limiting на API эндпоинтах
- Защита от XSS/CSRF на фронтенде

### 2.1.5. Расширяемость

**Требования:**
1. Новая функция не должна ломать существующую
2. БД должна выдерживать рост числа пользователей
3. Возможность добавлять новые фильтры в Feed без переписывания кода
4. Поддержка новых полей в профиле

## 3. Требования к результату архитектора

Архитектор должен подготовить:
1. ER-диаграмму базы данных (PostgreSQL/MySQL/MongoDB выбор)
2. API-спецификацию (Swagger/OpenAPI) для всех модулей
3. Схема авторизации и роли пользователя
4. Дизайн базовых сущностей и отношений между ними

## 4. Согласование с другими агентами

ТЗ архитектора должно быть согласовано с:
- Backend-разработчиками (проверка DRF реализации, ORM модель)
- Frontend-разработчиками (валидация API контрактов, формат ответов)
- Дизайнером (соответствие UI требованиям к интерфейсам)

## 5. Неизвестные требования для архитектора

1. **Выбор БД** — PostgreSQL, MySQL или NoSQL (MongoDB)?
2. **Аутентификация** — JWT, OAuth, Session cookies?
3. **Технологии миграций** — Django migrations, Alembic?
4. **Серверные сущности** — API Gateway, microservices или monolith?
5. **Кэширование** — Redis/Memcached для Feed и чата?
6. **Обработка геоданных** — PostGIS, сторонний API (Leaflet/OpenStreetMap)?
