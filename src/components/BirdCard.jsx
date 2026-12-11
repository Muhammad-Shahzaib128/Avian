import { useRef } from 'react';
import gsap from 'gsap';
import BirdImage from './BirdImage.jsx';
import { STATUS, catLabel, soundFor } from '../data/birds.js';
import { chirp } from '../lib/sound.js';

export default function BirdCard({ bird, index, onOpen }) {
  const ref = useRef(null);
  const tall = index % 7 === 0 || index % 7 === 4;
  const status = STATUS[bird.status];

  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    gsap.to(ref.current, { rotateY: px * 9, rotateX: -py * 9, duration: 0.5, ease: 'power3.out', transformPerspective: 900 });
    gsap.to(ref.current.querySelector('.bimg'), { x: -px * 14, y: -py * 14, duration: 0.6, ease: 'power3.out' });
  };
  const onLeave = () => {
    gsap.to(ref.current, { rotateY: 0, rotateX: 0, duration: 0.8, ease: 'elastic.out(1, 0.6)' });
    gsap.to(ref.current.querySelector('.bimg'), { x: 0, y: 0, duration: 0.8, ease: 'power3.out' });
  };

  return (
    <article
      ref={ref}
      className={`card ${tall ? 'card--tall' : ''}`}
      style={{ '--accent': bird.accent }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      onPointerEnter={() => chirp(soundFor(bird))}
    >
      <BirdImage bird={bird} className="card__img" />
      <div className="card__shade" />
      <div className="card__body">
        <span className="card__cat">{catLabel(bird.cat)}</span>
        <h3 className="card__name">
          <button onClick={() => onOpen(bird.id)} data-cursor>
            {bird.name}
          </button>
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
