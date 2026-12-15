import { useState, useEffect } from 'react'
import './FeedPage.css'
import Navbar from '../components/Navbar';
import { profileAPI } from '../api/client';

const BASE_URL = 'http://localhost:8000/api/v1';

function FeedPage() {
  const [filters, setFilters] = useState({ genre: '', instrument: '' })
  const [filtersOpen, setFiltersOpen] = useState(false)

  const [musician, setMusician] = useState(null)
  const [loading, setLoading] = useState(true)
  const [playingTrack, setPlayingTrack] = useState(null)
  const [matchData, setMatchData] = useState(null)
  const [hasMore, setHasMore] = useState(true)
  const [error, setError] = useState(null)

  const ensureProfileType = async () => {
    if (localStorage.getItem('current_profile_type') || localStorage.getItem('profile_type')) return;
    try {
      const res = await profileAPI.list();
      const list = res.data?.data?.profiles || [];
      const pid = localStorage.getItem('profile_id');
      const current = pid ? list.find(p => String(p.id) === String(pid)) : list[0];
      if (current?.profile_type) {
        localStorage.setItem('profile_type', current.profile_type);
        localStorage.setItem('current_profile_type', current.profile_type);
      }
    } catch (e) {}
  };

  const fetchMusicians = async () => {
    await ensureProfileType();
    setLoading(true)
    try {
      const query = new URLSearchParams({
        genre: filters.genre,
        instrument: filters.instrument,
        user_id: localStorage.getItem('user_id') || '',
        current_profile_type: localStorage.getItem('profile_type') || localStorage.getItem('current_profile_type') || ''
      }).toString()

      const response = await fetch(`${BASE_URL}/feed/search/?${query}`)
      const data = await response.json()

      const payload = data.data || data;
      setMusician(payload.next_musician || null)
      setHasMore(payload.has_more ?? false)
    } catch (err) {
      console.error('Ошибка загрузки:', err)
      setError('Не удалось загрузить профиль')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMusicians()
  }, [filters.genre, filters.instrument])

  const handleAction = async (action) => {
    if (!musician || !musician.id) return
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`${BASE_URL}/feed/${musician.id}/show/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ action, user_id: localStorage.getItem('user_id') })
      })
      const data = await response.json()

      if (data.match_status === 'matched') {
        setMatchData({ title: 'Взаимный матч', description: `Вы взаимно лайкнули ${musician.full_name}.`, target_id: musician.id })
      } else {
        setPlayingTrack(null)
        fetchMusicians()
      }
    } catch (err) {
      console.error('Ошибка действия:', err)
      setError('Не удалось выполнить действие')
    }
  }

  const handleResetFilters = () => {
    setFilters({ genre: '', instrument: '' })
    setFiltersOpen(false)
    setPlayingTrack(null)
    fetchMusicians()
  }

  const handleResetHistory = async () => {
    try {
      await fetch(`${BASE_URL}/feed/reset/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: localStorage.getItem('user_id') })
      })
      setHasMore(true)
      setPlayingTrack(null)
      fetchMusicians()
    } catch (err) {
      console.error('Ошибка сброса истории:', err)
    }
  }

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="state-center" style={{ minHeight: '60vh' }}>
          <div className="spinner" style={{ margin: '0 auto 12px' }} />
          Загрузка...
        </div>
      </>
    )
  }

  return (
    <>
      <Navbar />
      <div className="feed-page">
        <div className="feed-toolbar">
          <button className="btn btn-secondary" onClick={() => setFiltersOpen(!filtersOpen)}>
            Фильтры {filtersOpen ? 'свернуть' : 'развернуть'}
          </button>
          {filtersOpen && (
            <div className="filter-panel">
              <div className="filter-grid">
                <select
                  className="form-select"
                  value={filters.genre}
                  onChange={(e) => setFilters({...filters, genre: e.target.value})}
                >
                  <option value="">Любой жанр</option>
                  <option value="рок">Рок</option>
                  <option value="поп">Поп</option>
                  <option value="джаз">Джаз</option>
                  <option value="электронная">Электронная</option>
                </select>
                <select
                  className="form-select"
                  value={filters.instrument}
                  onChange={(e) => setFilters({...filters, instrument: e.target.value})}
                >
                  <option value="">Любой инструмент</option>
                  <option value="гитара">Гитара</option>
                  <option value="барабаны">Барабаны</option>
                  <option value="пианино">Пианино</option>
                  <option value="синтезатор">Синтезатор</option>
                </select>
              </div>
              <button className="btn btn-ghost" onClick={handleResetFilters}>Сбросить</button>
            </div>
          )}
        </div>

        {error && (
          <div className="alert alert-error feed-error">
            <span>{error}</span>
            <button onClick={() => setError(null)}>Закрыть</button>
          </div>
        )}

        <div className="card-container">
          {musician ? (
            <div className="feed-layout">
              <div className="card feed-card">
                <img src={musician.avatar || ''} className="feed-avatar" alt={musician.full_name || 'Аватар'} />
                <div className="profile-header">
                  <h1>{musician.full_name}</h1>
                  <p>{musician.city || 'Город не указан'}</p>
                </div>

                <div className="tags-container">
                  {(musician.genres || []).map((g, i) => <span key={`genre-${i}`} className="tag tag-accent">{g}</span>)}
                  {(musician.instruments || []).map((inst, i) => (
                    <span key={`inst-${i}`} className="tag">
                      {typeof inst === 'string' ? inst : inst.name}
                    </span>
                  ))}
                </div>

                {musician.favorite_bands && (
                  <p className="favorite-bands">Любимые группы: {musician.favorite_bands}</p>
                )}
                {musician.bio && <p className="feed-bio">{musician.bio}</p>}

                <div className="demo-grid">
                  {(musician.demo_videos || []).map((video, i) => (
                    <div
                      key={`demo-${i}`}
                      className={`demo-slot ${playingTrack === i ? 'active' : ''}`}
                      onClick={() => setPlayingTrack(prev => (prev === i ? null : i))}
                    >
                      <div className="demo-slot-content">
                        <span>{video.title}</span>
                        <span className="demo-status">{playingTrack === i ? 'Играет' : 'Слушать'}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <aside className="feed-sidebar">
                <div className="feed-sidebar-section">
                  <h2>Действия</h2>
                  <button className="btn btn-ghost btn-block" onClick={() => { handleAction('skip'); setPlayingTrack(null) }}>
                    Пропустить
                  </button>
                  <button className="btn btn-primary btn-block btn-like" onClick={() => { handleAction('like'); setPlayingTrack(null) }}>
                    Лайк
                  </button>
                </div>
                <div className="feed-sidebar-section">
                  <h2>Информация</h2>
                  <ul className="feed-facts">
                    {(musician.genres || []).length > 0 && (
                      <li><span>Жанры</span><strong>{(musician.genres || []).join(', ')}</strong></li>
                    )}
                    {(musician.instruments || []).length > 0 && (
                      <li><span>Инструменты</span><strong>{(musician.instruments || []).map(i => typeof i === 'string' ? i : i.name).join(', ')}</strong></li>
                    )}
                    {musician.city && <li><span>Город</span><strong>{musician.city}</strong></li>}
                  </ul>
                </div>
              </aside>
            </div>
          ) : !hasMore ? (
            <div className="empty-state feed-empty">
              <h3>Анкеты закончились</h3>
              <p>Вы просмотрели всех доступных музыкантов по выбранным фильтрам.</p>
              <div className="modal-actions" style={{ justifyContent: 'center', marginTop: 20 }}>
                <button className="btn btn-secondary" onClick={handleResetFilters}>Сбросить фильтры</button>
                <button className="btn btn-ghost" onClick={handleResetHistory}>Сбросить историю</button>
              </div>
            </div>
          ) : null}
        </div>

        {matchData && (
          <div className="modal-overlay">
            <div className="modal-content">
              <h2>Взаимный матч</h2>
              <p>{matchData.description}</p>
              <div className="modal-actions">
                <button className="btn btn-primary" onClick={() => { setMatchData(null); window.location.href = '/likes' }}>
                  Открыть лайки
                </button>
                <button className="btn btn-ghost" onClick={() => setMatchData(null)}>Дальше</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  )
}

export default FeedPage