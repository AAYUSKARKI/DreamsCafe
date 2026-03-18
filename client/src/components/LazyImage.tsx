import { useState, useEffect, useRef } from 'react';
import type { ImgHTMLAttributes } from 'react';

interface LazyImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'onLoad'> {
  /** The image URL to load */
  src: string;
  /** Placeholder to show while loading (default: blurred gradient) */
  placeholder?: React.ReactNode;
  /** Callback when image successfully loads */
  onLoad?: (image: HTMLImageElement) => void;
  /** Image loads immediately when in viewport (default: true) */
  eager?: boolean;
  /** Root margin for intersection observer (default: '100px') */
  rootMargin?: string;
  /** Threshold for intersection observer (default: 0.1) */
  threshold?: number;
}

/**
 * LazyImage - Performance-optimized image component
 * 
 * Features:
 * - Lazy loads images only when they enter the viewport
 * - Shows placeholder while loading
 * - Smooth fade-in transition when loaded
 * - Handles loading errors gracefully
 * 
 * @example
 * <LazyImage 
 *   src="/product-image.jpg" 
 *   alt="Product"
 *   className="w-full h-64 object-cover"
 * />
 */
export default function LazyImage({
  src,
  alt = '',
  placeholder,
  onLoad,
  eager = false,
  rootMargin = '100px',
  threshold = 0.1,
  className = '',
  ...props
}: LazyImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(eager);
  const [hasError, setHasError] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Set up intersection observer
  useEffect(() => {
    if (eager) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { rootMargin, threshold }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, [eager, rootMargin, threshold]);

  // Handle image load
  const handleLoad = () => {
    setIsLoaded(true);
    if (imgRef.current && onLoad) {
      onLoad(imgRef.current);
    }
  };

  // Handle image error
  const handleError = () => {
    setHasError(true);
  };

  return (
    <div
      ref={containerRef}
      className={`lazy-image-container ${className}`}
      style={{
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: isLoaded ? 'transparent' : '#f1f5f9',
      }}
    >
      {/* Show placeholder when not loaded or in error state */}
      {!isLoaded && !hasError && (
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {placeholder || <DefaultPlaceholder />}
        </div>
      )}

      {/* Show error placeholder */}
      {hasError && (
        <div
          className="absolute inset-0 flex items-center justify-center bg-slate-200 dark:bg-slate-700"
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <span className="text-slate-400 text-sm">Failed to load</span>
        </div>
      )}

      {/* Actual image - only render when in view */}
      {isInView && !hasError && (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          onLoad={handleLoad}
          onError={handleError}
          className={`transition-opacity duration-500 ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          } ${className}`}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          {...props}
        />
      )}
    </div>
  );
}

/**
 * Default placeholder with animated gradient
 */
function DefaultPlaceholder() {
  return (
    <div
      className="animate-pulse absolute inset-0"
      style={{
        background: 'linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%)',
        backgroundSize: '200% 100%',
        animation: 'shimmer 1.5s infinite',
      }}
    >
      <style>{`
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  );
}

/**
 * LazyBackgroundImage - For background images with lazy loading
 */
interface LazyBackgroundImageProps {
  src: string;
  alt?: string;
  className?: string;
  children?: React.ReactNode;
}

export function LazyBackgroundImage({
  src,
  alt = '',
  className = '',
  children,
}: LazyBackgroundImageProps) {
  const [isInView, setIsInView] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '100px', threshold: 0.1 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className={className}
      style={{
        backgroundImage: isInView ? `url("${src}")` : 'none',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        transition: 'background-image 0.3s ease-in-out',
      }}
      role={alt ? 'img' : undefined}
      aria-label={alt}
    >
      {children}
    </div>
  );
}
