'use client';

import { useEffect, useState } from 'react';
import { fetchQaEntries, QaEntry } from '../../services/qa.service';

type QaListProps = {
  refreshKey?: number;
};

function formatAnswer(entry: QaEntry) {
  if (entry.type === 'OPTIONS') {
    return Array.isArray(entry.options) && entry.options.length > 0
      ? entry.options.join(', ')
      : 'No options provided';
  }

  return entry.answer?.trim() || 'No answer provided';
}

export default function QaList({ refreshKey = 0 }: QaListProps) {
  const [entries, setEntries] = useState<QaEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadEntries() {
      setLoading(true);
      setError('');

      try {
        const response = await fetchQaEntries();
        if (!active) return;
        setEntries(response.entries);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load Q&A entries.');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadEntries();

    return () => {
      active = false;
    };
  }, [refreshKey]);

  if (loading) {
    return (
      <div style={{ padding: '32px 24px' }}>
        <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>Loading Q&A entries...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '32px 24px' }}>
        <div
          style={{
            maxWidth: 720,
            margin: '0 auto',
            padding: '16px 18px',
            borderRadius: 12,
            border: '1px solid #f0c7c7',
            background: '#fff6f6',
            color: '#b42318',
            fontSize: 14,
          }}
        >
          {error}
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '32px 24px' }}>
      <div style={{ maxWidth: 960, margin: '0 auto' }}>
        {entries.length === 0 ? (
          <div
            style={{
              padding: '28px',
              borderRadius: 16,
              border: '1px solid var(--border)',
              background: 'white',
              textAlign: 'center',
            }}
          >
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>No Q&A entries yet</h2>
            <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>
              Add your first question and answer to populate this list.
            </p>
          </div>
        ) : (
          <div
            style={{
              borderRadius: 16,
              border: '1px solid var(--border)',
              background: 'white',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(240px, 1.1fr) minmax(280px, 1.4fr)',
                gap: 0,
                padding: '14px 18px',
                borderBottom: '1px solid var(--border)',
                background: '#fafafa',
                fontSize: 12,
                fontWeight: 700,
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}
            >
              <span>Question</span>
              <span>Answer</span>
            </div>

            {entries.map((entry, index) => (
              <div
                key={entry.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'minmax(240px, 1.1fr) minmax(280px, 1.4fr)',
                  gap: 18,
                  padding: '18px',
                  borderBottom: index === entries.length - 1 ? 'none' : '1px solid var(--border)',
                }}
              >
                <div>
                  <p style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.5 }}>
                    {entry.questionText}
                  </p>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        color: 'var(--accent)',
                        background: '#e8f5f1',
                        borderRadius: 999,
                        padding: '4px 8px',
                      }}
                    >
                      {entry.type}
                    </span>
                    {entry.tags?.map((tag) => (
                      <span
                        key={`${entry.id}-${tag}`}
                        style={{
                          fontSize: 11,
                          color: 'var(--text-muted)',
                          background: '#f5f5f5',
                          borderRadius: 999,
                          padding: '4px 8px',
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <p style={{ fontSize: 14, color: 'var(--text-primary)', lineHeight: 1.6 }}>{formatAnswer(entry)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
