import { useRef } from 'react';
import gsap from 'gsap';
import BirdImage from './BirdImage.jsx';
import { STATUS, catLabel, soundFor } from '../data/birds.js';
import { chirp } from '../lib/sound.js';

export default function BirdCard({ bird, onOpen }) {
  const ref = useRef(null);
  const status = STATUS[bird.status];

  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    gsap.to(ref.current, { rotateY: px * 9, rotateX: -py * 9, duration: 0.5, ease: 'power3.out', transformPerspective: 900 });
  };
  const onLeave = () => {
    gsap.to(ref.current, { rotateY: 0, rotateX: 0, duration: 0.8, ease: 'elastic.out(1, 0.6)' });
  };

  const open = () => onOpen(bird.id);
  const onCardKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      open();
    }
  };

  return (
    <article
      ref={ref}
      className="card"
      role="button"
      tabIndex={0}
      aria-label={`View ${bird.name} details`}
      style={{ '--accent': bird.accent }}
      onClick={open}
      onKeyDown={onCardKeyDown}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      onPointerEnter={() => chirp(soundFor(bird))}
    >
      <BirdImage bird={bird} className="card__img" eager />
      <div className="card__shade" />
      <div className="card__body">
        <span className="card__cat">{catLabel(bird.cat)}</span>
        <h3 className="card__name">
          {bird.name}
        </h3>
        <p className="card__sci">{bird.sci}</p>
        <p className="card__trait">{bird.trait}</p>
      </div>
      <span className="card__status" style={{ '--c': status.color }} title={status.label}>
        {bird.status}
      </span>
    </article>
  );
}
