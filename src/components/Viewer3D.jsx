import { useEffect, useRef, useState } from 'react';
import { createViewer } from '../three/viewer.js';
import { PRESETS } from '../three/birdModel.js';
import { chirp } from '../lib/sound.js';

const PARTS = [
  { id: 'beak', label: 'Beak', text: 'A bird\'s toolkit. Its shape tells you what it eats: hooked for tearing, dagger-like for fishing, broad for cracking seeds. It is a light keratin sheath over bone.' },
  { id: 'eye', label: 'Eye', text: 'Birds see more colours than we do, including ultraviolet. Raptors resolve fine detail several times sharper than a human, and owls trade colour for night vision.' },
  { id: 'wing', label: 'Wing', text: 'Hollow bones and layered feathers. Primary feathers drive thrust, secondaries create lift. Wing shape tunes a bird for soaring, speed or hovering.' },
  { id: 'tail', label: 'Tail', text: 'Steering and braking. Fanned out, the tail works as a rudder and airbrake. Long streamers are often used in display to attract a mate.' },
  { id: 'talons', label: 'Feet', text: 'Feet are specialised. Raptors grip, waders spread their weight, and perching birds lock their tendons so they can sleep without falling off the branch.' },
];

export default function Viewer3D() {
  const stage = useRef(null);
  const canvas = useRef(null);
  const viewer = useRef(null);
  const dots = useRef({});
  const [species, setSpecies] = useState(PRESETS[0]);
  const [part, setPart] = useState(null);
  const [flap, setFlap] = useState(true);
  const [spin, setSpin] = useState(true);
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    const v = createViewer(canvas.current, stage.current);
    if (!v) {
      setSupported(false);
      return undefined;
    }
    viewer.current = v;
    v.setSpecies(PRESETS[0].id, true);
    v.registerHotspots(dots.current);
    return () => {
      v.dispose();
      viewer.current = null;
    };
  }, []);

  const pick = (p) => {
    setSpecies(p);
    viewer.current?.setSpecies(p.id);
    chirp(p.sound);
  };
  const choosePart = (id) => {
    const next = part === id ? null : id;
    setPart(next);
    if (next) {
      setSpin(false);
      viewer.current?.setAutoRotate(false);
      viewer.current?.focus(next);
    } else {
      viewer.current?.resetView();
    }
  };

  const current = PARTS.find((p) => p.id === part);

  return (
    <section className="section anatomy" id="anatomy">
      <div className="container anatomy__grid">
        <div className="anatomy__copy">
          <h2 className="h2">Hold a bird in your hands</h2>
          <p className="lead">
            Drag to turn it, scroll to zoom, and switch species to watch the body reshape. Tap a marker to zoom into a part.
          </p>

          <div className="picker" role="radiogroup" aria-label="Species">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                role="radio"
                aria-checked={species.id === p.id}
                className={`swatch ${species.id === p.id ? 'is-on' : ''}`}
                onClick={() => pick(p)}
                style={{ '--a': p.palette.back, '--b': p.palette.belly, '--c': p.palette.beak }}
              >
                <i aria-hidden="true" />
                <span>{p.name}</span>
              </button>
            ))}
          </div>

          <div className="speciesnote" aria-live="polite">
            <h3>{species.name} <em>{species.sci}</em></h3>
            <p>{species.note}</p>
          </div>

          <div className="partnote" aria-live="polite">
            {current ? (
              <>
                <h3>{current.label}</h3>
                <p>{current.text}</p>
              </>
            ) : (
              <p className="muted">Select a marker on the bird, or one of the buttons below, to learn how that part works.</p>
            )}
          </div>

          <div className="partbuttons">
            {PARTS.map((p) => (
              <button key={p.id} className={`chip ${part === p.id ? 'is-on' : ''}`} onClick={() => choosePart(p.id)}>
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="anatomy__stage" ref={stage}>
          <canvas ref={canvas} aria-label={`Interactive 3D model of a ${species.name}`} role="img" />
          {!supported && <p className="stage__fallback">Your browser could not start WebGL, so the 3D bird is unavailable.</p>}
          {PARTS.map((p) => (
            <button
              key={p.id}
              ref={(el) => (dots.current[p.id] = el)}
              className={`hotspot ${part === p.id ? 'is-on' : ''}`}
              onClick={() => choosePart(p.id)}
              aria-label={`Learn about the ${p.label.toLowerCase()}`}
            >
              <span>{p.label}</span>
            </button>
          ))}
          <div className="stage__tools">
            <button
              className={`chip ${flap ? 'is-on' : ''}`}
              aria-pressed={flap}
              onClick={() => { setFlap(!flap); viewer.current?.setFlapping(!flap); }}
            >
              Flap wings
            </button>
            <button
              className={`chip ${spin ? 'is-on' : ''}`}
              aria-pressed={spin}
              onClick={() => { setSpin(!spin); viewer.current?.setAutoRotate(!spin); }}
            >
              Auto rotate
            </button>
            <button className="chip" onClick={() => { setPart(null); viewer.current?.resetView(); }}>Reset view</button>
            <button className="chip" onClick={() => chirp(species.sound, true)}>Hear call</button>
          </div>
        </div>
      </div>
    </section>
  );
}
