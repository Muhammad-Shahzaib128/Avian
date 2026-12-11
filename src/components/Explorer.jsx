import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { BIRDS, CATEGORIES } from '../data/birds.js';
import BirdCard from './BirdCard.jsx';
import BirdModal from './BirdModal.jsx';

export default function Explorer() {
  const [cat, setCat] = useState('all');
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState(null);
  const grid = useRef(null);
  const switching = useRef(false);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BIRDS.filter(
      (b) =>
        (cat === 'all' || b.cat === cat) &&
        (!q || [b.name, b.sci, b.region, b.trait].some((s) => s.toLowerCase().includes(q)))
    );
  }, [cat, query]);

  // entrance animation whenever the visible set changes
  useLayoutEffect(() => {
    if (!grid.current) return undefined;
    const cards = grid.current.querySelectorAll('.card');
    const tween = gsap.fromTo(cards, { opacity: 0, y: 36, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.7, stagger: 0.045, ease: 'power3.out', clearProps: 'opacity,transform' });
    switching.current = false;
    return () => tween.kill();
  }, [list]);

  const choose = (id) => {
    if (id === cat || switching.current) return;
    switching.current = true;
    const cards = grid.current?.querySelectorAll('.card');
    if (!cards?.length) return setCat(id);
    gsap.to(cards, { opacity: 0, y: -16, scale: 0.97, duration: 0.22, stagger: 0.015, ease: 'power2.in', onComplete: () => setCat(id) });
  };

  const nav = useCallback((dir) => {
    setOpenId((cur) => {
      const i = BIRDS.findIndex((b) => b.id === cur);
      return BIRDS[(i + dir + BIRDS.length) % BIRDS.length].id;
    });
  }, []);
  const close = useCallback(() => setOpenId(null), []);

  const active = CATEGORIES.find((c) => c.id === cat);

  return (
    <section className="section explore" id="explore">
      <div className="container">
        <header className="section__head">
          <h2 className="h2">Seventeen birds, six ways to look at them</h2>
          <p className="lead">
            Pick a group to filter the gallery. Hover a card to tilt it and hear a call, and open any bird for the full story.
          </p>
        </header>

        <div className="toolbar">
          <div className="chips" role="tablist" aria-label="Bird groups">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                role="tab"
                aria-selected={cat === c.id}
                className={`chip ${cat === c.id ? 'is-on' : ''}`}
                onClick={() => choose(c.id)}
              >
                {c.label}
                <span className="chip__n">{c.id === 'all' ? BIRDS.length : BIRDS.filter((b) => b.cat === c.id).length}</span>
              </button>
            ))}
          </div>
          <label className="search">
            <span className="sr-only">Search birds</span>
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M16 16l5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            <input type="search" placeholder="Search by name or place" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
        </div>

        {active?.blurb && <p className="group-blurb">{active.label}: {active.blurb}.</p>}

        <div className="grid" ref={grid}>
          {list.map((b, i) => (
            <BirdCard key={b.id} bird={b} index={i} onOpen={setOpenId} />
          ))}
        </div>
        {list.length === 0 && (
          <p className="empty">No birds match &ldquo;{query}&rdquo;. Try a different word, such as a continent or a colour.</p>
        )}
      </div>
      {openId && <BirdModal id={openId} onClose={close} onNav={nav} />}
    </section>
  );
}
