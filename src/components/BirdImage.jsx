import { useEffect, useState } from 'react';
import { loadBirdImageFallback, useBirdImage } from '../lib/wiki.js';

export function FeatherMark() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <path d="M8 36c10-2 16-8 24-20 8 12 14 18 24 20-10 2-16 6-24 14C24 42 18 38 8 36z" fill="currentColor" />
    </svg>
  );
}

// Shows a real photograph (loaded from Wikipedia) with a graceful fallback.
export default function BirdImage({ bird, className = '', eager = false }) {
  const data = useBirdImage(bird.wiki);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [backup, setBackup] = useState(null);
  const [retried, setRetried] = useState(false);
  const [sourceIndex, setSourceIndex] = useState(0);
  const [imageRatio, setImageRatio] = useState(null);
  const sources = [...new Set([data?.src, data?.backupSrc, backup?.src, backup?.backupSrc].filter(Boolean))];
  const src = sources[sourceIndex] && !failed ? sources[sourceIndex] : null;
  const isGalleryCard = className.split(/\s+/).includes('card__img');

  useEffect(() => {
    setFailed(false);
    setLoaded(false);
    setBackup(null);
    setRetried(false);
    setSourceIndex(0);
    setImageRatio(null);
  }, [bird.wiki]);

  const tryNextSource = () => {
    if (sourceIndex + 1 < sources.length) {
      setSourceIndex((index) => index + 1);
      return;
    }
    if (!retried) {
      setRetried(true);
      loadBirdImageFallback(bird.wiki).then((result) => {
        const fresh = [result.src, result.backupSrc].find((candidate) => candidate && !sources.includes(candidate));
        if (fresh) {
          setBackup({ src: fresh, backupSrc: null });
          setSourceIndex(sources.length);
        } else {
          setFailed(true);
        }
      });
      return;
    }
    setFailed(true);
  };
  return (
    <div
      className={`bimg ${loaded ? 'is-loaded' : ''} ${className}`}
      style={{ '--accent': bird.accent, ...(isGalleryCard && (data?.aspectRatio || imageRatio) ? { '--photo-ratio': data?.aspectRatio || imageRatio } : {}) }}
    >
      <div className="bimg__fallback" aria-hidden="true">
        <FeatherMark />
      </div>
      {src && (
        <img
          src={src}
          alt={`${bird.name} (${bird.sci})`}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={(event) => {
            setLoaded(true);
            setImageRatio(event.currentTarget.naturalWidth / event.currentTarget.naturalHeight);
          }}
          onError={tryNextSource}
        />
      )}
    </div>
  );
}
