export default function MessageBubble({ message, onOptionClick }) {
  const isUser = message.role === 'user';

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: isUser ? 'flex-end' : 'flex-start',
        marginBottom: 4,
        animation: 'fadeUp 0.2s ease forwards',
      }}
    >
      {!isUser && (
        <div style={{
          width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
          background: 'linear-gradient(135deg, #10a37f, #0d8c6d)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 14, marginRight: 8, marginTop: 2,
        }}>
          🤖
        </div>
      )}

      <div style={{ maxWidth: '72%' }}>
        {/* Main bubble */}
        <div
          style={{
            padding: '10px 14px',
            borderRadius: isUser ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
            background: isUser ? 'var(--accent)' : 'var(--bot-bubble)',
            color: isUser ? '#fff' : 'var(--text-primary)',
            fontSize: 14,
            lineHeight: 1.6,
            border: isUser ? 'none' : '1px solid var(--border)',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
          }}
        >
          <FormattedText text={message.content} isUser={isUser} />
        </div>

        {/* Laptop cards */}
        {message.laptops?.length > 0 && (
          <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
            {message.laptops.map((l, i) => (
              <LaptopCard key={l.id} laptop={l} rank={i + 1} onOptionClick={onOptionClick} />
            ))}
          </div>
        )}

        {/* Comparison */}
        {message.comparison && (
          <ComparisonTable a={message.comparison.a} b={message.comparison.b} />
        )}

        {/* Quick options */}
        {message.options?.length > 0 && (
          <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {message.options.map(opt => (
              <button
                key={opt}
                onClick={() => onOptionClick(opt)}
                style={{
                  padding: '5px 12px', borderRadius: 16, fontSize: 12,
                  border: '1px solid var(--border)', background: 'white',
                  color: 'var(--text-primary)', cursor: 'pointer',
                  transition: 'background 0.15s, color 0.15s',
                }}
                onMouseEnter={e => { e.currentTarget.style.background = 'var(--accent)'; e.currentTarget.style.color = '#fff'; e.currentTarget.style.borderColor = 'var(--accent)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'white'; e.currentTarget.style.color = 'var(--text-primary)'; e.currentTarget.style.borderColor = 'var(--border)'; }}
              >
                {opt}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────

function FormattedText({ text, isUser }) {
  if (!text) return null;
  // Bold: **text**
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith('**') && part.endsWith('**')
          ? <strong key={i}>{part.slice(2, -2)}</strong>
          : <span key={i}>{part}</span>
      )}
    </>
  );
}

function LaptopCard({ laptop, rank, onOptionClick }) {
  const fmtPrice = p => `₹${Number(p).toLocaleString('en-IN')}`;
  const tags = (laptop.purposes || '').split(',').filter(Boolean);

  return (
    <div style={{
      border: '1px solid var(--border)', borderRadius: 12, padding: '12px 14px',
      background: 'white', fontSize: 13,
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
        <div>
          <span style={{ fontSize: 11, color: 'var(--accent)', fontWeight: 700 }}>#{rank}</span>
          <span style={{ fontWeight: 700, marginLeft: 4 }}>{laptop.name}</span>
        </div>
        <span style={{ fontWeight: 700, color: 'var(--accent)', fontSize: 14 }}>{fmtPrice(laptop.price)}</span>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 6 }}>
        {[
          `🧠 ${laptop.ram}GB RAM`,
          `💾 ${laptop.storage}GB SSD`,
          `⚡ ${laptop.processor?.split(' ').slice(0, 3).join(' ')}`,
          `🎮 ${laptop.gpu?.split(' ').slice(0, 3).join(' ')}`,
          `🔋 ~${laptop.battery}h`,
          `⚖️ ${laptop.weight}kg`,
        ].map(spec => (
          <span key={spec} style={{
            fontSize: 11, padding: '2px 8px', borderRadius: 12,
            background: '#f0f0f0', color: '#444',
          }}>
            {spec}
          </span>
        ))}
      </div>
      {tags.length > 0 && (
        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
          Best for: {tags.join(', ')}
        </div>
      )}
      <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
        <button
          onClick={() => onOptionClick(`Tell me more about ${laptop.name}`)}
          style={{
            fontSize: 11, padding: '4px 10px', borderRadius: 8, cursor: 'pointer',
            border: '1px solid var(--accent)', background: 'transparent', color: 'var(--accent)',
          }}
        >
          Details →
        </button>
        <button
          onClick={() => onOptionClick(`Show ${laptop.brand} variants`)}
          style={{
            fontSize: 11, padding: '4px 10px', borderRadius: 8, cursor: 'pointer',
            border: '1px solid var(--border)', background: 'transparent', color: 'var(--text-muted)',
          }}
        >
          Variants →
        </button>
      </div>
    </div>
  );
}

function ComparisonTable({ a, b }) {
  const fmtPrice = p => `₹${Number(p).toLocaleString('en-IN')}`;
  const rows = [
    { label: 'Price',     va: fmtPrice(a.price),  vb: fmtPrice(b.price),  winFn: () => a.price < b.price ? 'a' : 'b' },
    { label: 'RAM',       va: `${a.ram}GB`,        vb: `${b.ram}GB`,       winFn: () => a.ram > b.ram ? 'a' : 'b' },
    { label: 'Storage',   va: `${a.storage}GB`,    vb: `${b.storage}GB`,   winFn: () => a.storage > b.storage ? 'a' : 'b' },
    { label: 'Battery',   va: `~${a.battery}h`,    vb: `~${b.battery}h`,   winFn: () => a.battery > b.battery ? 'a' : 'b' },
    { label: 'Weight',    va: `${a.weight}kg`,     vb: `${b.weight}kg`,    winFn: () => a.weight < b.weight ? 'a' : 'b' },
    { label: 'Processor', va: a.processor,         vb: b.processor,        winFn: () => null },
    { label: 'GPU',       va: a.gpu,               vb: b.gpu,              winFn: () => null },
  ];

  const th = { padding: '6px 10px', fontSize: 12, fontWeight: 700, borderBottom: '2px solid var(--border)', textAlign: 'center' };
  const td = { padding: '6px 10px', fontSize: 12, textAlign: 'center', borderBottom: '1px solid var(--border)' };

  return (
    <div style={{ marginTop: 10, overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', background: 'white', borderRadius: 10, overflow: 'hidden', border: '1px solid var(--border)' }}>
        <thead>
          <tr style={{ background: '#f0fdf9' }}>
            <th style={{ ...th, textAlign: 'left' }}>Spec</th>
            <th style={th}>{a.name.split(' ').slice(0, 2).join(' ')}</th>
            <th style={th}>{b.name.split(' ').slice(0, 2).join(' ')}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(row => {
            const winner = row.winFn();
            return (
              <tr key={row.label}>
                <td style={{ ...td, textAlign: 'left', fontWeight: 600, color: 'var(--text-muted)' }}>{row.label}</td>
                <td style={{ ...td, fontWeight: winner === 'a' ? 700 : 400, color: winner === 'a' ? 'var(--accent)' : 'inherit' }}>{row.va}</td>
                <td style={{ ...td, fontWeight: winner === 'b' ? 700 : 400, color: winner === 'b' ? 'var(--accent)' : 'inherit' }}>{row.vb}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
