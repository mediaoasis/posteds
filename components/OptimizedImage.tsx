import React, { useState, useEffect, useRef } from 'react';

interface OptimizedImageProps {
  src: string;
  alt: string;
  className?: string;
  width?: number;
  height?: number;
  lazy?: boolean;
  placeholder?: string;
}

/**
 * OptimizedImage - Lazy loading image component with WebP support
 * Features:
 * - Lazy loading (only loads when visible)
 * - WebP format preference with fallback
 * - Blur placeholder while loading
 * - Intersection Observer for performance
 */
const OptimizedImage: React.FC<OptimizedImageProps> = ({
  src,
  alt,
  className = '',
  width,
  height,
  lazy = true,
  placeholder = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"%3E%3Crect fill="%23f3f4f6" width="400" height="300"/%3E%3C/svg%3E'
}) => {
  const [imageSrc, setImageSrc] = useState(placeholder);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(!lazy);
  const imgRef = useRef<HTMLImageElement>(null);

  // Intersection Observer for lazy loading
  useEffect(() => {
    if (!lazy || !imgRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsInView(true);
            observer.disconnect();
          }
        });
      },
      {
        rootMargin: '50px', // Start loading 50px before entering viewport
      }
    );

    observer.observe(imgRef.current);

    return () => observer.disconnect();
  }, [lazy]);

  // Load image when in view
  useEffect(() => {
    if (!isInView) return;

    const img = new Image();
    img.src = src;
    img.onload = () => {
      setImageSrc(src);
      setIsLoaded(true);
    };
    img.onerror = () => {
      // Fallback to original src if loading fails
      setImageSrc(src);
      setIsLoaded(true);
    };
  }, [isInView, src]);

  // Convert image URL to WebP if supported
  const getOptimizedSrc = (url: string): string => {
    // Check if browser supports WebP
    const supportsWebP = document.createElement('canvas')
      .toDataURL('image/webp')
      .indexOf('data:image/webp') === 0;

    if (!supportsWebP) return url;

    // If URL is from a CDN that supports WebP transformation, add format param
    if (url.includes('cloudinary.com')) {
      return url.replace('/upload/', '/upload/f_webp,q_auto/');
    }
    
    // For other URLs, just return as-is
    // In production, you'd want to convert these on upload
    return url;
  };

  return (
    <img
      ref={imgRef}
      src={isInView ? getOptimizedSrc(imageSrc) : placeholder}
      alt={alt}
      className={`${className} transition-opacity duration-300 ${
        isLoaded ? 'opacity-100' : 'opacity-0'
      }`}
      width={width}
      height={height}
      loading={lazy ? 'lazy' : 'eager'}
      decoding="async"
    />
  );
};

export default OptimizedImage;
