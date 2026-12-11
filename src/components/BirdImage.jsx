import { useState } from 'react';
import { useBirdImage } from '../lib/wiki.js';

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
  const src = data?.src && !failed ? data.src : null;
  return (
    <div className={`bimg ${loaded ? 'is-loaded' : ''} ${className}`} style={{ '--accent': bird.accent }}>
      <div className="bimg__fallback" aria-hidden="true">
        <FeatherMark />
      </div>
      {src && (
        <img
          src={src}
          alt={`${bird.name} (${bird.sci})`}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}
