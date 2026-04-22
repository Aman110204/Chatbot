import { useState, useRef, useEffect } from 'react';

export default function ChatInput({ onSend, loading, disabled }) {
  const [value, setValue] = useState('');
  const textareaRef = useRef(null);

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 160) + 'px';
  }, [value]);

  function submit() {
    const trimmed = value.trim();
    if (!trimmed || loading || disabled) return;
    onSend(trimmed);
    setValue('');
  }

  function onKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  }

  return (
    <div style={{
      padding: '12px 16px 16px',
      borderTop: '1px solid var(--border)',
      background: 'var(--bg)',
    }}>
      <div style={{
        display: 'flex', alignItems: 'flex-end', gap: 8,
        border: '1px solid var(--border)', borderRadius: 14,
        padding: '6px 6px 6px 14px',
        background: 'white',
        boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
        transition: 'border-color 0.15s',
      }}
        onFocus={e => e.currentTarget.style.borderColor = 'var(--accent)'}
        onBlur={e => e.currentTarget.style.borderColor = 'var(--border)'}
      >
        <textarea
          ref={textareaRef}
          value={value}
          onChange={e => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          disabled={loading || disabled}
          placeholder="Message…"
          rows={1}
          style={{
            flex: 1, border: 'none', outline: 'none', resize: 'none',
            fontSize: 14, lineHeight: 1.5, background: 'transparent',
            color: 'var(--text-primary)', fontFamily: 'inherit',
            maxHeight: 160, overflowY: 'auto',
          }}
        />
        <button
          onClick={submit}
          disabled={!value.trim() || loading || disabled}
          style={{
            width: 34, height: 34, borderRadius: 10, border: 'none',
            background: value.trim() && !loading ? 'var(--accent)' : '#d1d1d1',
            color: 'white', cursor: value.trim() && !loading ? 'pointer' : 'default',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 16, flexShrink: 0, transition: 'background 0.15s',
          }}
          aria-label="Send"
        >
          {loading ? <LoadingDots /> : '↑'}
        </button>
      </div>
      <p style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center', marginTop: 6 }}>
        Press Enter to send · Shift+Enter for new line
      </p>
    </div>
  );
}

function LoadingDots() {
  return (
    <span style={{ display: 'flex', gap: 3, alignItems: 'center', height: 16 }}>
      {[0, 1, 2].map(i => (
        <span key={i} style={{
          width: 5, height: 5, borderRadius: '50%', background: 'white',
          display: 'inline-block',
          animation: `dotBounce 1.4s ease-in-out ${i * 0.2}s infinite`,
        }} />
      ))}
    </span>
  );
}
