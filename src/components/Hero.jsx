import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createFlock } from '../three/flock.js';
import { chirp } from '../lib/sound.js';

export default function Hero({ ready }) {
  const root = useRef(null);
  const canvas = useRef(null);

  useEffect(() => {
    const flock = createFlock(canvas.current, root.current);
    const st = ScrollTrigger.create({
      trigger: root.current,
      start: 'top top',
      end: 'bottom top',
      scrub: true,
      onUpdate: (self) => flock.setScroll(self.progress),
    });
    const onDown = (e) => {
      if (e.target.closest('a, button')) return;
      flock.scatter();
      chirp('trill');
    };
    const el = root.current;
    el.addEventListener('pointerdown', onDown);
    return () => {
      el.removeEventListener('pointerdown', onDown);
      st.kill();
      flock.dispose();
    };
  }, []);

  useEffect(() => {
    if (!ready) return undefined;
    const ctx = gsap.context(() => {
      gsap
        .timeline({ defaults: { ease: 'power4.out' } })
        .to('.hero__line > span', { y: 0, duration: 1.3, stagger: 0.14 })
        .to('.hero__sub, .hero__actions', { opacity: 1, y: 0, duration: 0.9, stagger: 0.12 }, '-=0.8')
        .to('.hero__hint', { opacity: 1, duration: 1 }, '-=0.4');
    }, root);
    return () => ctx.revert();
  }, [ready]);

  const jump = (e, id) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, behavior: 'smooth' });
  };

  return (
    <section className="hero" id="top" ref={root} aria-label="Introduction">
      <canvas ref={canvas} className="hero__canvas" aria-hidden="true" />
      <div className="hero__sun" aria-hidden="true" />
      <div className="hero__content">
        <h1 className="hero__title">
          <span className="hero__line"><span>Every bird</span></span>
          <span className="hero__line"><span>has a sky</span></span>
          <span className="hero__line"><span>of its own.</span></span>
        </h1>
        <p className="hero__sub">
          Meet 17 remarkable species through real photographs, a 3D bird you can turn in your hands, the habitats they call
          home and the longest journey any animal makes.
        </p>
        <div className="hero__actions">
          <a className="btn btn--primary" href="#explore" onClick={(e) => jump(e, 'explore')}>Explore the birds</a>
          <a className="btn btn--ghost" href="#anatomy" onClick={(e) => jump(e, 'anatomy')}>Meet a bird in 3D</a>
        </div>
      </div>
      <p className="hero__hint" data-cursor>
        Move your cursor and the flock follows. Click anywhere to scatter it.
      </p>
    </section>
  );
}
