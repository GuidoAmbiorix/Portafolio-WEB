import { Component, type ReactNode } from "react";

/** Si una pieza opcional (la escena 3D) falla al cargar o al dibujarse, se
 * muestra `fallback` en su lugar en vez de tumbar toda la página. */
export class ErrorBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
