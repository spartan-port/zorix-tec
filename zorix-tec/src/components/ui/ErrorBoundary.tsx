import { Component, type ReactNode } from 'react';

export class ErrorBoundary extends Component<{ children: ReactNode; onExit: () => void }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-ink p-8 text-center">
        <p className="font-display text-3xl">The 3D view could not start</p>
        <p className="max-w-md text-sm text-stone">{this.state.error.message}</p>
        <div className="flex gap-3">
          <button className="btn btn-solid" onClick={() => location.reload()}>Reload</button>
          <button className="btn" onClick={this.props.onExit}>Back to floor plan</button>
        </div>
      </div>
    );
  }
}

export function webglAvailable() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

export function WebGLFallback({ onExit }: { onExit: () => void }) {
  return (
    <div className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-ink p-8 text-center">
      <p className="font-display text-3xl">WebGL is not available</p>
      <p className="max-w-md text-sm text-stone">This browser or device cannot run the real-time 3D walkthrough. Try a recent Chrome, Edge, Safari or Firefox with hardware acceleration enabled. The floor plans still work.</p>
      <button className="btn btn-solid" onClick={onExit}>Back to floor plan</button>
    </div>
  );
}
