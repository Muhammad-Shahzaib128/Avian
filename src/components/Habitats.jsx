import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { HABITATS, byId } from '../data/birds.js';
import BirdImage from './BirdImage.jsx';

export default function Habitats() {
  const root = useRef(null);
  const track = useRef(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
      const distance = () => track.current.scrollWidth - window.innerWidth;
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root.current,
          pin: true,
          scrub: 0.8,
          start: 'top top',
          end: () => `+=${distance()}`,
          invalidateOnRefresh: true,
        },
      });
      tl.to(track.current, { x: () => -distance(), ease: 'none' }, 0);
      tl.to('.hab__float', { x: () => -distance() * 0.18, ease: 'none' }, 0);
      tl.to('.hab__meter-fill', { scaleX: 1, ease: 'none' }, 0);
    });
    return () => mm.revert();
  }, []);

  return (
    <section className="habitats" id="habitats" ref={root}>
      <div className="hab__track" ref={track}>
        <div className="hab__intro">
          <h2 className="h2">Five worlds, one sky</h2>
          <p className="lead">Where a bird lives decides almost everything about it. Keep scrolling and the page slides sideways through five habitats.</p>
        </div>
        {HABITATS.map((h) => (
          <article key={h.id} className="hab__panel" style={{ '--tone': h.tone, '--tone2': h.tone2 }}>
            <div className="hab__text">
              <h3>{h.name}</h3>
              <p>{h.text}</p>
              <ul className="hab__list">
                {h.species.map((id) => (
                  <li key={id}>{byId(id).name}</li>
                ))}
              </ul>
            </div>
            <div className="hab__photos">
              {h.species.map((id, k) => (
                <figure key={id} className={`hab__photo hab__photo--${k} hab__float`}>
                  <BirdImage bird={byId(id)} />
                  <figcaption>{byId(id).name}</figcaption>
                </figure>
              ))}
            </div>
          </article>
        ))}
      </div>
      <div className="hab__meter" aria-hidden="true"><div className="hab__meter-fill" /></div>
    </section>
  );
}
