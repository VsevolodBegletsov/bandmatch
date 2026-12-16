import React, { useState, useEffect } from 'react';
import { profileAPI } from '../api/client';
import { useSearchParams } from 'react-router-dom';
import ProfileEditor from '../components/Profile/ProfileEditor';
import Navbar from '../components/Navbar';

const ProfilePage = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [searchParams] = useSearchParams();

  const load = () => {
    profileAPI.list().then((response) => {
      if (response.data.success) {
        const list = response.data.data.profiles || [];
        const userId = localStorage.getItem('user_id');
        const found = userId ? list.find((p) => String(p.user_id) === String(userId)) : list[0];
        if (found) {
          setProfile(found);
          localStorage.setItem('profile_id', found.id);
          if (searchParams.get('edit')) setEditing(true);
        }
      }
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleSave = () => {
    setEditing(false);
    load();
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="state-center">
          <div className="spinner" style={{ margin: '0 auto 12px' }} />
          Загрузка...
        </div>
      </>
    );
  }

  if (!profile) {
    return (
      <>
        <Navbar />
        <div className="state-center">Профиль не найден</div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="page" style={{ maxWidth: 720 }}>
        {editing ? (
          <ProfileEditor initialData={profile} onSave={handleSave} onCancel={() => setEditing(false)} />
        ) : (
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
                <p style={{ margin: '0 0 20px', color: 'var(--text-primary)', whiteSpace: 'pre-wrap' }}>
                  {profile.bio}
                </p>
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

              <button className="btn btn-primary" onClick={() => setEditing(true)}>
                Редактировать
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default ProfilePage;