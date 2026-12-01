import { useState, useEffect } from 'react'
import './FeedPage.css'
import Navbar from '../components/Navbar';

const BASE_URL = 'http://localhost:8000/api/v1';

function FeedPage() {
  // Состояния
  const [filters, setFilters] = useState({
    genre: '',
    instrument: ''
  })
  const [filtersOpen, setFiltersOpen] = useState(false)

  const [musician, setMusician] = useState(null)
  const [loading, setLoading] = useState(true)
  const [playingTrack, setPlayingTrack] = useState(null)
  const [matchData, setMatchData] = useState(null)
  const [hasMore, setHasMore] = useState(true)
  const [error, setError] = useState(null)

  // Функция загрузки музыкантов
  const ensureProfileType = async () => {
    if (localStorage.getItem('current_profile_type') || localStorage.getItem('profile_type')) return;
    try {
      const res = await (await import('../api/client')).profileAPI.list();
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
      setError(err)
    } finally {
      setLoading(false)
    }
  }

  // Эффект для загрузки данных при инициализации и смене фильтров
  useEffect(() => {
    fetchMusicians()
  }, [filters.genre, filters.instrument])

  // Обработка действий (Лайк / Пропуск)
  const handleAction = async (action) => {
    if (!musician || !musician.id) return
    try {
      const response = await fetch(`${BASE_URL}/feed/${musician.id}/show/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, user_id: localStorage.getItem('user_id') })
      })
      const data = await response.json()

      if (data.match_status === 'matched') {
        setMatchData(data.generated_task)
      } else {
        setPlayingTrack(null)
        fetchMusicians()
      }
    } catch (err) {
      console.error('Ошибка действия:', err)
    }
  }

  const handleResetFilters = () => {
    setFilters({
      genre: '',
      instrument: '',
    })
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
    return <div className="loading">Загрузка...</div>
  }

  return (
    <>
      <Navbar />
      {/* Блок фильтров всегда вверху */}
      <div className="filter-container">
        <button className="filter-toggle" onClick={() => setFiltersOpen(!filtersOpen)}>Фильтры</button>
        {filtersOpen && (
          <div className="filter-panel">
            <select 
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
              value={filters.instrument} 
              onChange={(e) => setFilters({...filters, instrument: e.target.value})}
            >
              <option value="">Любой инструмент</option>
              <option value="гитара">Гитара</option>
              <option value="барабаны">Барабаны</option>
              <option value="пианино">Пианино</option>
              <option value="синтезатор">Синтезатор</option>
            </select>
            <button className="btn-reset" onClick={handleResetFilters}>Сбросить</button>
          </div>
        )}
      </div>
    
      <div className="card-container">
        {musician ? (
          <div className="card">
            <img src={musician.avatar || ''} className="avatar" alt={musician.full_name || 'Аватар'} style={{ display: 'block', margin: '0 auto 15px' }} />
            <div className="profile-header">
              <h1>{musician.full_name}</h1>
              <p>{musician.city}</p>
            </div>

            <div className="tags-container">
              {(musician.genres || []).map((g, i) => <span key={`genre-${i}`} className="tag">{g}</span>)}
              {(musician.instruments || []).map((inst, i) => (
                <span key={`inst-${i}`} className="tag">
                  {typeof inst === 'string' ? inst : inst.name}
                </span>
              ))}
            </div>

            <div className="hobby-block">
              <h3>Хобби</h3>
              <p>{musician.city}</p>
            </div>

            <p className="favorite-bands">
              Любимые группы: {musician.favorite_bands || ''}
            </p>
            <p style={{ marginTop: 8, color: '#ccc' }}>{musician.bio}</p>

            <div className="demo-grid">
              {(musician.demo_videos || []).map((video, i) => (
                <div 
                  key={`demo-${i}`} 
                  className={`demo-slot ${playingTrack === i ? 'active' : ''}`}
                  onClick={() => setPlayingTrack(prev => (prev === i ? null : i))}
                >
                  <div className="demo-slot-content" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                    <span>{video.title}</span>
                    <span className="demo-status">{playingTrack === i ? '⏸ Играет' : '▶ Слушать'}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="action-bar">
              <button className="btn-skip" onClick={() => {
                handleAction('skip')
                setPlayingTrack(null)
              }}>Пропустить</button>
              <button className="btn-like" onClick={() => {
                handleAction('like')
                setPlayingTrack(null)
              }}>Лайк</button>
            </div>
          </div>
        ) : !hasMore ? (
          <div className="empty-state" style={{ display: 'block' }}>
            <h2>Анкеты закончились</h2>
            <p>Вы просмотрели всех доступных музыкантов по выбранным фильтрам.</p>
            <div style={{ marginTop: '30px', display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'center' }}>
              <button className="btn-reset" onClick={handleResetFilters}>Сбросить фильтры</button>
              <button className="btn-reset" onClick={handleResetHistory}>Сбросить историю свайпов</button>
            </div>
          </div>
        ) : null}
      </div>

      {matchData && (
        <div className="modal-overlay" style={{ display: 'flex' }}>
          <div className="modal-content">
            <h2>Взаимный матч! 🎉</h2>
            <p>{matchData.title}</p>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', margin: '10px 0' }}>
              {matchData.description}
            </p>
            <div style={{ display: 'flex', gap: '12px', width: '100%', marginTop: '24px' }}>
              <button 
                style={{ flex: 1, height: '46px', background: '#e11d48', color: '#ffffff', border: 'none', borderRadius: '10px', fontSize: '15px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                onClick={() => window.location.href = '/chat'}
              >
                Перейти в чат
              </button>
              <button 
                style={{ flex: 1, height: '46px', background: 'transparent', color: '#ffffff', border: '1px solid rgba(255,255,255,0.25)', borderRadius: '10px', fontSize: '15px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                onClick={() => setMatchData(null)}
              >
                Дальше
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default FeedPage