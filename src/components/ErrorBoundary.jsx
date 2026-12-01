import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('Myark ErrorBoundary caught an error:', error, info);
  }

  handleReload = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-lg max-w-md w-full p-6 sm:p-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h1 className="text-lg font-black text-slate-900">
              Something went wrong
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              We hit an unexpected rendering issue. Your saved bookmarks are safe in your browser.
            </p>
            <button
              onClick={this.handleReload}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-myark hover:bg-myark-dark text-white text-xs font-bold shadow-sm cursor-pointer transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Return to Myark Home
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
