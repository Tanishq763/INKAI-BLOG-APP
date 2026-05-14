import { Component } from 'react';
import { Link } from 'react-router-dom';

// Catches any render crash and shows a friendly message
// instead of a blank white screen
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    // Log to console so devs can still see it
    console.error('ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center px-4 pt-20">
          <div className="max-w-md w-full text-center">
            <div className="text-6xl mb-6">😕</div>
            <h2 className="font-display text-2xl font-bold text-ink-900 dark:text-ink-50 mb-3">
              Something went wrong
            </h2>
            <p className="font-body text-ink-600 dark:text-ink-400 mb-6 leading-relaxed">
              This page ran into an error. This is usually a temporary issue.
            </p>

            {/* Show error detail in dev */}
            {import.meta.env.DEV && this.state.error && (
              <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-left">
                <p className="font-mono text-xs text-red-700 dark:text-red-400 break-all">
                  {this.state.error.message}
                </p>
              </div>
            )}

            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => {
                  this.setState({ hasError: false, error: null });
                  window.location.reload();
                }}
                className="px-5 py-2.5 bg-saffron-500 hover:bg-saffron-600 text-white font-sans font-medium rounded-xl transition-colors"
              >
                Reload page
              </button>
              <Link
                to="/"
                onClick={() => this.setState({ hasError: false, error: null })}
                className="px-5 py-2.5 border border-ink-200 dark:border-ink-700 text-ink-700 dark:text-ink-300 font-sans font-medium rounded-xl hover:bg-ink-50 dark:hover:bg-ink-800 transition-colors"
              >
                Go home
              </Link>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
