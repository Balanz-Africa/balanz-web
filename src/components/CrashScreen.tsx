/** Shown instead of a blank page when part of the site crashes. */
export function CrashScreen() {
  return (
    <main className="crash" role="alert">
      <h1>Something went wrong</h1>
      <p>
        Sorry about that. Reload the page to carry on. If you were paying for
        something, check your history before trying again.
      </p>
      <button type="button" onClick={() => window.location.reload()}>
        Reload page
      </button>
    </main>
  );
}
