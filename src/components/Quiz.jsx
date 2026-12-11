import { useRef, useState } from 'react';
import gsap from 'gsap';
import { byId, soundFor } from '../data/birds.js';
import BirdImage from './BirdImage.jsx';
import { chirp } from '../lib/sound.js';

const QUESTIONS = [
  {
    q: 'What does your ideal morning look like?',
    a: [
      { t: 'A sunrise run chasing a personal best', s: { peregrine: 2, hummingbird: 1, ostrich: 1 } },
      { t: 'Slow coffee and a very good book', s: { 'snowy-owl': 2, 'barn-owl': 1, 'emperor-penguin': 1 } },
      { t: 'Brunch with a big, loud group', s: { 'scarlet-macaw': 2, flamingo: 2, 'toco-toucan': 1 } },
      { t: 'A quiet walk beside the water', s: { kingfisher: 2, puffin: 1, flamingo: 1 } },
    ],
  },
  {
    q: 'Pick a superpower.',
    a: [
      { t: 'Unbeatable speed', s: { peregrine: 2, hummingbird: 2 } },
      { t: 'Perfect night vision', s: { 'snowy-owl': 2, 'barn-owl': 2 } },
      { t: 'Charisma that fills a room', s: { 'scarlet-macaw': 2, 'toco-toucan': 2, flamingo: 1 } },
      { t: 'Endless endurance', s: { 'arctic-tern': 3, 'emperor-penguin': 2 } },
    ],
  },
  {
    q: 'Your perfect weekend?',
    a: [
      { t: 'A spontaneous road trip', s: { 'arctic-tern': 2, hummingbird: 1, 'blue-jay': 1 } },
      { t: 'Home with the people I love', s: { 'emperor-penguin': 2, flamingo: 1, 'scarlet-macaw': 1 } },
      { t: 'A festival with great music', s: { 'toco-toucan': 2, 'scarlet-macaw': 2, 'blue-jay': 1 } },
      { t: 'Climbing a mountain at dawn', s: { 'bald-eagle': 2, peregrine: 2 } },
    ],
  },
  {
    q: 'Friends would describe you as…',
    a: [
      { t: 'Fearless', s: { peregrine: 2, 'bald-eagle': 2 } },
      { t: 'Loyal', s: { 'emperor-penguin': 2, 'scarlet-macaw': 1, flamingo: 1 } },
      { t: 'Funny and colourful', s: { 'toco-toucan': 2, 'blue-jay': 2, 'scarlet-macaw': 1 } },
      { t: 'Observant', s: { kingfisher: 2, 'snowy-owl': 2, 'barn-owl': 1 } },
    ],
  },
];

export default function Quiz() {
  const [step, setStep] = useState(0);
  const [scores, setScores] = useState({});
  const [result, setResult] = useState(null);
  const box = useRef(null);

  const answer = (opt) => {
    const next = { ...scores };
    Object.entries(opt.s).forEach(([k, v]) => (next[k] = (next[k] || 0) + v));
    gsap.to(box.current, {
      opacity: 0,
      y: -12,
      duration: 0.22,
      onComplete: () => {
        setScores(next);
        if (step + 1 >= QUESTIONS.length) {
          const best = Object.entries(next).sort((a, b) => b[1] - a[1])[0][0];
          setResult(byId(best));
        } else {
          setStep(step + 1);
        }
        gsap.fromTo(box.current, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' });
      },
    });
  };

  const reset = () => {
    setStep(0);
    setScores({});
    setResult(null);
  };

  const q = QUESTIONS[step];

  return (
    <section className="section quiz" id="quiz">
      <div className="container quiz__inner">
        <header className="section__head">
          <h2 className="h2">Which bird are you?</h2>
          <p className="lead">Four questions. No wrong answers, just a very honest feather report.</p>
        </header>
        <div className="quiz__box" ref={box} aria-live="polite">
          {!result ? (
            <>
              <p className="quiz__progress">Question {step + 1} of {QUESTIONS.length}</p>
              <h3 className="quiz__q">{q.q}</h3>
              <div className="quiz__opts">
                {q.a.map((o) => (
                  <button key={o.t} className="quiz__opt" onClick={() => answer(o)}>{o.t}</button>
                ))}
              </div>
            </>
          ) : (
            <div className="quiz__result" style={{ '--accent': result.accent }}>
              <BirdImage bird={result} className="quiz__img" eager />
              <div>
                <p className="quiz__progress">You are a</p>
                <h3 className="quiz__name">{result.name}</h3>
                <p className="quiz__sci">{result.sci}</p>
                <p className="quiz__fact">{result.fact}</p>
                <div className="quiz__actions">
                  <button className="btn btn--primary" onClick={() => chirp(soundFor(result), true)}>Hear a call</button>
                  <button className="btn btn--ghost" onClick={reset}>Take it again</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
