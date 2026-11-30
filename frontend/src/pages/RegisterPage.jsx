import React, { useState } from 'react';
import { authAPI } from '../api/client';
import Navbar from '../components/Navbar';

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    full_name: '',
    profile_type: 'artist',
    bio: '',
    experience: '',
    skills: '',
    location_lat: '',
    location_lon: '',
    instruments: '',
    genres: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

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

    const location_lat = formData.location_lat ? parseFloat(formData.location_lat) : null;
    const location_lon = formData.location_lon ? parseFloat(formData.location_lon) : null;

    try {
      const response = await authAPI.register({
        username: formData.username,
        email: formData.email,
        password: formData.password,
        full_name: formData.full_name,
        profile_type: formData.profile_type,
        bio: formData.bio,
        experience: formData.experience,
        skills: formData.skills,
        location_lat,
        location_lon,
        instruments,
        genres,
      });

      if (response.data.success) {
        localStorage.setItem('token', response.data.data.token);
        localStorage.setItem('refresh', response.data.data.refresh);
        setSuccess(true);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка регистрации');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div style={{ maxWidth: '500px', margin: '40px auto', padding: '0 16px' }}>
        {success ? (
          <div style={{ background: '#d4edda', border: '1px solid #c3e6cb', borderRadius: '8px', padding: '24px', textAlign: 'center' }}>
            <h2 style={{ color: '#155724', marginBottom: '16px' }}>Регистрация успешна!</h2>
            <p>Ваш аккаунт и профиль созданы. Перенаправление...</p>
            <button
              onClick={() => { window.location.href = '/profile'; }}
              style={{ background: '#2196f3', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '4px', cursor: 'pointer' }}
            >
              Перейти к профилю
            </button>
          </div>
        ) : (
          <>
            <h1 style={{ textAlign: 'center', marginBottom: '24px' }}>Регистрация</h1>
            {error && (
              <div style={{ background: '#f8d7da', border: '1px solid #f5c6cb', borderRadius: '8px', padding: '16px', marginBottom: '16px', color: '#721c24' }}>
                {error}
              </div>
            )}
            <form onSubmit={handleSubmit} style={{ background: '#fff', padding: '24px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Имя пользователя</label>
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  required
                  style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Пароль</label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                />
              </div>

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
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Широта (Location Lat)</label>
                <input
                  type="number"
                  name="location_lat"
                  value={formData.location_lat}
                  onChange={handleChange}
                  step="any"
                  style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Долгота (Location Lon)</label>
                <input
                  type="number"
                  name="location_lon"
                  value={formData.location_lon}
                  onChange={handleChange}
                  step="any"
                  style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                style={{ width: '100%', padding: '12px', background: '#2196f3', color: 'white', border: 'none', borderRadius: '4px', fontSize: '16px', cursor: loading ? 'not-allowed' : 'pointer' }}
              >
                {loading ? 'Регистрация...' : 'Зарегистрироваться'}
              </button>
            </form>
            <p style={{ marginTop: '16px', textAlign: 'center', color: '#666' }}>
              Уже есть аккаунт? <a href="/" style={{ color: '#2196f3' }}>Войти</a>
            </p>
          </>
        )}
      </div>
    </>
  );
};

export default RegisterPage;
