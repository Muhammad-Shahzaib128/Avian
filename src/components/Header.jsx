import { useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FeatherMark } from './BirdImage.jsx';
import { isMuted, setMuted, chirp } from '../lib/sound.js';

const LINKS = [
  { href: '#explore', label: 'Explore' },
  { href: '#anatomy', label: 'Meet in 3D' },
  { href: '#habitats', label: 'Habitats' },
  { href: '#journey', label: 'Migration' },
  { href: '#quiz', label: 'Quiz' },
  { href: '#protect', label: 'Protect' },
];

export default function Header() {
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [muted, setMute] = useState(isMuted());
  const bar = useRef(null);
  const lastY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(y > 120 && y > lastY.current + 4 && !open);
      if (y < lastY.current - 4) setHidden(false);
      lastY.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => bar.current && (bar.current.style.transform = `scaleX(${self.progress})`),
    });
    return () => {
      window.removeEventListener('scroll', onScroll);
      st.kill();
    };
  }, [open]);

  const go = (e, href) => {
    e.preventDefault();
    setOpen(false);
    const el = document.querySelector(href);
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: y, behavior: 'smooth' });
  };

  return (
    <header className={`site-header ${hidden ? 'is-hidden' : ''} ${open ? 'is-open' : ''}`}>
      <div className="progress" ref={bar} aria-hidden="true" />
      <a className="brand" href="#top" onClick={(e) => go(e, '#top')} aria-label="Avian, back to top">
        <FeatherMark />
        <span>Avian</span>
      </a>
      <nav className="nav" aria-label="Main">
        {LINKS.map((l) => (
          <a key={l.href} href={l.href} onClick={(e) => go(e, l.href)}>
            {l.label}
          </a>
        ))}
      </nav>
      <div className="header-tools">
        <button
          className="icon-btn"
          aria-pressed={!muted}
          aria-label={muted ? 'Turn bird sounds on' : 'Turn bird sounds off'}
          title={muted ? 'Sounds are off' : 'Sounds are on'}
          onClick={() => {
            const next = !muted;
            setMute(next);
            setMuted(next);
            if (!next) chirp('trill', true);
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />
            {muted ? (
              <path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            ) : (
              <path d="M16 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
            )}
          </svg>
        </button>
        <button className="icon-btn burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <span /><span />
        </button>
      </div>
    </header>
  );
}
