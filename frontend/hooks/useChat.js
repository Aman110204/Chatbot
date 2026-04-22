import { useState, useCallback } from 'react';
import { sendMessage as apiSend, resetSession as apiReset } from '../lib/api';

export default function useChat() {
  const [messages,  setMessages]  = useState([]);
  const [sessionId, setSessionId] = useState(null);
  const [loading,   setLoading]   = useState(false);
  const [error,     setError]     = useState(null);

  const sendMessage = useCallback(async (text) => {
    if (!text.trim()) return;
    setError(null);
    setLoading(true);

    // Optimistic user bubble
    setMessages(prev => [...prev, { role: 'user', content: text, id: Date.now() }]);

    try {
      const data = await apiSend(text, sessionId);
      if (!sessionId) setSessionId(data.sessionId);

      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: data.reply,
          options: data.options || [],
          laptops: data.laptops || [],
          comparison: data.comparison || null,
          id: Date.now() + 1,
        },
      ]);
    } catch (err) {
      setError(err.message);
      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: '⚠️ Something went wrong. Please try again.', id: Date.now() + 1 },
      ]);
    } finally {
      setLoading(false);
    }
  }, [sessionId]);

  const resetChat = useCallback(async () => {
    if (sessionId) {
      try { await apiReset(sessionId); } catch (_) {}
    }
    setMessages([]);
    setSessionId(null);
    setError(null);
  }, [sessionId]);

  return { messages, sessionId, loading, error, sendMessage, resetChat };
}
