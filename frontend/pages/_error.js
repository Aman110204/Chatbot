function ErrorPage({ statusCode }) {
  const title =
    statusCode === 404
      ? 'Page not found'
      : statusCode === 500
        ? 'Internal server error'
        : 'Unexpected application error';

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
          {statusCode || 500} ERROR
        </p>
        <h1 style={{ fontSize: 32, fontWeight: 700, marginBottom: 12 }}>{title}</h1>
        <p style={{ fontSize: 15, lineHeight: 1.6, color: 'var(--text-muted)' }}>
          Refresh the page or return to the main chat if the problem continues.
        </p>
      </div>
    </main>
  );
}

ErrorPage.getInitialProps = ({ res, err }) => {
  const statusCode = res?.statusCode || err?.statusCode || 500;
  return { statusCode };
};

export default ErrorPage;
