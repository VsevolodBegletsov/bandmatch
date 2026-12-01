import React, { useState, useRef, useEffect } from 'react';

const SendMessage = ({ onSend, disabled, placeholder = 'Введите сообщение...' }) => {
  const [text, setText] = useState('');
  const textareaRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim() || disabled) return;
    onSend(text.trim());
    setText('');
    textareaRef.current.style.height = 'auto';
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const adjustHeight = () => {
    const textarea = textareaRef.current;
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
  };

  useEffect(() => {
    adjustHeight();
  }, [text]);

  return (
    <form className="send-message-form" onSubmit={handleSubmit}>
      <div className="send-message-input-wrapper">
        <textarea
          ref={textareaRef}
          className="send-message-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          rows={1}
          maxLength={5000}
        />
        <div className="send-message-char-count">
          {text.length}/5000
        </div>
      </div>
      <button
        type="submit"
        className="send-message-button"
        disabled={!text.trim() || disabled}
      >
        Send
      </button>
    </form>
  );
};

export default SendMessage;