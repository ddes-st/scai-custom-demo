"use client";
import React from "react";

/**
 * Keeps an error inside one Marketplace app frame: the app shows what went wrong with "Try again"
 * (renders it anew) and "Reload", instead of Next's global error page taking the whole frame.
 */
export class AppErrorBoundary extends React.Component<{ name: string; children: React.ReactNode }, { error: Error | null }> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error(`[${this.props.name}]`, error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="app-error" role="alert">
        <p className="title">{this.props.name} ran into a problem.</p>
        <p className="detail">{this.state.error.message || String(this.state.error)}</p>
        <button type="button" className="primary" onClick={() => this.setState({ error: null })}>Try again</button>
        <button type="button" className="secondary" onClick={() => window.location.reload()}>Reload</button>
      </div>
    );
  }
}
