
export interface Progress {
  done: number;
  total: number;
  label: string;
}

interface LoadingScreenProps {
  progress?: Progress;
  error?: string | null;
  warnings?: string[];
  onReload?: () => void;
}

export function LoadingScreen({
  progress = { done: 0, total: 1, label: 'Starting' },
  error = null,
  warnings = [],
  onReload,
}: LoadingScreenProps) {
  const percent = progress.total > 0 ? Math.min(100, Math.round((progress.done / progress.total) * 100)) : 0;

  return (
    <div className="loading-screen">
      <div className="loading-card">
        <span className="loading-logo" aria-hidden="true">☕</span>
        <h1>AFTERHOURS</h1>
        <p className="loading-sub">Old Town — a small-town life and business sim</p>

        {error ? (
          <div className="loading-error" role="alert">
            <strong>Could not start the game</strong>
            <p>{error}</p>
            {onReload ? (
              <button type="button" className="primary-button" onClick={onReload}>
                Try again
              </button>
            ) : null}
          </div>
        ) : (
          <>
            <div
              className="loading-track"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percent}
            >
              <div className="loading-fill" style={{ width: `${percent}%` }} />
            </div>
            <p className="loading-label">
              {progress.label} · {progress.done}/{progress.total}
            </p>
            {warnings.length > 0 ? (
              <ul className="loading-warnings">
                {warnings.map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            ) : null}
            <p className="loading-hint">If this stalls, check the console and that the dev server is running.</p>
          </>
        )}
      </div>
    </div>
  );
}