import { useState } from 'react';
import { FeatherMark } from './BirdImage.jsx';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState('idle');

  const submit = (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setState('error');
      return;
    }
    // Demo only: wire this to your email provider.
    setState('done');
    setEmail('');
  };

  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div>
          <a className="brand" href="#top" aria-label="Avian, back to top"><FeatherMark /><span>Avian</span></a>
          <p className="footer__tag">An interactive atlas of birds, built with React, three.js and GSAP.</p>
        </div>
        <form className="news" onSubmit={submit} noValidate>
          <label htmlFor="email">Get one bird fact a week</label>
          <div className="news__row">
            <input id="email" type="email" placeholder="you@example.com" value={email} onChange={(e) => { setEmail(e.target.value); setState('idle'); }} aria-invalid={state === 'error'} />
            <button className="btn btn--primary" type="submit">Subscribe</button>
          </div>
          <p className={`news__msg ${state}`} role="status">
            {state === 'done' && 'Thanks. Your first fact is on its way (demo form, nothing was sent).'}
            {state === 'error' && 'That email address looks incomplete. Check it and try again.'}
          </p>
        </form>
        <div className="footer__links">
          <a href="https://www.birdlife.org" target="_blank" rel="noreferrer">BirdLife International</a>
          <a href="https://ebird.org" target="_blank" rel="noreferrer">eBird</a>
          <a href="https://www.iucnredlist.org" target="_blank" rel="noreferrer">IUCN Red List</a>
        </div>
      </div>
      <p className="footer__credit container">
        Photographs are loaded from Wikipedia and Wikimedia Commons under their respective open licences. Open any bird to find the source page. Bird calls are synthesised, not recordings.
      </p>
    </footer>
  );
}
