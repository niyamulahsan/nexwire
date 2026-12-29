export default function NotFound() {
  return (
    <main className="container-fluid d-flex justify-content-center align-items-center vh-100">
      <div className="text-center">
        <h1 className="display-6 mb-2">404</h1>
        <p className="text-muted mb-3">Page not found.</p>
        <a href="/" className="btn btn-primary">
          Go Home
        </a>
      </div>
    </main>
  );
}
