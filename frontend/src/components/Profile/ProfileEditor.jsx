import React, { useState, useEffect } from 'react';
import { profileAPI } from '../../api/client';

const ProfileEditor = ({ onSave, onCancel, initialData }) => {
  const [formData, setFormData] = useState({
    full_name: initialData?.full_name || '',
    profile_type: initialData?.profile_type || 'artist',
    bio: initialData?.bio || '',
    instruments: initialData?.instruments ? initialData.instruments.join(', ') : '',
    genres: initialData?.genres ? initialData.genres.join(', ') : '',
    experience: initialData?.experience || '',
    skills: initialData?.skills || '',
    location_lat: initialData?.location_lat || '',
    location_lon: initialData?.location_lon || '',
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
        instruments: initialData.instruments ? initialData.instruments.join(', ') : '',
        genres: initialData.genres ? initialData.genres.join(', ') : '',
        experience: initialData.experience || '',
        skills: initialData.skills || '',
        location_lat: initialData.location_lat || '',
        location_lon: initialData.location_lon || '',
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

    const instruments = formData.instruments
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const genres = formData.genres
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      full_name: formData.full_name,
      profile_type: formData.profile_type,
      bio: formData.bio,
      experience: formData.experience,
      skills: formData.skills,
      instruments,
      genres,
      location_lat: formData.location_lat ? parseFloat(formData.location_lat) : null,
      location_lon: formData.location_lon ? parseFloat(formData.location_lon) : null,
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
    <div style={{ background: '#fff', padding: '24px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', maxWidth: '600px', margin: '0 auto' }}>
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
            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
          />
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Тип профиля</label>
          <select
            name="profile_type"
            value={formData.profile_type}
            onChange={handleChange}
            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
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
            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
          />
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Инструменты (через запятую)</label>
          <input
            type="text"
            name="instruments"
            value={formData.instruments}
            onChange={handleChange}
            placeholder="Например: гитара, барабаны, клавиши"
            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
          />
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Жанры (через запятую)</label>
          <input
            type="text"
            name="genres"
            value={formData.genres}
            onChange={handleChange}
            placeholder="Например: рок, джаз, поп"
            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
          />
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Опыт</label>
          <textarea
            name="experience"
            value={formData.experience}
            onChange={handleChange}
            rows={2}
            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
          />
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Навыки</label>
          <textarea
            name="skills"
            value={formData.skills}
            onChange={handleChange}
            rows={2}
            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
          />
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Широта</label>
          <input
            type="number"
            name="location_lat"
            value={formData.location_lat}
            onChange={handleChange}
            step="any"
            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
          />
        </div>

        <div style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Долгота</label>
          <input
            type="number"
            name="location_lon"
            value={formData.location_lon}
            onChange={handleChange}
            step="any"
            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            type="submit"
            disabled={loading}
            style={{ flex: 1, padding: '10px 20px', background: '#2196f3', color: 'white', border: 'none', borderRadius: '4px', fontSize: '16px', cursor: loading ? 'not-allowed' : 'pointer' }}
          >
            {loading ? 'Сохранение...' : initialData ? 'Сохранить' : 'Создать профиль'}
          </button>
          <button
            type="button"
            onClick={onCancel}
            style={{ padding: '10px 20px', background: '#f44336', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
          >
            Отмена
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProfileEditor;
