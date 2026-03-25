import { Component, type ErrorInfo, type ReactNode } from "react";
import { appLogger } from "../../utils/logger";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    appLogger.error("UI crash", { error, info });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
          <div className="max-w-md text-center space-y-2">
            <h1 className="text-xl font-semibold text-slate-900">
              Something went wrong
            </h1>
            <p className="text-sm text-slate-500">
              Refresh the page. If the issue persists, contact support.
            </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
