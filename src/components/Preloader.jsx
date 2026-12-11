import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { BIRDS } from '../data/birds.js';
import { loadBirdImage } from '../lib/wiki.js';
import { FeatherMark } from './BirdImage.jsx';

export default function Preloader({ onDone }) {
  const root = useRef(null);
  const bar = useRef(null);
  const [count, setCount] = useState(0);

  useEffect(() => {
    let done = 0;
    let finished = false;
    const total = BIRDS.length;
    const progress = { v: 0 };
    const tick = () => {
      gsap.to(progress, {
        v: done / total,
        duration: 0.5,
        ease: 'power2.out',
        onUpdate: () => {
          if (bar.current) bar.current.style.transform = `scaleX(${progress.v})`;
          setCount(Math.round(progress.v * 100));
        },
      });
    };
    const finish = () => {
      if (finished) return;
      finished = true;
      gsap.to(progress, { v: 1, duration: 0.3, onUpdate: () => bar.current && (bar.current.style.transform = `scaleX(${progress.v})`) });
      setCount(100);
      gsap
        .timeline({ delay: 0.35, onComplete: () => onDone() })
        .to('.preloader__mark', { y: -40, opacity: 0, duration: 0.5, ease: 'power2.in' })
        .to(root.current, { yPercent: -100, duration: 0.9, ease: 'power4.inOut' }, '-=0.2');
    };
    const min = new Promise((r) => setTimeout(r, 1400));
    const all = Promise.allSettled(
      BIRDS.map((b) =>
        loadBirdImage(b.wiki).then(() => {
          done += 1;
          tick();
        })
      )
    );
    const timeout = new Promise((r) => setTimeout(r, 4500));
    Promise.all([min, Promise.race([all, timeout])]).then(finish);
    return () => {
      finished = true;
    };
  }, [onDone]);

  return (
    <div className="preloader" ref={root} role="status" aria-live="polite">
      <div className="preloader__mark">
        <FeatherMark />
        <p>Gathering the flock</p>
        <div className="preloader__track">
          <div className="preloader__bar" ref={bar} />
        </div>
        <span>{count}%</span>
      </div>
    </div>
  );
}
