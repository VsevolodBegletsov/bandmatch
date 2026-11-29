import React, { useState } from 'react';
import Navbar from '../components/Navbar';

const ChatPage = () => {
  const [messages, setMessages] = useState([]);

  return (
    <>
      <Navbar />
      <div style={{ padding: '16px' }}>
        <h1>Чат</h1>
        
        {/* Messages */}
        <div style={{ background: '#fff', border: '1px solid #ddd', borderRadius: '8px', maxHeight: '400px', overflowY: 'auto', padding: '16px' }}>
          {messages.map((msg, index) => (
            <p key={index} style={{ marginBottom: '8px' }}>{msg.text}</p>
          ))}
        </div>

        {/* Input */}
        <input
          type="text"
          placeholder="Введите сообщение..."
          onKeyPress={(e) => e.key === 'Enter' && alert('Отправка сообщения...')}
        />
      </div>
    </>
  );
};

export default ChatPage;
