import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';
import ProfilePage from './pages/ProfilePage';
import FeedPage from './pages/FeedPage';
import ChatPage from './pages/ChatPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" replace />;
};

function App() {
  return (
    <BrowserRouter>
      <nav style={{ background: '#333', padding: '16px', color: 'white' }}>
        <div style={{ display: 'flex', gap: '16px' }}>
          <Link to="/profile" style={{ color: 'white', textDecoration: 'none', padding: '8px 16px' }}>Профиль</Link>
          <Link to="/feed" style={{ color: 'white', textDecoration: 'none', padding: '8px 16px' }}>Лента</Link>
          <Link to="/chat" style={{ color: 'white', textDecoration: 'none', padding: '8px 16px' }}>Чат</Link>
          <Link to="/register" style={{ color: '#4caf50', textDecoration: 'none', padding: '8px 16px', fontWeight: 'bold' }}>Регистрация</Link>
        </div>
      </nav>
      <div style={{ margin: '0 auto', maxWidth: '1200px', padding: '0 16px' }}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/chat/*"
            element={
              <ProtectedRoute>
                <ChatPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/feed"
            element={
              <ProtectedRoute>
                <FeedPage />
              </ProtectedRoute>
            }
          />
          <Route path="/" element={<Navigate to="/feed" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
