import { Component, type ReactNode } from 'react';
import { AlertOctagon } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: unknown): State {
    return { hasError: true, message: error instanceof Error ? error.message : 'Unknown error' };
  }

  componentDidCatch(error: unknown) {
    // eslint-disable-next-line no-console
    console.error('StreamPulse caught an error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="glass rounded-2xl p-8 max-w-md text-center flex flex-col items-center gap-3">
            <AlertOctagon size={32} className="text-red-400" />
            <h2 className="font-bold text-lg">Something went wrong</h2>
            <p className="text-white/50 text-sm">
              StreamPulse hit an unexpected error, but your session data is safe. Try reloading the page.
            </p>
            <p className="text-white/30 text-xs font-mono">{this.state.message}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-2 px-4 py-2 rounded-xl bg-white text-black text-sm font-bold"
            >
              Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
