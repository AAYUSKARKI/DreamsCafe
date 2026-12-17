import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import { Link } from 'react-router-dom';

// Button styles
const buttonBaseClass = "inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors duration-200 cursor-pointer";
const primaryButtonClass = "bg-emerald-600 text-white hover:bg-emerald-700";
const secondaryButtonClass = "bg-gray-200 text-gray-800 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-100 dark:hover:bg-gray-600";

/**
 * Props for ErrorBoundary component
 */
interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  resetKeys?: unknown[];
  showResetButton?: boolean;
  title?: string;
}

/**
 * State for ErrorBoundary component
 */
interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

/**
 * Error Boundary component to catch React component errors
 * Provides graceful error handling with user-friendly UI
 */
class QueryErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  /**
   * Update state when an error is caught
   */
  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      error,
    };
  }

  /**
   * Catch and log errors
   */
  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    this.setState({
      errorInfo,
    });

    // Call onError callback if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }

    // Log error to console in development
    if (import.meta.env.DEV) {
      console.error('ErrorBoundary caught an error:', error, errorInfo);
    }
  }

  /**
   * Reset error state when resetKeys change
   */
  componentDidUpdate(prevProps: ErrorBoundaryProps): void {
    if (this.state.hasError && this.props.resetKeys) {
      const hasResetKeyChanged = this.props.resetKeys.some(
        (key, index) => key !== prevProps.resetKeys?.[index]
      );

      if (hasResetKeyChanged) {
        this.reset();
      }
    }
  }

  /**
   * Reset the error state
   */
  reset = (): void => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  /**
   * Render fallback UI
   */
  render(): ReactNode {
    if (this.state.hasError) {
      // Use custom fallback if provided
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default error UI
      return (
        <DefaultErrorFallback
          error={this.state.error}
          errorInfo={this.state.errorInfo}
          onReset={this.reset}
          showResetButton={this.props.showResetButton}
          title={this.props.title}
        />
      );
    }

    return this.props.children;
  }
}

/**
 * Default error fallback component
 */
interface DefaultErrorFallbackProps {
  error: Error | null;
  errorInfo: ErrorInfo | null;
  onReset: () => void;
  showResetButton?: boolean;
  title?: string;
}

function DefaultErrorFallback({
  error,
  onReset,
  showResetButton = true,
  title = 'Something went wrong',
}: DefaultErrorFallbackProps): ReactNode {
  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center p-6 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/20">
        <AlertTriangle className="h-8 w-8 text-red-600 dark:text-red-400" />
      </div>
      
      <h2 className="mb-2 text-xl font-semibold text-gray-900 dark:text-gray-100">
        {title}
      </h2>
      
      <p className="mb-6 max-w-md text-gray-600 dark:text-gray-400">
        {import.meta.env.DEV
          ? error?.message || 'An unexpected error occurred'
          : 'We encountered an unexpected error. Please try again.'}
      </p>

      <div className="flex flex-col gap-3 sm:flex-row">
        {showResetButton && (
          <button
            onClick={onReset}
            className={`${buttonBaseClass} ${primaryButtonClass}`}
          >
            <RefreshCw className="h-4 w-4" />
            Try Again
          </button>
        )}
        
        <Link to="/">
          <button
            className={`${buttonBaseClass} ${secondaryButtonClass}`}
          >
            <Home className="h-4 w-4" />
            Go to Home
          </button>
        </Link>
      </div>

      {import.meta.env.DEV && error?.stack && (
        <details className="mt-6 w-full max-w-2xl text-left">
          <summary className="mb-2 cursor-pointer text-sm font-medium text-gray-500 hover:text-gray-600">
            Error Stack Trace
          </summary>
          <pre className="overflow-x-auto rounded-lg bg-gray-100 p-4 text-xs dark:bg-gray-800">
            {error.stack}
          </pre>
        </details>
      )}
    </div>
  );
}

export default QueryErrorBoundary;
