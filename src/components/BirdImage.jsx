import { useEffect, useRef, useState } from 'react';
import { useBirdImage } from '../lib/wiki.js';

export function FeatherMark() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <path d="M8 36c10-2 16-8 24-20 8 12 14 18 24 20-10 2-16 6-24 14C24 42 18 38 8 36z" fill="currentColor" />
    </svg>
  );
}

// Photo with a graceful placeholder. Loads eagerly and also checks img.complete,
// so cached images never stay hidden waiting for an onLoad that already fired.
export default function BirdImage({ bird, className = '' }) {
  const data = useBirdImage(bird.wiki);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const ref = useRef(null);
  const src = data?.src && !failed ? data.src : null;

  useEffect(() => {
    setLoaded(false);
    const el = ref.current;
    if (el && el.complete && el.naturalWidth > 0) setLoaded(true);
  }, [src]);

  return (
    <div className={`bimg ${loaded ? 'is-loaded' : ''} ${className}`} style={{ '--accent': bird.accent }}>
      <div className="bimg__fallback" aria-hidden="true">
        <FeatherMark />
      </div>
      {src && (
        <img
          ref={ref}
          src={src}
          alt={`${bird.name} (${bird.sci})`}
          loading="eager"
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}
