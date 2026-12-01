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
    city: '',
    avatar: '',
    instruments: [],
    genres: [],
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

    try {
      const response = await authAPI.register({
        username: formData.username,
        email: formData.email,
        password: formData.password,
        full_name: formData.full_name,
        profile_type: formData.profile_type,
        bio: formData.bio,
          favorite_bands: formData.favorite_bands,
      avatar: formData.avatar,
        city: formData.city,
        instruments: formData.instruments,
        genres: formData.genres,
      });

      if (response.data.success) {
        localStorage.setItem('token', response.data.data.token);
        localStorage.setItem('username', formData.username);
        localStorage.setItem('profile_id', response.data.data.profile.id);
        localStorage.setItem('refresh', response.data.data.refresh);
        localStorage.setItem('profile_type', response.data.data.profile.profile_type);
        localStorage.setItem('user_id', response.data.data.user.id);
        setSuccess(true);
      }
    } catch (err) {
      const errData = err.response?.data?.error;
      if (errData && typeof errData === 'object') {
        setError(Object.values(errData).flat().join(' '));
      } else {
        setError(errData || 'Ошибка регистрации');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div style={{ maxWidth: '560px', margin: '40px auto', padding: '0 16px', color: '#fff' }}>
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
            <form onSubmit={handleSubmit} style={{ background: '#141414', color: '#fff', padding: '24px', borderRadius: '16px', border: '1px solid #2a2a2a' }}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Имя пользователя</label>
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  required
                  style={{ width: '100%', padding: '10px 12px', border: '1px solid #2a2a2a', borderRadius: '8px', background: '#0a0a0a', color: '#fff' }}
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  style={{ width: '100%', padding: '10px 12px', border: '1px solid #2a2a2a', borderRadius: '8px', background: '#0a0a0a', color: '#fff' }}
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
                  style={{ width: '100%', padding: '10px 12px', border: '1px solid #2a2a2a', borderRadius: '8px', background: '#0a0a0a', color: '#fff' }}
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
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold', color: '#ccc' }}>Город проживания</label>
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

              <button
                type="submit"
                disabled={loading}
                style={{ width: '100%', padding: '12px', background: '#c00', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '16px', cursor: loading ? 'not-allowed' : 'pointer' }}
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
