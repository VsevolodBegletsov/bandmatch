import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import apiClient from '../api/client';

const ProfileDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [startingChat, setStartingChat] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await apiClient.get(`/profiles/${id}/`);
        if (!cancelled && response.data.success) {
          setProfile(response.data.data);
        } else if (!cancelled) {
          setError('Профиль не найден');
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.error || 'Не удалось загрузить профиль');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [id]);

  const handleStartChat = async () => {
    if (!profile) return;
    setStartingChat(true);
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
      setStartingChat(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="page" style={{ maxWidth: 720 }}>
        <header className="page-header">
          <div>
            <h1>Профиль</h1>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/likes')}>
              ← К лайкам
            </button>
          </div>
        </header>

        {error && (
          <div className="alert alert-error">
            <span>{error}</span>
            <button onClick={() => setError(null)}>Закрыть</button>
          </div>
        )}

        {loading ? (
          <div className="state-center">
            <div className="spinner" style={{ margin: '0 auto 12px' }} />
            Загрузка...
          </div>
        ) : profile ? (
          <div className="card">
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
              <span className="avatar avatar-lg" style={{ marginBottom: 16 }}>
                {profile.avatar ? (
                  <img src={profile.avatar} alt="avatar" />
                ) : (
                  (profile.full_name || '?')[0].toUpperCase()
                )}
              </span>
              <h1 style={{ fontSize: 24 }}>{profile.full_name}</h1>
              <p style={{ color: 'var(--text-secondary)', margin: '4px 0 20px' }}>
                {profile.profile_type === 'group' ? 'Группа' : 'Исполнитель'}
                {profile.city ? ` • ${profile.city}` : ''}
              </p>

              {profile.bio && (
                <p style={{ margin: '0 0 20px', whiteSpace: 'pre-wrap' }}>{profile.bio}</p>
              )}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginBottom: 20 }}>
                {(profile.instruments || []).map((inst) => (
                  <span className="tag" key={`inst-${inst}`}>{inst}</span>
                ))}
                {(profile.genres || []).map((genre) => (
                  <span className="tag tag-accent" key={`genre-${genre}`}>{genre}</span>
                ))}
              </div>

              {profile.favorite_bands && (
                <p style={{ margin: '0 0 20px', color: 'var(--text-secondary)', fontSize: 14 }}>
                  Любимые группы: {profile.favorite_bands}
                </p>
              )}

              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
                <button
                  className="btn btn-primary"
                  onClick={handleStartChat}
                  disabled={startingChat}
                >
                  {startingChat ? 'Открытие...' : 'Начать чат'}
                </button>
                <button className="btn btn-ghost" onClick={() => navigate('/likes')}>
                  К лайкам
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </>
  );
};

export default ProfileDetailPage;