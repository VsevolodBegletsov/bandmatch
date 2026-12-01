# BandMatch — Модуль ленты поиска музыкантов (`music-feed`)

Модуль ленты поиска музыкантов и взаимных матчей для платформы **BandMatch** (**Django REST Framework + React**).

## Что реализовано в ветке `feed`
- **Фронтенд (`frontend/src/pages/FeedPage.jsx`, `FeedPage.css`):** свайп-лента анкет в чёрно-бело-красной палитре, сворачиваемая панель фильтров (жанр, инструмент, наличие репбазы), интерактивные демо-треки (`▶ Слушать` / `⏸ Играет`), окно взаимного матча и сброс истории свайпов.
- **Бэкенд (`backend/bandmatch/apps/feed_app/`):** модели `Musician` и `Swipe`, сериализатор и REST-эндпоинты (`GET /api/v1/feed/search/`, `POST /api/v1/feed/profiles/<id>/show/`, `POST /api/v1/feed/reset/`).
- **Кастомный скилл и агентные роли (`skills/music-feed-architect/SKILL.md`, `docs/music-feed/`):**
  - Создан кастомный скилл `music-feed-architect`, синхронизированный с API-контрактом команды.
  - Пройдена цепочка агентных ролей: **Analyst/Spec** (`feed-spec.md`) → **UI/UX Designer** (`feed-ui.md`) → **Developer** (`Django DRF + React`) → **Reviewer** (`review.md`).
  - Использован MCP-сервер **`deepwiki`** для проверки документации Django REST Framework.
