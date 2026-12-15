import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import apiClient from '../api/client';

const LikesPage = () => {
  const [mutual, setMutual] = useState([]);
  const [incoming, setIncoming] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [creatingChatFor, setCreatingChatFor] = useState(null);
  const navigate = useNavigate();

  const fetchLikes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [mutualRes, incomingRes] = await Promise.all([
        apiClient.get('/feed/mutual/'),
        apiClient.get('/feed/likes/incoming/'),
      ]);
      if (mutualRes.data.success) setMutual(mutualRes.data.data.profiles || []);
      if (incomingRes.data.success) setIncoming(incomingRes.data.data.profiles || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Не удалось загрузить лайки');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLikes();
  }, [fetchLikes]);

  const handleStartChat = async (profile) => {
    setCreatingChatFor(profile.id);
    setError(null);
    try {
      const response = await apiClient.post('/chats/create/', {
        target_user_id: Number(profile.user_id),
      });
      if (response.data.success) {
        navigate(`/chat/${response.data.data.id}`);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Не удалось начать чат');
    } finally {
      setCreatingChatFor(null);
    }
  };

  const renderCard = (profile) => (
    <div className="card card-hover like-card" key={profile.id}>
      <Link to={`/profile/${profile.id}`} className="like-card-profile">
        <span className="avatar">
          {profile.avatar ? (
            <img src={profile.avatar} alt={profile.full_name} />
          ) : (
            (profile.full_name || '?')[0].toUpperCase()
          )}
        </span>
        <span className="like-card-info">
          <span className="like-card-name">{profile.full_name}</span>
          <span className="like-card-meta">
            {profile.profile_type === 'group' ? 'Группа' : 'Исполнитель'}
            {profile.city ? ` • ${profile.city}` : ''}
          </span>
          {(profile.genres || []).length > 0 && (
            <span className="like-card-tags">
              {profile.genres.slice(0, 5).map((g) => (
                <span className="tag tag-accent" key={`g-${g}`}>{g}</span>
              ))}
            </span>
          )}
          {(profile.instruments || []).length > 0 && (
            <span className="like-card-tags">
              {profile.instruments.slice(0, 5).map((i) => (
                <span className="tag" key={`i-${i}`}>{i}</span>
              ))}
            </span>
          )}
        </span>
      </Link>
      <div className="like-card-actions">
        <Link to={`/profile/${profile.id}`} className="btn btn-secondary">
          Профиль
        </Link>
        <button
          className="btn btn-primary"
          onClick={() => handleStartChat(profile)}
          disabled={creatingChatFor === profile.id}
        >
          {creatingChatFor === profile.id ? 'Открытие...' : 'Начать чат'}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <Navbar />
      <div className="page">
        <header className="page-header">
          <div>
            <h1>Лайки</h1>
            <p>Взаимные совпадения и люди, которые поставили лайк вам. Откройте профиль или начните чат.</p>
          </div>
          <button className="btn btn-secondary" onClick={fetchLikes} disabled={loading}>
            {loading ? 'Обновление...' : 'Обновить'}
          </button>
        </header>

        {error && (
          <div className="alert alert-error">
            <span>{error}</span>
            <button onClick={() => setError(null)}>Закрыть</button>
          </div>
        )}

        {loading && mutual.length === 0 && incoming.length === 0 ? (
          <div className="state-center">
            <div className="spinner" style={{ margin: '0 auto 12px' }} />
            Загрузка...
          </div>
        ) : (
          <>
            <section className="likes-section">
              <h2>Взаимные лайки ({mutual.length})</h2>
              <p className="likes-section-hint">
                Люди, которые поставили лайк вашему профилю и вы их лайкнули.
              </p>
              {mutual.length === 0 ? (
                <div className="empty-state">
                  <h3>Пока нет взаимных лайков</h3>
                  Поставьте лайк музыканту, который также поставил лайк вам.
                </div>
              ) : (
                <div className="likes-list">{mutual.map(renderCard)}</div>
              )}
            </section>

            <section className="likes-section">
              <h2>Лайки вам ({incoming.length})</h2>
              <p className="likes-section-hint">
                Пользователи, которые поставили лайк вашему профилю.
              </p>
              {incoming.length === 0 ? (
                <div className="empty-state">
                  <h3>Пока никто не поставил лайк вам</h3>
                  Когда кто-то поставит лайк, он появится здесь.
                </div>
              ) : (
                <div className="likes-list">{incoming.map(renderCard)}</div>
              )}
            </section>
          </>
        )}
      </div>
    </>
  );
};

export default LikesPage;