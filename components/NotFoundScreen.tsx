import Link from 'next/link';

export default function NotFoundScreen() {
  return (
    <main id="main-content" className="not-found-page">
      <section className="not-found-shell" aria-labelledby="not-found-title">
        <p className="not-found-code" aria-hidden="true">404</p>
        <span className="not-found-rule" aria-hidden="true" />
        <h1 id="not-found-title">Page not found</h1>
        <p className="not-found-description">
          The page you&apos;re looking for doesn&apos;t exist or may have moved.
        </p>
        <Link className="not-found-button" href="/">Back to home</Link>
      </section>
    </main>
  );
}
