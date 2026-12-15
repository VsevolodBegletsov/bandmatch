import React, { useState } from 'react';
import { Link } from 'react-router-dom';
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
    favorite_bands: '',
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
      <div className="page" style={{ maxWidth: 600 }}>
        {success ? (
          <div className="card" style={{ textAlign: 'center' }}>
            <h2>Регистрация успешна!</h2>
            <p style={{ color: 'var(--text-secondary)', margin: '8px 0 20px' }}>
              Ваш аккаунт и профиль созданы.
            </p>
            <button className="btn btn-primary" onClick={() => { window.location.href = '/profile'; }}>
              Перейти к профилю
            </button>
          </div>
        ) : (
          <div className="card">
            <h1 style={{ fontSize: 24, textAlign: 'center', marginBottom: 24 }}>Регистрация</h1>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="username">Имя пользователя</label>
                <input
                  id="username"
                  className="form-input"
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  className="form-input"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="password">Пароль</label>
                <input
                  id="password"
                  className="form-input"
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="full_name">Полное имя / Название группы</label>
                <input
                  id="full_name"
                  className="form-input"
                  type="text"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="profile_type">Тип профиля</label>
                <select
                  id="profile_type"
                  className="form-select"
                  name="profile_type"
                  value={formData.profile_type}
                  onChange={handleChange}
                >
                  <option value="artist">Исполнитель (соло)</option>
                  <option value="group">Музыкальная группа</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="bio">Биография</label>
                <textarea
                  id="bio"
                  className="form-textarea"
                  name="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  rows={3}
                />
              </div>

              <div className="form-group">
                <label htmlFor="instruments">Инструменты</label>
                <select
                  id="instruments"
                  className="form-select"
                  name="instruments"
                  multiple
                  value={formData.instruments}
                  onChange={(e) => setFormData(prev => ({...prev, instruments: Array.from(e.target.selectedOptions, o => o.value)}))}
                >
                  <option value="гитара">Гитара</option>
                  <option value="барабаны">Барабаны</option>
                  <option value="пианино">Пианино</option>
                  <option value="синтезатор">Синтезатор</option>
                  <option value="вокал">Вокал</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="genres">Жанры</label>
                <select
                  id="genres"
                  className="form-select"
                  name="genres"
                  multiple
                  value={formData.genres}
                  onChange={(e) => setFormData(prev => ({...prev, genres: Array.from(e.target.selectedOptions, o => o.value)}))}
                >
                  <option value="рок">Рок</option>
                  <option value="поп">Поп</option>
                  <option value="джаз">Джаз</option>
                  <option value="электронная">Электронная</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="city">Город проживания</label>
                <input
                  id="city"
                  className="form-input"
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="favorite_bands">Любимые группы</label>
                <input
                  id="favorite_bands"
                  className="form-input"
                  type="text"
                  name="favorite_bands"
                  value={formData.favorite_bands}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="avatar">Аватар профиля</label>
                <input
                  id="avatar"
                  className="form-input"
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => setFormData(prev => ({...prev, avatar: reader.result}));
                    reader.readAsDataURL(file);
                  }}
                />
                {formData.avatar && (
                  <img src={formData.avatar} alt="avatar" className="avatar-preview" />
                )}
              </div>

              <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                {loading ? 'Регистрация...' : 'Зарегистрироваться'}
              </button>
            </form>
            <p className="auth-footer">
              Уже есть аккаунт? <Link to="/login">Войти</Link>
            </p>
          </div>
        )}
      </div>
    </>
  );
};

export default RegisterPage;