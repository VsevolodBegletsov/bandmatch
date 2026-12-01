import React, { useState, useEffect } from 'react';
import { profileAPI } from '../api/client';
import { useSearchParams, useNavigate } from 'react-router-dom';
import ProfileEditor from '../components/Profile/ProfileEditor';
import Navbar from '../components/Navbar';

const ProfilePage = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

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

  if (loading) return <div style={{ textAlign: 'center', padding: '20px' }}>Загрузка...</div>;
  if (!profile) return <div style={{ textAlign: 'center', padding: '20px' }}>Профиль не найден</div>;

  return (
    <>
      <Navbar />
      <div style={{ maxWidth: '700px', margin: '20px auto', padding: '0 16px' }}>
        {editing ? (
          <ProfileEditor initialData={profile} onSave={handleSave} onCancel={() => setEditing(false)} />
        ) : (
          <div style={{ background: '#141414', color: '#fff', border: '1px solid #2a2a2a', borderRadius: 16, padding: 24 }}>
            {profile.avatar && <img src={profile.avatar} alt="avatar" style={{ width: 120, height: 120, borderRadius: '50%', objectFit: 'cover', display: 'block', margin: '0 auto 16px' }} />}
            <h1 style={{ textAlign: 'center' }}>{profile.full_name}</h1>
            <p style={{ textAlign: 'center', color: '#aaa' }}>{profile.profile_type === 'group' ? 'Группа' : 'Исполнитель'} • {profile.city}</p>
            <p style={{ marginTop: 16 }}>{profile.bio}</p>
            <p><strong>Инструменты:</strong> {(profile.instruments || []).join(', ')}</p>
            <p><strong>Жанры:</strong> {(profile.genres || []).join(', ')}</p>
            <p><strong>Любимые группы:</strong> {profile.favorite_bands}</p>
            <button onClick={() => setEditing(true)} style={{ marginTop: 16, background: '#c00', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 20px', cursor: 'pointer' }}>Редактировать</button>
          </div>
        )}
      </div>
    </>
  );
};

export default ProfilePage;
