import React, { useState, useEffect } from 'react';
import { profileAPI } from '../../api/client';

const ProfileEditor = ({ onSave, onCancel, initialData }) => {
  const [formData, setFormData] = useState({
    full_name: initialData?.full_name || '',
    profile_type: initialData?.profile_type || 'artist',
    bio: initialData?.bio || '',
    instruments: initialData?.instruments || [],
    genres: initialData?.genres || [],
    city: initialData?.city || '',
    avatar: initialData?.avatar || '',
    favorite_bands: initialData?.favorite_bands || '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (initialData) {
      setFormData((prev) => ({
        ...prev,
        full_name: initialData.full_name || '',
        profile_type: initialData.profile_type || 'artist',
        bio: initialData.bio || '',
        instruments: initialData.instruments || [],
        genres: initialData.genres || [],
        city: initialData.city || '',
        avatar: initialData.avatar || '',
        favorite_bands: initialData.favorite_bands || '',
      }));
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const payload = {
      full_name: formData.full_name,
      profile_type: formData.profile_type,
      bio: formData.bio,
      favorite_bands: formData.favorite_bands,
      avatar: formData.avatar,
      instruments: formData.instruments,
      genres: formData.genres,
      city: formData.city,
    };

    try {
      if (initialData?.id) {
        const response = await profileAPI.update(initialData.id, payload);
        if (response.data.success) {
          onSave?.(response.data.data);
        } else {
          setError(response.data.error || 'Ошибка обновления профиля');
        }
      } else {
        const response = await profileAPI.create(payload);
        if (response.data.success) {
          onSave?.(response.data.data);
        } else {
          setError(response.data.error || 'Ошибка создания профиля');
        }
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка сохранения профиля');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ background: '#141414', color: '#fff', padding: '24px', borderRadius: '16px', border: '1px solid #2a2a2a', maxWidth: '600px', margin: '0 auto' }}>
      <h2 style={{ marginTop: '0', marginBottom: '20px' }}>{initialData ? 'Редактирование профиля' : 'Создание профиля'}</h2>

      {error && (
        <div style={{ background: '#f8d7da', border: '1px solid #f5c6cb', borderRadius: '4px', padding: '12px', marginBottom: '16px', color: '#721c24', fontSize: '14px' }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Полное имя / Название группы</label>
          <input
            type="text"
            name="full_name"
            value={formData.full_name}
            onChange={handleChange}
            required
            style={{ width: '100%', padding: '10px 12px', border: '1px solid #2a2a2a', borderRadius: '8px', background: '#0a0a0a', color: '#fff' }}
          />
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Тип профиля</label>
          <select
            name="profile_type"
            value={formData.profile_type}
            onChange={handleChange}
            style={{ width: '100%', padding: '10px 12px', border: '1px solid #2a2a2a', borderRadius: '8px', background: '#0a0a0a', color: '#fff' }}
          >
            <option value="artist">Исполнитель (соло)</option>
            <option value="group">Музыкальная группа</option>
          </select>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Биография</label>
          <textarea
            name="bio"
            value={formData.bio}
            onChange={handleChange}
            rows={3}
            style={{ width: '100%', padding: '10px 12px', border: '1px solid #2a2a2a', borderRadius: '8px', background: '#0a0a0a', color: '#fff' }}
          />
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Инструменты</label>
          <select
            name="instruments"
            multiple
            value={formData.instruments}
            onChange={(e) => setFormData(prev => ({...prev, instruments: Array.from(e.target.selectedOptions, o => o.value)}))}
            style={{ width: '100%', padding: '10px 12px', border: '1px solid #2a2a2a', borderRadius: '8px', background: '#0a0a0a', color: '#fff', minHeight: 100 }}
          >
            <option value="гитара">Гитара</option>
            <option value="барабаны">Барабаны</option>
            <option value="пианино">Пианино</option>
            <option value="синтезатор">Синтезатор</option>
            <option value="вокал">Вокал</option>
          </select>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Жанры</label>
          <select
            name="genres"
            multiple
            value={formData.genres}
            onChange={(e) => setFormData(prev => ({...prev, genres: Array.from(e.target.selectedOptions, o => o.value)}))}
            style={{ width: '100%', padding: '10px 12px', border: '1px solid #2a2a2a', borderRadius: '8px', background: '#0a0a0a', color: '#fff', minHeight: 100 }}
          >
            <option value="рок">Рок</option>
            <option value="поп">Поп</option>
            <option value="джаз">Джаз</option>
            <option value="электронная">Электронная</option>
          </select>


        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Город проживания</label>
          <input
            type="text"
            name="city"
            value={formData.city}
            onChange={handleChange}
            style={{ width: '100%', padding: '10px 12px', border: '1px solid #2a2a2a', borderRadius: '8px', background: '#0a0a0a', color: '#fff' }}
          />
        </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold', color: '#ccc' }}>Любимые группы</label>
                <input
                  type="text"
                  name="favorite_bands"
                  value={formData.favorite_bands}
                  onChange={handleChange}
                  style={{ width: '100%', padding: '10px 12px', border: '1px solid #2a2a2a', borderRadius: '8px', background: '#0a0a0a', color: '#fff' }}
                />
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold', color: '#ccc' }}>Аватар профиля</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => setFormData(prev => ({...prev, avatar: reader.result}));
                    reader.readAsDataURL(file);
                  }}
                  style={{ width: '100%', padding: '10px 12px', border: '1px solid #2a2a2a', borderRadius: '8px', background: '#0a0a0a', color: '#fff' }}
                />
                {formData.avatar && <img src={formData.avatar} alt="avatar" style={{ width: 64, height: 64, borderRadius: '50%', marginTop: 8, objectFit: 'cover' }} />}
              </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            type="submit"
            disabled={loading}
            style={{ flex: 1, padding: '10px 20px', background: '#c00', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '16px', cursor: loading ? 'not-allowed' : 'pointer' }}
          >
            {loading ? 'Сохранение...' : initialData ? 'Сохранить' : 'Создать профиль'}
          </button>
          <button
            type="button"
            onClick={onCancel}
            style={{ padding: '10px 20px', background: '#2a2a2a', color: '#fff', border: '1px solid #444', borderRadius: '8px', cursor: 'pointer' }}
          >
            Отмена
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProfileEditor;
