import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import ChatList from '../components/Chat/ChatList';
import ChatWindow from '../components/Chat/ChatWindow';
import SendMessage from '../components/Chat/SendMessage';
import apiClient from '../api/client';
import '../components/Chat/Chat.css';

const ChatPage = () => {
  const { chatId } = useParams();
  const navigate = useNavigate();
  
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(chatId || null);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [currentUserId, setCurrentUserId] = useState(() => localStorage.getItem('user_id'));
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [wsConnected, setWsConnected] = useState(false);
  const limit = 50;
  
  const wsRef = useRef(null);
  const messagesEndRef = useRef(null);

  const fetchChats = useCallback(async () => {
    try {
      const response = await apiClient.get('/chats/');
      if (response.data.success) {
        setChats(response.data.data.chats);
      }
    } catch (err) {
      console.error('Failed to fetch chats:', err);
      setError('Failed to load conversations');
    }
  }, []);

  const fetchChatDetail = useCallback(async (chatId) => {
    try {
      const response = await apiClient.get(`/chats/${chatId}/`);
      if (response.data.success) {
        setActiveChat(response.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch chat detail:', err);
    }
  }, []);

  const fetchMessages = useCallback(async (chatId, offset = 0, append = false) => {
    try {
      const response = await apiClient.get(`/chats/${chatId}/messages/`, {
        params: { limit, offset }
      });
      if (response.data.success) {
        const newMessages = response.data.data.messages;
        if (append) {
          setMessages(prev => [...newMessages, ...prev]);
        } else {
          setMessages(newMessages);
        }
        setHasMore(newMessages.length === limit);
        setOffset(offset + newMessages.length);
      }
    } catch (err) {
      console.error('Failed to fetch messages:', err);
    }
  }, []);

  const loadMoreMessages = useCallback(() => {
    if (activeChatId && hasMore && !loading) {
      fetchMessages(activeChatId, offset, true);
    }
  }, [activeChatId, hasMore, loading, offset, fetchMessages]);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const connectWebSocket = useCallback((chatId) => {
    if (wsRef.current) {
      wsRef.current.close();
    }

    const token = localStorage.getItem('token');
    const wsUrl = `ws://localhost:8000/ws/chat/${chatId}/?token=${token}`;
    
    wsRef.current = new WebSocket(wsUrl);
    
    wsRef.current.onopen = () => {
      console.log('WebSocket connected');
      setWsConnected(true);
    };
    
    wsRef.current.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'message' && data.message) {
          setMessages(prev => {
            const exists = prev.some(m => m.id === data.message.id);
            if (exists) return prev;
            return [...prev, data.message];
          });
        }
      } catch (err) {
        console.error('Failed to parse WebSocket message:', err);
      }
    };
    
    wsRef.current.onclose = () => {
      console.log('WebSocket disconnected');
      setWsConnected(false);
    };
    
    wsRef.current.onerror = (error) => {
      console.error('WebSocket error:', error);
      setWsConnected(false);
    };
  }, []);

  const handleSendMessage = useCallback((text) => {
    if (!activeChatId || sending) return;
    
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'message', text }));
    } else {
      setSending(true);
      apiClient.post(`/chats/${activeChatId}/messages/create/`, { text })
        .then(response => {
          if (response.data.success) {
            setMessages(prev => [...prev, response.data.data]);
          }
        })
        .catch(err => {
          console.error('Failed to send message:', err);
          setError('Failed to send message');
        })
        .finally(() => setSending(false));
    }
  }, [activeChatId, sending]);

  const handleSelectChat = useCallback((chatId) => {
    setActiveChatId(chatId);
    setOffset(0);
    setHasMore(true);
    setMessages([]);
    navigate(`/chat/${chatId}`);
  }, [navigate]);

  const handleCreateChat = useCallback(async (targetUserId) => {
    try {
      const response = await apiClient.post('/chats/create/', { target_user_id: targetUserId });
      if (response.data.success) {
        const newChat = response.data.data;
        setChats(prev => [newChat, ...prev.filter(c => c.id !== newChat.id)]);
        handleSelectChat(newChat.id);
      }
    } catch (err) {
      console.error('Failed to create chat:', err);
      setError('Failed to create conversation');
    }
  }, [handleSelectChat]);

  useEffect(() => {
    fetchChats();
    setLoading(false);
  }, [fetchChats]);

  useEffect(() => {
    if (activeChatId) {
      fetchChatDetail(activeChatId);
      fetchMessages(activeChatId);
      connectWebSocket(activeChatId);
    } else {
      setActiveChat(null);
      setMessages([]);
    }

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [activeChatId, fetchChatDetail, fetchMessages, connectWebSocket]);

  return (
    <>
      <Navbar />
      <div className="chat-page">
        <div className="chat-page-header">
          <h1>Messages</h1>
          <div className="connection-status">
            <span className={wsConnected ? 'connected' : 'disconnected'}></span>
            {wsConnected ? 'Online' : 'Connecting...'}
          </div>
        </div>
        
        <div className="chat-page-layout">
          <aside className="chat-sidebar">
            <ChatList
              chats={chats}
              activeChatId={activeChatId}
              onSelectChat={handleSelectChat}
            />
          </aside>
          
          <main className="chat-main">
            {activeChat ? (
              <>
                <ChatWindow
                  chat={activeChat}
                  messages={messages}
                  currentUserId={currentUserId}
                  onLoadMore={loadMoreMessages}
                  messagesEndRef={messagesEndRef}
                />
                <SendMessage
                  onSend={handleSendMessage}
                  disabled={sending || !activeChatId}
                />
              </>
            ) : (
              <div className="chat-empty-state">
                <div className="chat-empty-icon">💬</div>
                <h2>No conversation selected</h2>
                <p>Select a chat from the list or start a new conversation from the Feed</p>
              </div>
            )}
          </main>
        </div>
        
        {error && (
          <div className="chat-error-toast">
            {error}
            <button onClick={() => setError(null)}>✕</button>
          </div>
        )}
      </div>
    </>
  );
};

export default ChatPage;