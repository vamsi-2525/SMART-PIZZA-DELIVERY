import React, { useState } from 'react';
import { Send, Bot } from 'lucide-react';
import api from '../../api/axiosInstance';
import toast from 'react-hot-toast';

const AIChatbot = () => {
  const [messages, setMessages] = useState([{ role: 'bot', text: 'Hi! I am the SmartPizza AI. How can I help you today?' }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMsg = input.trim();
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setInput('');
    setLoading(true);
    
    try {
      const { data } = await api.post('/ai/chat', { message: userMsg });
      setMessages(prev => [...prev, { role: 'bot', text: data.reply }]);
    } catch (err) {
      toast.error('Failed to connect to AI');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ai-chatbot card" style={{ height: 400, display: 'flex', flexDirection: 'column' }}>
      <div className="chat-header" style={{ padding: 16, borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center' }}>
        <Bot size={20} color="var(--primary)" style={{ marginRight: 10 }} />
        <h4 style={{ margin: 0 }}>SmartPizza Assistant</h4>
      </div>
      <div className="chat-messages" style={{ flex: 1, padding: 16, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {messages.map((msg, i) => (
          <div key={i} className={`chat-msg ${msg.role}`} style={{ alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start', background: msg.role === 'user' ? 'var(--primary)' : 'var(--bg-secondary)', color: msg.role === 'user' ? 'white' : 'var(--text-main)', padding: '8px 12px', borderRadius: 12, maxWidth: '80%' }}>
            {msg.text}
          </div>
        ))}
        {loading && <div className="chat-msg bot" style={{ alignSelf: 'flex-start', background: 'var(--bg-secondary)', padding: '8px 12px', borderRadius: 12 }}>...</div>}
      </div>
      <div className="chat-input" style={{ padding: 16, borderTop: '1px solid var(--border)', display: 'flex', gap: 10 }}>
        <input 
          type="text" 
          className="form-control" 
          value={input} 
          onChange={e => setInput(e.target.value)} 
          onKeyDown={e => e.key === 'Enter' && sendMessage()}
          placeholder="Ask me about pizzas..." 
        />
        <button className="btn btn-primary" onClick={sendMessage} disabled={loading}>
          <Send size={16} />
        </button>
      </div>
    </div>
  );
};

export default AIChatbot;
