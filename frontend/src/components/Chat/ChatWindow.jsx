import React, { useRef, useEffect, useImperativeHandle, forwardRef } from 'react';

const ChatWindow = forwardRef(({ chat, messages, currentUserId, onLoadMore }, ref) => {
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);

  useImperativeHandle(ref, () => ({
    scrollToBottom: () => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }));

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const isСегодня = date.toDateString() === now.toDateString();
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    const isВчера = date.toDateString() === yesterday.toDateString();
    
    if (isСегодня) return 'Сегодня';
    if (isВчера) return 'Вчера';
    return date.toLocaleDateString();
  };

  const getInitials = (name) => {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  if (!chat) {
    return (
      <div className="chat-window-empty">
        <p>Select a conversation to start messaging</p>
      </div>
    );
  }

  return (
    <div className="chat-window" ref={messagesContainerRef}>
      <div className="chat-window-header">
        <div className="chat-window-avatar">
          {chat.target_user?.full_name ? getInitials(chat.target_user.full_name) : '?'}
        </div>
        <div className="chat-window-info">
          <h3>{chat.target_user?.full_name || 'Неизвестно'}</h3>
          {chat.target_user?.instruments?.length > 0 && (
            <span className="chat-window-instruments">
              {chat.target_user.instruments.join(', ')}
            </span>
          )}
        </div>
      </div>
      
      <div className="chat-window-messages">
        {messages.length === 0 ? (
          <div className="chat-window-empty-messages">
            <p>Пока нет сообщений</p>
            <p className="chat-window-empty-hint">Send the first message!</p>
          </div>
        ) : (
          <>
            {messages.reduce((groups, message) => {
              const date = formatDate(message.created_at);
              if (!groups[date]) groups[date] = [];
              groups[date].push(message);
              return groups;
            }, {}) && Object.entries(
              messages.reduce((groups, message) => {
                const date = formatDate(message.created_at);
                if (!groups[date]) groups[date] = [];
                groups[date].push(message);
                return groups;
              }, {})
            ).map(([date, dayMessages]) => (
              <div key={date} className="chat-messages-day-group">
                <div className="chat-messages-day-divider">
                  <span>{date}</span>
                </div>
                {dayMessages.map((message, index) => (
                  <div
                    key={message.id}
                    className={`chat-message ${message.sender_id === currentUserId ? 'sent' : 'received'}`}
                  >
                    <div className="chat-message-content">
                      <p className="chat-message-text">{message.text}</p>
                      <span className="chat-message-time">{formatTime(message.created_at)}</span>
                    </div>
                    {index === dayMessages.length - 1 && message.sender_id !== currentUserId && (
                      <div className="chat-message-status">
                        {message.is_read ? 'Прочитано' : 'Доставлено'}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </>
        )}
        <div ref={messagesEndRef} />
      </div>
      
      {onLoadMore && (
        <button className="chat-load-more" onClick={onLoadMore}>
          Load more messages
        </button>
      )}
    </div>
  );
});

export default ChatWindow;