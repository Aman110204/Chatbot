'use client';

import { CSSProperties, ReactNode, useState } from 'react';

type ViewId = 'chats' | 'qa-side';

type ChatHistoryItem = {
  sessionId: string;
  preview: string;
};

type SidebarProps = {
  activeView: ViewId;
  onViewChange: (view: ViewId) => void;
  chats?: ChatHistoryItem[];
  onSelectChat: (sessionId: string) => void;
  currentSessionId: string | null;
  onNewChat: () => void;
};

type NavItem = {
  id: ViewId;
  label: string;
  icon: ReactNode;
};

const iconColor = 'currentColor';

function IconWrapper({ children }: { children: ReactNode }) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 18,
        height: 18,
        flexShrink: 0,
      }}
    >
      {children}
    </span>
  );
}

function PlusSquareIcon() {
  return (
    <IconWrapper>
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke={iconColor} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3.5" y="3.5" width="17" height="17" rx="4" />
        <path d="M12 8v8" />
        <path d="M8 12h8" />
      </svg>
    </IconWrapper>
  );
}

function MessageIcon() {
  return (
    <IconWrapper>
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke={iconColor} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 18.5 3.5 20V6.5A2.5 2.5 0 0 1 6 4h12a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 18 16H8.5L7 18.5Z" />
      </svg>
    </IconWrapper>
  );
}

function AdminIcon() {
  return (
    <IconWrapper>
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke={iconColor} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2a5 5 0 1 1 0 10A5 5 0 0 1 12 2z" />
        <path d="M21 21a9 9 0 1 0-18 0" />
      </svg>
    </IconWrapper>
  );
}

function ChevronIcon({ collapsed }: { collapsed: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="white"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ transform: collapsed ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease' }}
    >
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

const NAV_ITEMS: NavItem[] = [
  { id: 'chats', label: 'Chats', icon: <MessageIcon /> },
  { id: 'qa-side', label: 'QA Side', icon: <AdminIcon /> },
];

const sharedButtonStyle: CSSProperties = {
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  borderRadius: 10,
  cursor: 'pointer',
  fontSize: 13,
  transition: 'background 0.15s ease, color 0.15s ease, border-color 0.15s ease',
};

export default function Sidebar({
  activeView,
  onViewChange,
  chats = [],
  onSelectChat,
  currentSessionId,
  onNewChat,
}: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      style={{
        width: collapsed ? 68 : 248,
        minWidth: collapsed ? 68 : 248,
        background: 'var(--sidebar-bg)',
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.2s ease',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          padding: '16px 12px',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <button
          type="button"
          onClick={() => setCollapsed((value) => !value)}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          style={{
            width: 34,
            height: 34,
            borderRadius: 10,
            border: 'none',
            flexShrink: 0,
            background: 'linear-gradient(135deg, #10a37f, #0d8c6d)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <ChevronIcon collapsed={collapsed} />
        </button>
        {!collapsed && (
          <div style={{ minWidth: 0 }}>
            <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>Chatbot</p>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>Assistant workspace</p>
          </div>
        )}
      </div>

      <div style={{ padding: '12px 10px 6px' }}>
        <button
          type="button"
          onClick={onNewChat}
          title="New Chat"
          style={{
            ...sharedButtonStyle,
            padding: collapsed ? '10px' : '10px 12px',
            border: '1px solid var(--border)',
            background: 'white',
            color: 'var(--text-primary)',
            justifyContent: collapsed ? 'center' : 'flex-start',
          }}
        >
          <PlusSquareIcon />
          {!collapsed && <span style={{ fontWeight: 600 }}>New Chat</span>}
        </button>
      </div>

      <nav style={{ padding: '6px 10px', display: 'flex', flexDirection: 'column', gap: 6 }}>
        {NAV_ITEMS.map((item) => {
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onViewChange(item.id)}
              title={item.label}
              style={{
                ...sharedButtonStyle,
                padding: collapsed ? '10px' : '10px 12px',
                border: active ? '1px solid rgba(16, 163, 127, 0.18)' : '1px solid transparent',
                background: active ? '#e8f5f1' : 'transparent',
                color: active ? 'var(--accent)' : 'var(--text-muted)',
                fontWeight: active ? 600 : 500,
                justifyContent: collapsed ? 'center' : 'flex-start',
              }}
            >
              {item.icon}
              {!collapsed && <span>{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {!collapsed && activeView === 'chats' && (
        <div style={{ flex: 1, overflowY: 'auto', padding: '8px 10px 12px' }}>
          <div style={{ padding: '0 4px 8px' }}>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Recent chats
            </p>
          </div>

          {chats.length === 0 ? (
            <p
              style={{
                fontSize: 12,
                color: 'var(--text-muted)',
                padding: '10px 12px',
                lineHeight: 1.5,
              }}
            >
              No conversations yet.
            </p>
          ) : (
            chats.map((chat) => {
              const selected = chat.sessionId === currentSessionId;
              return (
                <button
                  key={chat.sessionId}
                  type="button"
                  onClick={() => onSelectChat(chat.sessionId)}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '10px 12px',
                    borderRadius: 10,
                    border: '1px solid transparent',
                    cursor: 'pointer',
                    fontSize: 12,
                    background: selected ? '#e8f5f1' : 'transparent',
                    color: selected ? 'var(--accent)' : 'var(--text-primary)',
                    marginBottom: 4,
                    display: 'block',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {chat.preview || `Session ${chat.sessionId.slice(0, 8)}...`}
                </button>
              );
            })
          )}
        </div>
      )}

      {!collapsed && (
        <div style={{ padding: '12px 14px', borderTop: '1px solid var(--border)' }}>
          <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>WhatsApp Chatbot</p>
        </div>
      )}
    </aside>
  );
}
