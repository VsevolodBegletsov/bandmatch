# BandMatch — Backend Django REST API

## Структура проекта

```
bandmatch_backend/
├── manage.py                           # Запуск devserver, миграций
├── requirements.txt                    # Python пакеты
├── .env                               # Переменные окружения
├── README.md
├── docs/
│   └── api_spec.yaml                  # OpenAPI документация
└── bandmatch/
    ├── __init__.py
    ├── settings/
    │   ├── base.py                    # Базовые настройки (все модули)
    ├── urls.py                        # Основные URL-паттерны
    ├── wsgi.py
    ├── api/
    │   └── v1/
    │       ├── urls.py                 # API v1 маршрутизация
    │       ├── views/
    │       │   ├── __init__.py
    │       │   ├── profile_views.py   # Профили
    │       │   ├── feed_views.py      # Лента и поиск
    │       │   └── chat_views.py      # Чаты и сообщения
    │       ├── serializers/
    │       │   ├── __init__.py
    │       │   ├── profile_serializers.py
    │       │   ├── feed_serializers.py
    │       │   └── chat_serializers.py
    │       └── models/
    │           ├── __init__.py
    │           ├── user_models.py     # User/Artist/Group
    │           ├── profile_models.py  # Профили, инструменты, жанры
    │           ├── feed_models.py     # Фильтры, ранжирование
    │           └── chat_models.py     # Чаты, сообщения
    ├── services/                      # Бизнес-логика
    ├── managers/
    └── apps/                          # Django приложения по модулям
        ├── profiles_app/              # Профили (бэка)
        ├── feed_app/                  # Лента и поиск (бэка)
        └── chat_app/                  # Чаты и сообщения (бэка)
