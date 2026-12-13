import { useState } from 'react';
import { Sparkles } from 'lucide-react';

export interface LazyImageProps {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  imgClassName?: string;
  eager?: boolean;
}

/**
 * Lazy-loaded 16:10 image with blur-up placeholder and broken-image fallback.
 */
export function LazyImage({
  src,
  alt,
  className = '',
  containerClassName = '',
  imgClassName = '',
  eager = false
}: LazyImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`relative overflow-hidden bg-[#171524] aspect-[16/10] ${containerClassName} ${className}`}
    >
      {/* Blur-up gradient placeholder */}
      {!loaded && !failed && (
        <div
          aria-hidden="true"
          className="absolute inset-0 skeleton-shimmer bg-gradient-to-br from-[#231f38] via-[#15141f] to-[#1a2216]"
        />
      )}

      {failed || !src ? (
        <div
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#231f38] via-[#14131c] to-[#192313]"
        >
          <Sparkles className="w-7 h-7 text-[#c8f560]/60" />
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`w-full h-full object-cover transition-[opacity,filter,transform] duration-500 ${
            loaded ? 'opacity-100 blur-0' : 'opacity-0 blur-sm'
          } ${imgClassName}`}
        />
      )}
    </div>
  );
}
