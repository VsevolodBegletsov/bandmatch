import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import ProfilePage from './pages/ProfilePage';
import FeedPage from './pages/FeedPage';
import ChatPage from './pages/ChatPage';
import RegisterPage from './pages/RegisterPage';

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
          <Route path="/" element={<FeedPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/feed" element={<FeedPage />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
