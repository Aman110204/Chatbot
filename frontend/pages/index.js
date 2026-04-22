import { useRef, useEffect, useState } from 'react';
import Head from 'next/head';
import Sidebar from '../components/chat/Sidebar';
import MessageBubble from '../components/chat/MessageBubble';
import TypingIndicator from '../components/chat/TypingIndicator';
import ChatInput from '../components/chat/ChatInput';
import QaSide from '../components/admin/QaSide';
import useChat from '../hooks/useChat';

export default function Home() {
  const { messages, sessionId, loading, sendMessage, resetChat } = useChat();
  const [activeView, setActiveView] = useState('chats');
  const [chatHistory, setChatHistory] = useState([]);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    if (!sessionId || messages.length === 0) return;

    const preview = messages.find((message) => message.role === 'user')?.content || '';

    setChatHistory((previous) => {
      const existing = previous.find((chat) => chat.sessionId === sessionId);
      if (existing) return previous;
      return [{ sessionId, preview: preview.slice(0, 40) }, ...previous].slice(0, 20);
    });
  }, [sessionId, messages]);

  function handleNewChat() {
    resetChat();
    setActiveView('chats');
  }

  const title = activeView === 'qa-side' ? 'QA Side' : 'Laptop Advisor';

  return (
    <>
      <Head>
        <title>WhatsApp Chatbot</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div style={{ display: 'flex', height: '100dvh', overflow: 'hidden' }}>
        <Sidebar
          activeView={activeView}
          onViewChange={setActiveView}
          chats={chatHistory}
          onSelectChat={() => setActiveView('chats')}
          currentSessionId={sessionId}
          onNewChat={handleNewChat}
        />

        <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div
            style={{
              padding: '14px 20px',
              borderBottom: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: 'var(--bg)',
            }}
          >
            <div>
              <h1 style={{ fontSize: 15, fontWeight: 700, margin: 0 }}>{title}</h1>
              {activeView === 'chats' && sessionId && (
                <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0, fontFamily: 'monospace' }}>
                  {sessionId.slice(0, 16)}...
                </p>
              )}
            </div>

            {activeView === 'chats' && messages.length > 0 && (
              <button
                onClick={resetChat}
                style={{
                  fontSize: 12,
                  color: 'var(--text-muted)',
                  background: 'none',
                  border: '1px solid var(--border)',
                  borderRadius: 8,
                  padding: '4px 10px',
                  cursor: 'pointer',
                }}
              >
                Reset
              </button>
            )}
          </div>

          {activeView === 'qa-side' && (
            <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              <QaSide />
            </div>
          )}

          {activeView === 'chats' && (
            <>
              <div style={{ flex: 1, overflowY: 'auto', padding: '24px 20px' }}>
                {messages.length === 0 && (
                  <div style={{ textAlign: 'center', marginTop: '15vh', color: 'var(--text-muted)' }}>
                    <div style={{ fontSize: 48, marginBottom: 12 }}>💬</div>
                    <h2 style={{ fontSize: 18, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 8 }}>
                      How can I help you today?
                    </h2>
                    <p style={{ fontSize: 14, marginBottom: 24 }}>Ask about laptops, specs, or get recommendations.</p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', maxWidth: 480, margin: '0 auto' }}>
                      {[
                        'Gaming laptop under 70000',
                        'Coding laptop under 50000',
                        'Student laptop under 40000',
                        'What is RAM?',
                      ].map((prompt) => (
                        <button
                          key={prompt}
                          onClick={() => sendMessage(prompt)}
                          style={{
                            padding: '8px 16px',
                            borderRadius: 20,
                            fontSize: 13,
                            border: '1px solid var(--border)',
                            background: 'white',
                            cursor: 'pointer',
                            color: 'var(--text-primary)',
                            transition: 'background 0.15s',
                          }}
                          onMouseEnter={(event) => { event.currentTarget.style.background = '#f5f5f5'; }}
                          onMouseLeave={(event) => { event.currentTarget.style.background = 'white'; }}
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div style={{ maxWidth: 720, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {messages.map((message) => (
                    <MessageBubble key={message.id} message={message} onOptionClick={sendMessage} />
                  ))}
                  {loading && <TypingIndicator />}
                  <div ref={bottomRef} />
                </div>
              </div>

              <div style={{ maxWidth: 760, width: '100%', margin: '0 auto', padding: '0 20px' }}>
                <ChatInput onSend={sendMessage} loading={loading} />
              </div>
            </>
          )}
        </main>
      </div>
    </>
  );
}
