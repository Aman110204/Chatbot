export default function ServerErrorPage() {
  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        padding: 24,
        background: 'var(--bg)',
        color: 'var(--text-primary)',
      }}
    >
      <div style={{ maxWidth: 520, textAlign: 'center' }}>
        <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.08em', color: 'var(--text-muted)', marginBottom: 12 }}>
          500 ERROR
        </p>
        <h1 style={{ fontSize: 32, fontWeight: 700, marginBottom: 12 }}>Something went wrong</h1>
        <p style={{ fontSize: 15, lineHeight: 1.6, color: 'var(--text-muted)' }}>
          The application hit an unexpected error while rendering this page.
        </p>
      </div>
    </main>
  );
}
