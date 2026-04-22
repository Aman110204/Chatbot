'use client';

import { useState } from 'react';
import QaList from './QaList';
import AddQaForm from './AddQaForm';

export default function QaSide() {
  const [tab, setTab] = useState<'list' | 'add'>('list');
  const [refreshKey, setRefreshKey] = useState(0);

  function handleQaSaved() {
    setRefreshKey((k) => k + 1);
    setTab('list');
  }

  const tabStyle = (active: boolean) => ({
    padding: '8px 20px',
    borderRadius: 8,
    border: active ? '1px solid rgba(16, 163, 127, 0.25)' : '1px solid var(--border)',
    background: active ? '#e8f5f1' : 'white',
    color: active ? 'var(--accent)' : 'var(--text-muted)',
    fontWeight: active ? 700 : 500,
    fontSize: 13,
    cursor: 'pointer',
    transition: 'background 0.15s ease, color 0.15s ease',
    fontFamily: 'inherit',
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#fcfcfc' }}>
      {/* Sub-header tabs */}
      <div
        style={{
          padding: '14px 24px',
          borderBottom: '1px solid var(--border)',
          background: 'white',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <button style={tabStyle(tab === 'list')} onClick={() => setTab('list')}>
          View QAs
        </button>
        <button style={tabStyle(tab === 'add')} onClick={() => setTab('add')}>
          + Add QA
        </button>
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {tab === 'list' && <QaList refreshKey={refreshKey} />}
        {tab === 'add' && <AddQaForm onSuccess={handleQaSaved} />}
      </div>
    </div>
  );
}
