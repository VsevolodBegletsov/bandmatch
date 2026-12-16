# BandMatch — API контракты (Swagger/OpenAPI v1)

## 1. Общие сведения

| Параметр | Значение |
|----------|----------|
| Версия API | 1.0.0 |
| База данных | PostgreSQL (PostGIS) |
| Framework | Django REST Framework |
| Документация | Swagger/OpenAPI |

## 2. Модель ответа

```json
{
  "success": true,        // или false
  "data": { ... },       // payload или null при ошибке
  "error": null          // если success=true, всегда null
}
```

**Заголовок авторизации:**
- `Authorization: Bearer {jwt_token}` — JWT токен из django-jwt-auth

## 3. Профили (Profile API)

### 3.1. Получить профиль пользователя/группы

**Endpoint:** `GET /api/v1/profiles/{user_id}/`

**Параметры:**
- None

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "string",                    // PK профиля/группы
    "artist_or_group": {
      "full_name": "string",           // Имя пользователя или название группы
      "bio": "string"                  // Биография
    },
    "instruments": [                  // Список инструментов (модель Instrument)
      "guitar",
      "drums"
    ],
    "genres": ["rock", "indie"],      // Жанр-теги (модель Genre)
    "location": {                     // Координаты для геопоида
      "lat": 55.7558,
      "lon": 37.6173
    },
    "created_at": "2024-01-15T10:30:00Z"
  }
}
```

**Response (404):**
```json
{
  "success": false,
  "error": "Profile not found"
}
```

### 3.2. Создать профиль

**Endpoint:** `POST /api/v1/profiles/`

**Request body:**
```json
{
  "artist_or_group_id": "string",     // ID пользователя (AuthUser/Artist)
  "full_name": "string",              // Имя пользователя или название группы
  "bio": "string",                    // Биография
  "instruments": ["guitar", "drums"], // Инструменты (через FK к модель Instrument)
  "genres": ["rock", "indie"],        // Жанр-теги (через FK к модели Genre)
  "location_lat": 55.7558,           // Координаты для GeoPointField
  "location_lon": 37.6173
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": "string",                    // PK созданного профиля
    "created_at": "2024-01-15T10:30:00Z"
  }
}
```

### 3.3. Редактировать профиль

**Endpoint:** `PUT /api/v1/profiles/{user_id}/`

**Response (200 OK):**
```json
{
  "success": true,
  "data": { ... } // обновлённые данные профиля
}
```

## 4. Лента и поиск (Feed API)

### 4.1. Получить карточки профилей в ленте

**Endpoint:** `GET /api/v1/feed/`

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "profiles": [                     // Список карточек (до 50)
      {
        "id": "string",               // PK профиля
        "full_name": "string",       // Имя пользователя/группы
        "bio": "string",              // Биография
        "instruments": ["guitar"],   // Инструменты (массив строк)
        "genres": ["rock"],           // Жанр-теги
        "location_lat": 55.7,        // Координаты для фильтрации
        "location_lon": 37.6,
        "is_liked": false,            // Лайк пользователя (для UI)
        "distance_km": null           // Если вычисляется от текущей локации
      }
    ]
  }
}
```

### 4.2. Поиск профилей с фильтрами

**Endpoint:** `GET /api/v1/feed/search/`

**Query parameters:**
- `genres`: Комма-разделённый список жанров (или просто список: `rock,indie`) — OR логика
- `instruments`: Комма-разделённый список инструментов — OR логика
- `location_radius`: Радиус в км (число) от пользователя
- `sort_by`: `distance` | `score` | `random`

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "profiles": [                     // Список профилей по фильтрам
      {
        "id": "string",
        "full_name": "string",
        "bio": "string",
        "instruments": [],
        "genres": [],
        "location_lat": 55.7,
        "location_lon": 37.6
      }
    ],
    "total": 42                      // Кол-во найденных профилей
  }
}
```

### 4.3. Выразить интерес к профилю

**Endpoint:** `POST /api/v1/profiles/{user_id}/like/`

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "profile_id": "string",
    "liked_at": "2024-01-15T10:30:00Z",
    "is_new_like": true,
    "match_status": "not_matched",
    "matched": false
  }
}
```

Повторный лайк тем же пользователем возвращает `200 OK` с `is_new_like: false` (идемпотентно).
`match_status` / `matched` равны `matched`/`true`, если владелец профиля тоже лайкнул профиль лайкнувшего.

**Самолайк запрещён:** попытка поставить лайк собственному профилю возвращает `400 Bad Request` с
`"error": "You cannot like your own profile"` и не создаёт запись. То же ограничение действует для
`POST /api/v1/feed/{profile_id}/show/` с `action: "like"`.

### 4.4. Лайки пользователя (все лайки, помимо взаимных)

**Endpoint:** `GET /api/v1/feed/likes/`

