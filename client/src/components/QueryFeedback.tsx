import { Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import { getErrorMessage } from '../lib/errorHandler';

/**
 * Props for QueryLoader component
 */
interface QueryLoaderProps {
  isLoading?: boolean;
  loadingText?: string;
  children?: React.ReactNode;
  fullPage?: boolean;
}

/**
 * Loading state component with optional full-page overlay
 */
export function QueryLoader({
  isLoading,
  loadingText = 'Loading...',
  children,
  fullPage = false,
}: QueryLoaderProps) {
  const content = (
    <div className="flex flex-col items-center justify-center gap-3 p-4">
      <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      <p className="text-sm text-gray-600 dark:text-gray-400">{loadingText}</p>
    </div>
  );

  if (!isLoading) {
    return <>{children}</>;
  }

  if (fullPage) {
    return (
      <div className="flex min-h-[400px] w-full items-center justify-center">
        {content}
      </div>
    );
  }

  return content;
}

/**
 * Props for QueryError component
 */
interface QueryErrorProps {
  error: unknown;
  onRetry?: () => void;
  title?: string;
  showRetry?: boolean;
  fullPage?: boolean;
}

/**
 * Error state component with retry functionality
 */
export function QueryError({
  error,
  onRetry,
  title = 'Error',
  showRetry = true,
  fullPage = false,
}: QueryErrorProps) {
  const message = getErrorMessage(error);

  return (
    <div
      className={`flex flex-col items-center justify-center gap-4 p-4 ${
        fullPage ? 'min-h-[400px]' : ''
      }`}
    >
      <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
        <AlertCircle className="h-5 w-5" />
        <p className="font-medium">{title}</p>
      </div>
      <p className="text-center text-sm text-gray-600 dark:text-gray-400">
        {message}
      </p>
      {showRetry && onRetry && (
        <button
          onClick={onRetry}
          className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
        >
          <RefreshCw className="h-4 w-4" />
          Try Again
        </button>
      )}
    </div>
  );
}

/**
 * Props for QueryEmpty component
 */
interface QueryEmptyProps {
  title?: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  fullPage?: boolean;
}

/**
 * Empty state component for when data doesn't exist
 */
export function QueryEmpty({
  title = 'No data found',
  description,
  action,
  fullPage = false,
}: QueryEmptyProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 p-6 text-center ${
        fullPage ? 'min-h-[400px]' : ''
      }`}
    >
      <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
        {title}
      </h3>
      {description && (
        <p className="text-sm text-gray-500 dark:text-gray-400">{description}</p>
      )}
      {action && (
        <button
          onClick={action.onClick}
          className="mt-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}

/**
 * Props for QueryBoundary component
 */
interface QueryBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  fullPage?: boolean;
}

/**
 * Component to wrap queries with error boundary
 */
export function QueryBoundary({
  children,
  fallback,
  fullPage = false,
}: QueryBoundaryProps) {
  return (
    <ErrorBoundary fullPage={fullPage}>
      {children}
      {fallback}
    </ErrorBoundary>
  );
}

// Internal simple error boundary for queries
import { Component, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: React.ReactNode;
  fullPage?: boolean;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        this.props.fallback || (
          <QueryError
            error={this.state.error}
            fullPage={this.props.fullPage}
          />
        )
      );
    }
    return this.props.children;
  }
}
