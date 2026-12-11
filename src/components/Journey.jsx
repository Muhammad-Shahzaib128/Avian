import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const D =
  'M820 70 C 930 150, 760 210, 690 270 S 540 350, 470 400 S 290 450, 220 505 C 150 560, 330 560, 410 510 S 650 420, 730 340 S 910 220, 850 110 C 840 90, 830 80, 820 70';

const STEPS = [
  { at: 0, title: 'Arctic summer', text: 'Chicks hatch in the tundra under a sun that barely sets.' },
  { at: 0.2, title: 'Heading south', text: 'Adults leave in late summer and follow the Atlantic coasts of Europe and Africa.' },
  { at: 0.45, title: 'Antarctic summer', text: 'Months of feeding at the pack-ice edge, in daylight again.' },
  { at: 0.7, title: 'A different road home', text: 'The return follows a looping S-shaped route that makes the most of prevailing winds.' },
  { at: 0.95, title: 'Back in the Arctic', text: 'Around 70,000 km later, the cycle starts again.' },
];

export default function Journey() {
  const root = useRef(null);
  const pathRef = useRef(null);
  const markRef = useRef(null);
  const [p, setP] = useState(0);

  useEffect(() => {
    const path = pathRef.current;
    const len = path.getTotalLength();
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
    const place = (progress) => {
      const l = progress * len;
      const a = path.getPointAtLength(l);
      const b = path.getPointAtLength(Math.min(len, l + 3));
      const ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
      markRef.current.setAttribute('transform', `translate(${a.x} ${a.y}) rotate(${ang})`);
    };
    place(0);
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const state = { v: 0 };
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: '+=220%',
          pin: true,
          scrub: 0.6,
          onUpdate: (self) => {
            place(self.progress);
            setP(self.progress);
          },
        },
      });
      tl.to(path, { strokeDashoffset: 0, ease: 'none' }, 0);
      return () => void state;
    });
    mm.add('(prefers-reduced-motion: reduce)', () => {
      gsap.set(path, { strokeDashoffset: 0 });
      place(0.5);
      setP(1);
    });
    return () => mm.revert();
  }, []);

  const km = Math.round(p * 70000).toLocaleString('en-US');
  const active = [...STEPS].reverse().find((s) => p >= s.at) || STEPS[0];

  return (
    <section className="journey" id="journey" ref={root}>
      <div className="journey__inner">
        <div className="journey__copy">
          <h2 className="h2">The longest commute in nature</h2>
          <p className="lead">
            An Arctic tern flies from the top of the world to the bottom and back every year. Scroll to follow one bird.
          </p>
          <p className="journey__km"><strong>{km}</strong> km flown</p>
          <ol className="journey__steps">
            {STEPS.map((s, i) => (
              <li key={s.title} className={active === s ? 'is-on' : p >= s.at ? 'is-past' : ''}>
                <span className="journey__n">{i + 1}</span>
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="journey__map">
          <svg viewBox="0 0 1000 600" role="img" aria-label="Stylised route of an Arctic tern flying from the Arctic to the Antarctic and back">
            <defs>
              <linearGradient id="route" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#ffb38a" />
                <stop offset="0.5" stopColor="#ff7fa1" />
                <stop offset="1" stopColor="#3fd8e6" />
              </linearGradient>
              <radialGradient id="pole" cx="0.5" cy="0.5" r="0.5">
                <stop offset="0" stopColor="#fff" stopOpacity="0.5" />
                <stop offset="1" stopColor="#fff" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="820" cy="70" r="70" fill="url(#pole)" />
            <circle cx="220" cy="505" r="80" fill="url(#pole)" />
            <path d={D} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="3" strokeDasharray="2 10" strokeLinecap="round" />
            <path ref={pathRef} d={D} fill="none" stroke="url(#route)" strokeWidth="5" strokeLinecap="round" />
            <text x="700" y="40" className="map__label">Arctic</text>
            <text x="60" y="570" className="map__label">Antarctic</text>
            <g ref={markRef}>
              <path d="M16 0 L-8 -9 L-3 0 L-8 9 Z" fill="#fff" />
              <path d="M2 0 L-10 -20 L-4 0 L-10 20 Z" fill="#ffd9c4" opacity="0.9" />
            </g>
          </svg>
        </div>
      </div>
    </section>
  );
}