Возвращает профили, которые текущий пользователь лайкнул (включая невзаимные). Отличается от ленты, где отображаются только взаимные совпадения.

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "profiles": [
      {
        "id": "string",
        "user_id": "string",
        "full_name": "string",
        "bio": "string",
        "city": "string",
        "profile_type": "artist",
        "instruments": ["guitar"],
        "genres": ["rock"],
        "avatar": "string",
        "is_liked": true,
        "liked_at": "2024-01-15T10:30:00Z"
      }
    ],
    "total": 1
  }
}
```

### 4.5. Взаимные лайки (matches)

**Endpoint:** `GET /api/v1/feed/mutual/`

Возвращает профили, которые текущий пользователь лайкнул, а владелец профиля лайкнул пользователя в ответ (взаимные лайки).

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "profiles": [ "...тот же формат, что в 4.4..." ],
    "total": 1
  }
}
```

### 4.6. Лайки пользователя (входящие)

**Endpoint:** `GET /api/v1/feed/likes/incoming/`

Возвращает профили пользователей, которые поставили лайк текущему пользователю (не обязательно взаимные).
Используется страницы «Лайки» для отображения «Лайки вам» и для перехода в профиль.

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "profiles": [ "...тот же формат, что в 4.4..." ],
    "total": 1
  }
}
```

### 4.7. Совместимость: действие с профилем

**Endpoint:** `POST /api/v1/feed/{profile_id}/show/`

Теперь обрабатывает `action: "like"` (или `"skip"`). Раньше эндпоинт игнорировал тело запроса.

**Request body:**
```json
{
  "action": "like",
  "user_id": "string"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "profile_id": "string",
    "liked_at": "2024-01-15T10:30:00Z",
    "is_new_like": true,
    "match_status": "matched",
    "matched": true
  }
}
```

## 5. Чаты (Chat API)

### 5.1. Создать чат (взаимодействие через профили)

**Endpoint:** `POST /api/v1/chats/`

**Request body:**
```json
{
  "creator_id": "string",     // ID пользователя-создателя чата
  "target_user_id": "string"  // ID пользователя, которому отправляют чат (опционально)
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": "string",                      // PK чата
    "creator_id": "string",              // ID пользователя-создателя
    "created_at": "2024-01-15T10:30:00Z"
  }
}
```

### 5.2. Получить чат + информацию собеседника

**Endpoint:** `GET /api/v1/chats/{session_id}/`

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "string",                      // PK чата
    "creator_id": "string",              // ID пользователя-создателя
    "target_user": {                     // Информация собеседника (из профиля)
      "full_name": "string",             // Имя пользователя
      "bio": "string",                   // Биография
      "instruments": ["guitar"],        // Инструменты
      "genres": ["rock"]                 // Жанр-теги
    },
    "last_message_at": "2024-01-15T09:00:00Z"
  }
}
```

### 5.3. Отправить сообщение

**Endpoint:** `POST /api/v1/chats/{session_id}/messages/`

**Request body:**
```json
{
  "sender_id": "string",               // ID отправителя (автоматически из creator_id)
  "text": "Привет! Хочу обсудить collaboration"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": "string",                    // PK сообщения
    "chat_session_id": "string",       // ID чата
    "sender_id": "string",             // ID отправителя
    "text": "Привет! Хочу обсудить collaboration",
    "created_at": "2024-01-15T10:30:00Z"
  }
}
```

### 5.4. Получить историю сообщений

**Endpoint:** `GET /api/v1/chats/{session_id}/messages/`

**Query parameters (опционально):**
- `limit`: Кол-во сообщений (default 20)
- `offset`: Сдвиг страницы (по умолчанию 0)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "messages": [                       // Список сообщений (с сортировкой по created_at DESC)
      {
        "id": "string",
        "sender_id": "string",          // ID отправителя
        "text": "Привет!",
        "created_at": "2024-01-15T10:30:00Z"
      },
      {
        "id": "string",
        "sender_id": "string",          // ID другого пользователя (не создателя)
        "text": "Расскажи больше!",
        "created_at": "2024-01-15T10:31:00Z"
      }
    ],
    "total_count": 10                   // Общее кол-во сообщений в чате
  }
}
```

### 5.5. Список моих чатов

**Endpoint:** `GET /api/v1/chats/`

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "chats": [                          // Список чатов, созданных текущим пользователем
      {
        "id": "string",
        "target_user": {                // Информация собеседника
          "full_name": "string"
        },
        "last_message_at": "2024-01-15T10:30:00Z",
        "unread_count": 3               // Счётчик непрочитанных (опционально)
      }
    ]
  }
}
```

## 6. Разрешения (Permissions)

### 6.1. is_authenticated

**Запрос к эндпоинту:** Требуется JWT токен в заголовке `Authorization`

### 6.2. is_profile_owner

**Доступ:** Пользователь может редактировать только свой профиль (`artist_or_group_id` = `user_id`)

### 6.3. can_like_dislike

**Разрешение:** Все пользователи могут лайкать/дизлайковать профили других пользователей (без проверки автора)
