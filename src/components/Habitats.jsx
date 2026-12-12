import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { HABITATS, byId } from '../data/birds.js';
import BirdImage from './BirdImage.jsx';

// Redesigned: five stacked habitat chapters. Text always sits on its own solid column
// and photos in their own grid, so nothing can overlap. GSAP adds reveal + parallax.
export default function Habitats() {
  const root = useRef(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray('.hab__panel').forEach((panel) => {
          const tl = gsap.timeline({ scrollTrigger: { trigger: panel, start: 'top 75%', toggleActions: 'play none none none' } });
          tl.from(panel.querySelectorAll('.hab__text > *'), { y: 30, opacity: 0, duration: 0.8, stagger: 0.09, ease: 'power3.out' })
            .from(panel.querySelectorAll('.hab__photo'), { y: 60, opacity: 0, scale: 0.94, duration: 0.9, stagger: 0.12, ease: 'power3.out' }, 0.15);
          gsap.to(panel.querySelectorAll('.hab__photo:nth-child(2)'), {
            yPercent: -8, ease: 'none',
            scrollTrigger: { trigger: panel, start: 'top bottom', end: 'bottom top', scrub: true },
          });
        });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section className="habitats" id="habitats" ref={root}>
      <div className="container">
        <header className="section__head">
          <h2 className="h2">Five worlds, one sky</h2>
          <p className="lead">Where a bird lives decides almost everything about it. Here are five habitats and the species that rule them.</p>
        </header>
        <div className="hab__stack">
          {HABITATS.map((h, i) => (
            <article key={h.id} className="hab__panel" style={{ '--tone': h.tone, '--tone2': h.tone2 }}>
              <div className="hab__text">
                <span className="hab__num">0{i + 1}</span>
                <h3>{h.name}</h3>
                <p>{h.text}</p>
                <ul className="hab__list">
                  {h.species.map((id) => (
                    <li key={id}>{byId(id).name}</li>
                  ))}
                </ul>
              </div>
              <div className="hab__photos">
                {h.species.map((id) => (
                  <figure key={id} className="hab__photo">
                    <BirdImage bird={byId(id)} />
                    <figcaption>{byId(id).name}</figcaption>
                  </figure>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
