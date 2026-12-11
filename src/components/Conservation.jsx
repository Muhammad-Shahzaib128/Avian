import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { BIRDS, STATUS } from '../data/birds.js';

const ACTIONS = [
  { t: 'Make windows visible', d: 'Window strikes kill vast numbers of birds. Decals, screens or tape applied on the outside break up reflections.' },
  { t: 'Plant for them', d: 'Native shrubs and trees feed local birds with insects, seeds and berries, and give them safe nesting cover.' },
  { t: 'Keep cats indoors', d: 'Free-roaming cats are a leading human-linked cause of bird deaths, especially for ground-nesting species.' },
  { t: 'Count what you see', d: 'Logging sightings in eBird or joining a local bird count gives scientists data that protects real habitats.' },
];

export default function Conservation() {
  const root = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray('[data-count]').forEach((el) => {
        const to = Number(el.dataset.count);
        const o = { v: 0 };
        gsap.to(o, {
          v: to,
          duration: 2,
          ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          onUpdate: () => (el.textContent = Math.round(o.v).toLocaleString('en-US')),
        });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  const atRisk = BIRDS.filter((b) => b.status !== 'LC').sort((a, b) => STATUS[b.status].step - STATUS[a.status].step);

  return (
    <section className="section protect" id="protect" ref={root}>
      <div className="container">
        <header className="section__head">
          <h2 className="h2">Birds are telling us something</h2>
          <p className="lead">
            Birds are among the easiest wildlife to watch, which makes them a reliable early-warning system for the health of
            forests, wetlands and oceans.
          </p>
        </header>

        <div className="bigstats">
          <div>
            <p className="bigstats__n"><span data-count="11000">0</span>+</p>
            <p>bird species live on Earth today</p>
          </div>
          <div>
            <p className="bigstats__n">1 in 8</p>
            <p>species is threatened with extinction (BirdLife International, 2022)</p>
          </div>
          <div>
            <p className="bigstats__n"><span data-count="49">0</span>%</p>
            <p>of species have shrinking populations (BirdLife International, 2022)</p>
          </div>
        </div>

        <div className="protect__cols">
          <div>
            <h3 className="h3">In this atlas, {atRisk.length} species need extra care</h3>
            <ul className="risk">
              {atRisk.map((b) => (
                <li key={b.id}>
                  <span className="risk__dot" style={{ background: STATUS[b.status].color }} />
                  <strong>{b.name}</strong>
                  <span>{STATUS[b.status].label}</span>
                </li>
              ))}
            </ul>
            <p className="muted small">Status from the IUCN Red List as of the most recent assessment. Check the Red List for updates.</p>
          </div>
          <div>
            <h3 className="h3">Four things you can do this week</h3>
            <ul className="actions">
              {ACTIONS.map((a) => (
                <li key={a.t}>
                  <h4>{a.t}</h4>
                  <p>{a.d}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
