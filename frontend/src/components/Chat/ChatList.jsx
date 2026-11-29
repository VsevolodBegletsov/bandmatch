import React from 'react';
import { Link } from 'react-router-dom';

const ChatList = ({ chats, activeChatId, onSelectChat }) => {
  const formatTime = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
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

  if (!chats || chats.length === 0) {
    return (
      <div className="chat-list-empty">
        <div className="chat-list-empty-icon">💬</div>
        <p className="chat-list-empty-text">No conversations yet</p>
        <p className="chat-list-empty-subtext">Start a conversation from the Feed</p>
      </div>
    );
  }

  return (
    <div className="chat-list">
      {chats.map((chat) => (
        <Link
          key={chat.id}
          to={`/chat/${chat.id}`}
          className={`chat-list-item ${chat.id === activeChatId ? 'active' : ''}`}
          onClick={(e) => {
            e.preventDefault();
            onSelectChat(chat.id);
          }}
        >
          <div className="chat-list-avatar">
            {chat.target_user?.full_name ? getInitials(chat.target_user.full_name) : '?'}
          </div>
          <div className="chat-list-info">
            <div className="chat-list-header">
              <span className="chat-list-name">
                {chat.target_user?.full_name || 'Unknown'}
              </span>
              <span className="chat-list-time">
                {formatTime(chat.last_message_at)}
              </span>
            </div>
            <div className="chat-list-preview">
              {chat.target_user?.instruments?.length > 0 && (
                <span className="chat-list-instruments">
                  {chat.target_user.instruments.slice(0, 3).join(', ')}
                </span>
              )}
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
};

export default ChatList;