import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Unexpected application error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F7F9F7] flex items-center justify-center p-6">
          <div className="bg-white rounded-3xl border border-[#E4EBE6] shadow-lg p-8 max-w-md w-full text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#DC2626] text-white flex items-center justify-center font-bold text-xl mx-auto">
              !
            </div>
            <h1 className="text-xl font-bold text-[#172B4D]">Something went wrong</h1>
            <p className="text-xs text-[#66756D]">{this.state.message}</p>
            <button
              onClick={() => window.location.assign('/')}
              className="px-5 py-2.5 rounded-xl bg-[#168A55] text-white text-xs font-semibold cursor-pointer"
            >
              Reload LocalMart
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
