import { Component, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

/** Fatal render errors get a readable fallback instead of a blank screen. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  render(): ReactNode {
    if (this.state.error) {
      return (
        <div className="fatal">
          <h2>AFTERHOURS hit a snag</h2>
          <p>{this.state.error.message}</p>
          <details className="error-details">
            <summary>Technical details</summary>
            <pre>{this.state.error.stack ?? 'No stack available.'}</pre>
          </details>
          <button type="button" onClick={() => window.location.reload()}>
            Reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}