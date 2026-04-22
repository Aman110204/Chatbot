export default function TypingIndicator() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
      <div style={{
        width: 28, height: 28, borderRadius: '50%',
        background: 'linear-gradient(135deg, #10a37f, #0d8c6d)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14,
      }}>
        🤖
      </div>
      <div style={{
        padding: '10px 14px', borderRadius: '18px 18px 18px 4px',
        background: 'var(--bot-bubble)', border: '1px solid var(--border)',
        display: 'flex', gap: 4, alignItems: 'center',
      }}>
        {[0, 1, 2].map(i => (
          <span key={i} style={{
            width: 7, height: 7, borderRadius: '50%', background: '#aaa',
            display: 'inline-block',
            animation: `dotBounce 1.4s ease-in-out ${i * 0.2}s infinite`,
          }} />
        ))}
      </div>
    </div>
  );
}
