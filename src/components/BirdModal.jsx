import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import BirdImage from './BirdImage.jsx';
import { useBirdImage } from '../lib/wiki.js';
import { BIRDS, STATUS, catLabel, soundFor } from '../data/birds.js';
import { chirp } from '../lib/sound.js';

export default function BirdModal({ id, onClose, onNav }) {
  const root = useRef(null);
  const idx = BIRDS.findIndex((b) => b.id === id);
  const bird = BIRDS[idx];
  const img = useBirdImage(bird.wiki);
  const st = STATUS[bird.status];

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNav(1);
      if (e.key === 'ArrowLeft') onNav(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose, onNav]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo('.modal__panel', { opacity: 0, y: 40, scale: 0.97 }, { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: 'power3.out' });
    }, root);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    gsap.fromTo('.modal__swap', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.05, ease: 'power2.out' });
  }, [id]);

  useEffect(() => {
    root.current?.querySelector('.modal__close')?.focus();
  }, []);

  return (
    <div className="modal" ref={root} role="dialog" aria-modal="true" aria-label={bird.name} style={{ '--accent': bird.accent }}>
      <div className="modal__backdrop" onClick={onClose} />
      <div className="modal__panel">
        <button className="modal__close icon-btn" onClick={onClose} aria-label="Close">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        </button>
        <div className="modal__media">
          <BirdImage bird={bird} className="modal__img" eager />
          <p className="modal__credit">
            Photo via{' '}
            <a href={img?.page || `https://en.wikipedia.org/wiki/${encodeURIComponent(bird.wiki.replace(/ /g, '_'))}`} target="_blank" rel="noreferrer">
              Wikipedia
            </a>{' '}
            (open licence, see page for author)
          </p>
        </div>
        <div className="modal__info">
          <div className="modal__eyebrow modal__swap">
            <span className="modal__tag">{catLabel(bird.cat)}</span>
            <span className="modal__region">{bird.region}</span>
          </div>
          <div className="modal__title modal__swap">
            <h2 className="modal__name">{bird.name}</h2>
            <p className="modal__sci">{bird.sci}</p>
          </div>
          <div className="modal__fact modal__swap">
            <span className="modal__label">Field note</span>
            <p>{bird.fact}</p>
          </div>
          <dl className="stats modal__swap">
            <div><dt>{bird.spanLabel}</dt><dd>{bird.span}</dd></div>
            <div><dt>Weight</dt><dd>{bird.weight}</dd></div>
            <div><dt>Lifespan</dt><dd>{bird.lifespan}</dd></div>
          </dl>
          <div className="status modal__swap">
            <div className="status__heading">
              <span className="modal__label">Conservation status</span>
              <strong style={{ '--status-color': st.color }}>{st.label}</strong>
            </div>
            <div className="status__scale" aria-hidden="true">
              {Object.entries(STATUS).map(([k, s]) => (
                <span key={k} className={k === bird.status ? 'on' : ''} style={{ '--c': s.color }}>{k}</span>
              ))}
            </div>
          </div>
          <div className="modal__actions modal__swap">
            <button className="btn btn--primary" onClick={() => chirp(soundFor(bird), true)}>Hear a call</button>
            <button className="btn btn--ghost modal__nav" onClick={() => onNav(-1)} aria-label="Previous bird">
              <span aria-hidden="true">←</span> Previous
            </button>
            <button className="btn btn--ghost modal__nav" onClick={() => onNav(1)} aria-label="Next bird">
              Next <span aria-hidden="true">→</span>
            </button>
          </div>
          <p className="modal__note modal__swap">Bird calls are synthesised in your browser, not recordings.</p>
        </div>
      </div>
    </div>
  );
}
