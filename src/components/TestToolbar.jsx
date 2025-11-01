import { useState } from 'react';

export function TestToolbar({ onClose }) {
  const [message, setMessage] = useState('');

  return (
    <div className="convo-app">
      <div className="app-header">
        <div className="header-left">
          <span className="drag-handle">⋮⋮</span>
          <span className="app-title">ConvoAI Test</span>
        </div>
        <div className="header-right">
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
      </div>
      
      <div className="messages-area">
        <div className="empty-state">
          <h2>Test Mode</h2>
          <p>If you can see this, React is working!</p>
        </div>
      </div>
      
      <div className="input-area">
        <div className="input-row">
          <input
            type="text"
            className="chat-input"
            placeholder="Test input..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <button className="send-btn">→</button>
        </div>
      </div>
    </div>
  );
}