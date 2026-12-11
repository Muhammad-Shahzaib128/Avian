#!/usr/bin/env node
/**
 * Avian setup script
 * ------------------
 * Usage:   node setup.js            (creates the project files in the current folder)
 *          node setup.js --install  (creates the files, then runs `npm install`)
 *
 * Creates: package.json, vite.config.js, index.html and a complete src/ folder
 * (React components, three.js scenes, GSAP animations, data and styles).
 * Then run:  npm install  &&  npm run dev
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const FILES = {
  "index.html": `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="theme-color" content="#0d1033" />
    <meta name="description" content="Avian: an interactive atlas of 17 remarkable birds. Real photographs, a 3D bird you can rotate, habitats, migration and a quiz." />
    <title>Avian | An interactive atlas of birds</title>
    <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Ccircle cx='32' cy='32' r='32' fill='%230d1033'/%3E%3Cpath d='M8 36c10-2 16-8 24-20 8 12 14 18 24 20-10 2-16 6-24 14C24 42 18 38 8 36z' fill='%23ffb38a'/%3E%3C/svg%3E" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=Figtree:wght@400;500;600&display=swap" rel="stylesheet" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
`,

  "package.json": `{
  "name": "avian-world",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "description": "An interactive bird atlas built with React, three.js and GSAP",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "gsap": "^3.12.5",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "three": "^0.170.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.3.3",
    "vite": "^5.4.10"
  }
}
`,

  "vite.config.js": `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { open: true },
  build: { chunkSizeWarningLimit: 1200 },
});
`,

  "src/App.jsx": `import { useCallback, useEffect, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Preloader from './components/Preloader.jsx';
import Cursor from './components/Cursor.jsx';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Explorer from './components/Explorer.jsx';
import Viewer3D from './components/Viewer3D.jsx';
import Habitats from './components/Habitats.jsx';
import Journey from './components/Journey.jsx';
import Quiz from './components/Quiz.jsx';
import Conservation from './components/Conservation.jsx';
import Footer from './components/Footer.jsx';

export default function App() {
  const [ready, setReady] = useState(false);
  const [mounted, setMounted] = useState(true);

  const done = useCallback(() => {
    setReady(true);
    setMounted(false);
  }, []);

  useEffect(() => {
    if (!ready) return undefined;
    // pinned sections change the page height, so recalculate once everything is on screen
    const t = setTimeout(() => ScrollTrigger.refresh(), 300);
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener('load', onLoad);
    return () => {
      clearTimeout(t);
      window.removeEventListener('load', onLoad);
    };
  }, [ready]);

  return (
    <>
      {mounted && <Preloader onDone={done} />}
      <Cursor />
      <Header />
      <main>
        <Hero ready={ready} />
        <Explorer />
        <Viewer3D />
        <Habitats />
        <Journey />
        <Quiz />
        <Conservation />
      </main>
      <Footer />
    </>
  );
}
`,

  "src/main.jsx": `import React from 'react';
import { createRoot } from 'react-dom/client';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import App from './App.jsx';
import './styles.css';

gsap.registerPlugin(ScrollTrigger);

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
`,

  "src/styles.css": `/* ============ Tokens ============ */
:root {
  --indigo-950: #080a26;
  --indigo-900: #0d1033;
  --indigo-800: #161a4a;
  --indigo-700: #222866;
  --pink: #ff7fa1;
  --peach: #ffb38a;
  --cyan: #3fd8e6;
  --paper: #eef1fa;
  --ink: #12153d;
  --text: #e9ecff;
  --muted: #a7aedb;
  --line: rgba(233, 236, 255, 0.14);
  --display: 'Bricolage Grotesque', system-ui, -apple-system, 'Segoe UI', sans-serif;
  --body: 'Figtree', system-ui, -apple-system, 'Segoe UI', sans-serif;
  --pad: clamp(1.25rem, 5vw, 5rem);
}

*, *::before, *::after { box-sizing: border-box; }
html { scroll-behavior: auto; -webkit-text-size-adjust: 100%; }
body {
  margin: 0;
  background: var(--indigo-900);
  color: var(--text);
  font-family: var(--body);
  font-size: 1.0625rem;
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
  overflow-x: hidden;
}
img, canvas, svg { display: block; max-width: 100%; }
button, input { font: inherit; color: inherit; }
button { cursor: pointer; background: none; border: 0; padding: 0; }
a { color: inherit; }
h1, h2, h3, h4, p, ul, ol, dl, dd, figure { margin: 0; }
ul, ol { padding: 0; list-style: none; }
:focus-visible { outline: 2px solid var(--peach); outline-offset: 3px; border-radius: 4px; }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
.muted { color: var(--muted); }
.small { font-size: 0.875rem; }

.container { width: min(100% - 2 * var(--pad), 1280px); margin-inline: auto; }
.section { position: relative; padding-block: clamp(5rem, 10vw, 9rem); }
.section__head { max-width: 46rem; margin-bottom: clamp(2rem, 4vw, 3.5rem); }
.h2 { font-family: var(--display); font-weight: 800; font-size: clamp(2.1rem, 5vw, 4rem); line-height: 1.02; letter-spacing: -0.025em; text-wrap: balance; }
.h3 { font-family: var(--display); font-weight: 700; font-size: clamp(1.35rem, 2.2vw, 1.75rem); line-height: 1.15; letter-spacing: -0.01em; margin-bottom: 1.25rem; }
.lead { margin-top: 1.1rem; color: var(--muted); font-size: clamp(1.05rem, 1.5vw, 1.25rem); max-width: 40rem; text-wrap: pretty; }

.btn {
  display: inline-flex; align-items: center; justify-content: center;
  padding: 0.85rem 1.6rem; border-radius: 999px; font-weight: 600; text-decoration: none;
  transition: transform 0.25s ease, background 0.25s ease, color 0.25s ease, border-color 0.25s ease;
}
.btn:active { transform: scale(0.97); }
.btn--primary { background: var(--peach); color: var(--indigo-900); }
.btn--primary:hover { background: #ffc7a4; }
.btn--ghost { border: 1.5px solid rgba(255, 255, 255, 0.45); color: #fff; }
.btn--ghost:hover { background: rgba(255, 255, 255, 0.12); border-color: #fff; }

.chip {
  display: inline-flex; align-items: center; gap: 0.5rem;
  padding: 0.5rem 1rem; border-radius: 999px; border: 1.5px solid var(--line);
  font-size: 0.95rem; font-weight: 500; background: rgba(255, 255, 255, 0.03);
  transition: background 0.2s, border-color 0.2s, color 0.2s;
}
.chip:hover { border-color: var(--peach); }
.chip.is-on { background: var(--peach); color: var(--indigo-900); border-color: var(--peach); }
.chip__n { font-size: 0.8rem; opacity: 0.7; }

.icon-btn { width: 2.75rem; height: 2.75rem; border-radius: 50%; display: grid; place-items: center; border: 1.5px solid var(--line); background: rgba(13, 16, 51, 0.4); backdrop-filter: blur(8px); transition: border-color 0.2s, background 0.2s; }
.icon-btn:hover { border-color: var(--peach); }
.icon-btn svg { width: 1.25rem; height: 1.25rem; }

/* ============ Preloader ============ */
.preloader { position: fixed; inset: 0; z-index: 100; background: var(--indigo-950); display: grid; place-items: center; }
.preloader__mark { display: grid; justify-items: center; gap: 1rem; color: var(--peach); font-family: var(--display); }
.preloader__mark svg { width: 4.5rem; height: 4.5rem; animation: bob 1.6s ease-in-out infinite; }
.preloader__mark p { color: var(--text); font-size: 1.25rem; font-weight: 600; }
.preloader__mark span { color: var(--muted); font-size: 0.9rem; }
.preloader__track { width: min(16rem, 60vw); height: 3px; background: var(--line); border-radius: 3px; overflow: hidden; }
.preloader__bar { height: 100%; background: linear-gradient(90deg, var(--pink), var(--peach)); transform: scaleX(0); transform-origin: left; }
@keyframes bob { 0%, 100% { transform: translateY(0) rotate(-4deg); } 50% { transform: translateY(-10px) rotate(4deg); } }

/* ============ Cursor ============ */
.cursor-ring, .cursor-dot { display: none; }
.has-cursor .cursor-ring, .has-cursor .cursor-dot { display: block; position: fixed; left: 0; top: 0; z-index: 90; pointer-events: none; border-radius: 50%; translate: -50% -50%; }
.has-cursor .cursor-ring { width: 2.4rem; height: 2.4rem; border: 1.5px solid rgba(255, 255, 255, 0.7); mix-blend-mode: difference; transition: width 0.25s, height 0.25s, background 0.25s; }
.has-cursor .cursor-ring.is-hot { width: 3.8rem; height: 3.8rem; background: rgba(255, 255, 255, 0.9); }
.has-cursor .cursor-ring.is-down { width: 1.6rem; height: 1.6rem; }
.has-cursor .cursor-dot { width: 6px; height: 6px; background: var(--peach); }
@media (pointer: fine) { .has-cursor, .has-cursor button, .has-cursor a { cursor: none; } }

/* ============ Header ============ */
.site-header { position: fixed; inset: 0 0 auto 0; z-index: 50; display: flex; align-items: center; justify-content: space-between; gap: 1.5rem; padding: 1rem var(--pad); transition: transform 0.45s cubic-bezier(0.2, 0.7, 0.2, 1), background 0.3s; }
.site-header.is-hidden { transform: translateY(-110%); }
.site-header::before { content: ''; position: absolute; inset: 0; z-index: -1; background: linear-gradient(180deg, rgba(8, 10, 38, 0.75), rgba(8, 10, 38, 0)); pointer-events: none; }
.progress { position: absolute; left: 0; top: 0; height: 3px; width: 100%; background: linear-gradient(90deg, var(--pink), var(--peach), var(--cyan)); transform: scaleX(0); transform-origin: left; }
.brand { display: inline-flex; align-items: center; gap: 0.6rem; font-family: var(--display); font-weight: 800; font-size: 1.4rem; letter-spacing: -0.02em; text-decoration: none; color: #fff; }
.brand svg { width: 1.9rem; height: 1.9rem; color: var(--peach); }
.nav { display: flex; gap: clamp(0.8rem, 2vw, 2rem); }
.nav a { text-decoration: none; font-weight: 500; font-size: 0.98rem; padding: 0.35rem 0; background: linear-gradient(var(--peach), var(--peach)) left bottom / 0 2px no-repeat; transition: background-size 0.3s; }
.nav a:hover { background-size: 100% 2px; }
.header-tools { display: flex; gap: 0.6rem; }
.burger { display: none; }
.burger span { display: block; width: 1.1rem; height: 2px; background: currentColor; transition: transform 0.3s; }
.burger span + span { margin-top: 5px; }
.is-open .burger span:first-child { transform: translateY(3.5px) rotate(45deg); }
.is-open .burger span:last-child { transform: translateY(-3.5px) rotate(-45deg); }

@media (max-width: 960px) {
  .burger { display: grid; place-content: center; }
  .nav { position: fixed; inset: 0; background: var(--indigo-950); flex-direction: column; justify-content: center; align-items: flex-start; padding: 0 var(--pad); gap: 1.2rem; opacity: 0; pointer-events: none; transition: opacity 0.3s; z-index: -1; }
  .nav a { font-family: var(--display); font-size: 2.4rem; font-weight: 700; }
  .is-open .nav { opacity: 1; pointer-events: auto; }
  .is-open .brand, .is-open .header-tools { position: relative; z-index: 2; }
}

/* ============ Hero ============ */
.hero { position: relative; min-height: 100vh; min-height: 100svh; display: flex; align-items: flex-end; overflow: hidden; background: linear-gradient(180deg, #0d1033 0%, #1c2368 34%, #6a3a8e 62%, #ff7fa1 84%, #ffb38a 100%); }
.hero::after { content: ''; position: absolute; inset: auto 0 0 0; height: 22%; background: linear-gradient(180deg, transparent, var(--indigo-900)); pointer-events: none; z-index: 1; }
.hero__canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.hero__sun { position: absolute; width: min(60vw, 46rem); aspect-ratio: 1; right: -8vw; bottom: -22vw; border-radius: 50%; background: radial-gradient(circle, #ffe3c2 0%, #ffb38a 38%, rgba(255, 127, 161, 0) 70%); filter: blur(6px); opacity: 0.9; pointer-events: none; }
.hero__content { position: relative; z-index: 2; padding: 9rem var(--pad) clamp(5rem, 11vh, 8rem); pointer-events: none; max-width: 70rem; }
.hero__content a { pointer-events: auto; }
.hero__title { font-family: var(--display); font-weight: 800; font-size: clamp(3.2rem, 10.5vw, 9.5rem); line-height: 0.9; letter-spacing: -0.04em; color: #fff; text-shadow: 0 6px 40px rgba(13, 16, 51, 0.35); }
.hero__line { display: block; overflow: hidden; padding-bottom: 0.08em; }
.hero__line > span { display: block; transform: translateY(115%); }
.hero__sub { margin-top: 1.8rem; max-width: 34rem; font-size: clamp(1.05rem, 1.6vw, 1.3rem); color: #fff; opacity: 0; transform: translateY(18px); text-shadow: 0 2px 18px rgba(13, 16, 51, 0.5); }
.hero__actions { margin-top: 2rem; display: flex; flex-wrap: wrap; gap: 0.8rem; opacity: 0; transform: translateY(18px); }
.hero__hint { position: absolute; z-index: 2; right: var(--pad); bottom: 2.2rem; max-width: 15rem; text-align: right; font-size: 0.9rem; color: rgba(255, 255, 255, 0.85); opacity: 0; pointer-events: none; }
@media (max-width: 700px) { .hero__hint { display: none; } .hero__content { padding-top: 7rem; } }

/* ============ Explorer ============ */
.explore { background: var(--indigo-900); }
.toolbar { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 1rem 2rem; align-items: center; }
.chips { display: flex; flex-wrap: wrap; gap: 0.6rem; }
.search { position: relative; display: block; min-width: min(100%, 17rem); }
.search svg { position: absolute; left: 1rem; top: 50%; width: 1.1rem; translate: 0 -50%; color: var(--muted); }
.search input { width: 100%; padding: 0.7rem 1rem 0.7rem 2.7rem; border-radius: 999px; border: 1.5px solid var(--line); background: rgba(255, 255, 255, 0.04); outline: none; transition: border-color 0.2s; }
.search input::placeholder { color: var(--muted); }
.search input:focus { border-color: var(--peach); }
.group-blurb { margin-top: 1.6rem; color: var(--muted); }
.grid { margin-top: 1.6rem; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 17rem), 1fr)); grid-auto-rows: 17.5rem; grid-auto-flow: dense; gap: 1.1rem; }
.empty { margin-top: 2rem; color: var(--muted); }

.card { position: relative; border-radius: 28px 6px 28px 6px; overflow: hidden; background: var(--indigo-800); isolation: isolate; will-change: transform; transform-style: preserve-3d; }
.card--tall { grid-row: span 2; }
.card:nth-child(3n) { border-radius: 6px 28px 6px 28px; }
.card__img { position: absolute; inset: -18px; z-index: 0; }
.card__shade { position: absolute; inset: 0; z-index: 1; background: linear-gradient(180deg, rgba(13, 16, 51, 0) 38%, rgba(13, 16, 51, 0.92) 100%); pointer-events: none; }
.card__body { position: absolute; inset: auto 0 0 0; z-index: 2; padding: 1.2rem 1.3rem 1.3rem; }
.card__cat { display: inline-block; padding: 0.15rem 0.65rem; border-radius: 999px; font-size: 0.78rem; font-weight: 600; color: var(--indigo-900); background: var(--accent); }
.card__name { margin-top: 0.55rem; font-family: var(--display); font-weight: 700; font-size: 1.45rem; line-height: 1.1; letter-spacing: -0.01em; }
.card__name button { text-align: left; color: #fff; }
.card__name button::after { content: ''; position: absolute; inset: 0; z-index: 3; }
.card__sci { font-style: italic; font-size: 0.9rem; color: rgba(255, 255, 255, 0.72); }
.card__trait { max-height: 0; opacity: 0; overflow: hidden; margin-top: 0; font-size: 0.95rem; color: #fff; transition: max-height 0.45s ease, opacity 0.35s ease, margin 0.35s ease; }
.card:hover .card__trait, .card:focus-within .card__trait { max-height: 4rem; opacity: 1; margin-top: 0.6rem; }
.card__status { position: absolute; z-index: 2; top: 0.9rem; right: 0.9rem; width: 2.3rem; height: 2.3rem; border-radius: 50%; display: grid; place-items: center; font-size: 0.72rem; font-weight: 700; background: rgba(13, 16, 51, 0.7); backdrop-filter: blur(6px); border: 2px solid var(--c); }
@media (hover: none) { .card__trait { max-height: 4rem; opacity: 1; margin-top: 0.6rem; } }

/* image wrapper */
.bimg { position: relative; overflow: hidden; background: linear-gradient(135deg, var(--accent, #4a5bd0), var(--indigo-800)); }
.bimg__fallback { position: absolute; inset: 0; display: grid; place-items: center; color: rgba(255, 255, 255, 0.35); }
.bimg__fallback svg { width: 34%; max-width: 6rem; }
.bimg:not(.is-loaded) .bimg__fallback { animation: pulse 1.6s ease-in-out infinite; }
.bimg img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transition: opacity 0.7s ease, transform 0.9s cubic-bezier(0.2, 0.7, 0.2, 1); transform: scale(1.06); }
.bimg.is-loaded img { opacity: 1; transform: scale(1); }
.card:hover .bimg img { transform: scale(1.06); }
@keyframes pulse { 50% { opacity: 0.4; } }

/* ============ Modal ============ */
.modal { position: fixed; inset: 0; z-index: 80; display: grid; place-items: center; padding: 1rem; }
.modal__backdrop { position: absolute; inset: 0; background: rgba(5, 6, 24, 0.78); backdrop-filter: blur(10px); }
.modal__panel { position: relative; width: min(1100px, 100%); max-height: min(92vh, 52rem); overflow: auto; display: grid; grid-template-columns: 1fr 1fr; background: var(--indigo-800); border-radius: 32px 8px 32px 8px; box-shadow: 0 30px 90px rgba(0, 0, 0, 0.5); }
.modal__close { position: absolute; z-index: 3; top: 1rem; right: 1rem; }
.modal__media { position: relative; min-height: 22rem; display: flex; flex-direction: column; background: var(--indigo-900); }
.modal__img { flex: 1; min-height: 20rem; }
.modal__credit { padding: 0.7rem 1rem; font-size: 0.78rem; color: var(--muted); background: var(--indigo-900); }
.modal__info { padding: clamp(1.5rem, 3vw, 2.8rem); display: flex; flex-direction: column; gap: 0.9rem; }
.modal__cat { color: var(--accent); font-weight: 600; }
.modal__name { font-family: var(--display); font-weight: 800; font-size: clamp(2rem, 4vw, 3.2rem); line-height: 1; letter-spacing: -0.03em; }
.modal__sci { font-style: italic; color: var(--muted); margin-top: -0.4rem; }
.modal__fact { max-width: 34rem; }
.stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; padding-block: 1rem; border-block: 1px solid var(--line); }
.stats dt { font-size: 0.85rem; color: var(--muted); }
.stats dd { font-family: var(--display); font-weight: 700; font-size: 1.15rem; line-height: 1.25; margin-top: 0.2rem; }
.status p { font-size: 0.95rem; }
.status__scale { display: flex; gap: 4px; margin-top: 0.6rem; }
.status__scale span { flex: 1; text-align: center; padding: 0.25rem 0; font-size: 0.75rem; font-weight: 700; border-radius: 4px; background: rgba(255, 255, 255, 0.06); color: var(--muted); }
.status__scale span.on { background: var(--c); color: var(--indigo-900); }
.modal__actions { display: flex; flex-wrap: wrap; gap: 0.6rem; margin-top: 0.4rem; }
.modal__note { font-size: 0.8rem; color: var(--muted); }
@media (max-width: 800px) { .modal__panel { grid-template-columns: 1fr; } .modal__media { min-height: 16rem; } .modal__img { min-height: 15rem; } }

/* ============ 3D viewer ============ */
.anatomy { background: radial-gradient(120% 90% at 80% 20%, #262e86 0%, var(--indigo-900) 60%); overflow: hidden; }
.anatomy__grid { display: grid; grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.2fr); gap: clamp(2rem, 5vw, 5rem); align-items: center; }
.picker { margin-top: 2rem; display: flex; flex-wrap: wrap; gap: 0.6rem; }
.swatch { display: inline-flex; align-items: center; gap: 0.55rem; padding: 0.4rem 0.95rem 0.4rem 0.45rem; border-radius: 999px; border: 1.5px solid var(--line); font-weight: 500; font-size: 0.95rem; transition: border-color 0.2s, background 0.2s; }
.swatch i { width: 1.6rem; height: 1.6rem; border-radius: 50%; background: conic-gradient(var(--a) 0 40%, var(--b) 0 70%, var(--c) 0 100%); box-shadow: inset 0 0 0 2px rgba(255, 255, 255, 0.25); }
.swatch:hover { border-color: var(--peach); }
.swatch.is-on { border-color: var(--peach); background: rgba(255, 179, 138, 0.14); }
.speciesnote { margin-top: 1.8rem; }
.speciesnote h3, .partnote h3 { font-family: var(--display); font-size: 1.4rem; font-weight: 700; }
.speciesnote em { font-weight: 400; font-size: 0.95rem; color: var(--muted); margin-left: 0.4rem; }
.speciesnote p { margin-top: 0.4rem; color: var(--muted); }
.partnote { margin-top: 1.4rem; padding: 1.1rem 1.3rem; border-left: 3px solid var(--peach); background: rgba(255, 255, 255, 0.05); min-height: 7.5rem; }
.partnote p { margin-top: 0.35rem; }
.partbuttons { margin-top: 1.1rem; display: flex; flex-wrap: wrap; gap: 0.5rem; }
.anatomy__stage { position: relative; aspect-ratio: 1.1; min-height: 26rem; border-radius: 40px 8px 40px 8px; background: radial-gradient(70% 60% at 50% 55%, rgba(63, 216, 230, 0.2), rgba(255, 127, 161, 0.08) 55%, transparent 75%), rgba(255, 255, 255, 0.03); border: 1px solid var(--line); overflow: hidden; touch-action: pan-y; }
.anatomy__stage canvas { position: absolute; inset: 0; width: 100%; height: 100%; cursor: grab; }
.anatomy__stage canvas:active { cursor: grabbing; }
.stage__fallback { position: absolute; inset: 0; display: grid; place-items: center; padding: 2rem; text-align: center; color: var(--muted); }
.stage__tools { position: absolute; left: 1rem; right: 1rem; bottom: 1rem; display: flex; flex-wrap: wrap; gap: 0.5rem; justify-content: center; }
.stage__tools .chip { background: rgba(13, 16, 51, 0.65); backdrop-filter: blur(8px); font-size: 0.88rem; padding: 0.4rem 0.85rem; }
.stage__tools .chip.is-on { background: var(--peach); }
.hotspot { position: absolute; left: 0; top: 0; z-index: 2; display: flex; align-items: center; gap: 0.4rem; opacity: 0; will-change: transform; }
.hotspot::before { content: ''; width: 1.1rem; height: 1.1rem; border-radius: 50%; background: #fff; box-shadow: 0 0 0 4px rgba(255, 255, 255, 0.3); animation: ping 2.2s ease-out infinite; flex: none; }
.hotspot span { padding: 0.15rem 0.6rem; border-radius: 999px; font-size: 0.8rem; font-weight: 600; background: rgba(13, 16, 51, 0.82); color: #fff; opacity: 0; translate: -6px 0; transition: opacity 0.2s, translate 0.2s; white-space: nowrap; }
.hotspot:hover span, .hotspot:focus-visible span, .hotspot.is-on span { opacity: 1; translate: 0 0; }
.hotspot.is-on::before { background: var(--peach); }
@keyframes ping { 0% { box-shadow: 0 0 0 0 rgba(255, 255, 255, 0.5); } 80%, 100% { box-shadow: 0 0 0 12px rgba(255, 255, 255, 0); } }
@media (max-width: 960px) { .anatomy__grid { grid-template-columns: 1fr; } .anatomy__stage { order: -1; aspect-ratio: 1; min-height: 22rem; } }

/* ============ Habitats ============ */
.habitats { position: relative; height: 100vh; height: 100svh; overflow: hidden; background: var(--indigo-900); }
.hab__track { display: flex; height: 100%; width: max-content; will-change: transform; }
.hab__intro { flex: none; width: min(60vw, 46rem); display: flex; flex-direction: column; justify-content: center; padding: 6rem 3vw 4rem var(--pad); }
.hab__panel { position: relative; flex: none; width: 100vw; height: 100%; display: grid; grid-template-columns: minmax(16rem, 27rem) 1fr; gap: 4vw; align-items: center; padding: 6rem var(--pad) 4rem; background: linear-gradient(115deg, var(--tone) 0%, color-mix(in srgb, var(--tone) 70%, var(--indigo-900)) 55%, var(--indigo-900) 100%); }
.hab__panel::before { content: ''; position: absolute; inset: 0; background: radial-gradient(50% 60% at 78% 45%, color-mix(in srgb, var(--tone2) 35%, transparent), transparent 70%); pointer-events: none; }
.hab__text { position: relative; z-index: 1; }
.hab__text h3 { font-family: var(--display); font-weight: 800; font-size: clamp(2rem, 3.8vw, 3.4rem); line-height: 1; letter-spacing: -0.03em; }
.hab__text p { margin-top: 1.1rem; color: rgba(255, 255, 255, 0.82); }
.hab__list { margin-top: 1.4rem; display: grid; gap: 0.35rem; font-weight: 600; }
.hab__list li { padding-left: 1.1rem; position: relative; }
.hab__list li::before { content: ''; position: absolute; left: 0; top: 0.65em; width: 0.5rem; height: 0.5rem; border-radius: 50%; background: var(--tone2); }
.hab__photos { position: relative; z-index: 1; display: flex; gap: clamp(0.8rem, 2vw, 2rem); align-items: center; justify-content: center; }
.hab__photo { position: relative; margin: 0; border-radius: 22px 6px 22px 6px; overflow: hidden; box-shadow: 0 24px 60px rgba(0, 0, 0, 0.35); }
.hab__photo .bimg { position: absolute; inset: 0; }
.hab__photo figcaption { position: absolute; left: 0; right: 0; bottom: 0; padding: 1.5rem 0.9rem 0.8rem; font-weight: 600; font-size: 0.9rem; background: linear-gradient(transparent, rgba(8, 10, 38, 0.85)); z-index: 2; }
.hab__photo--0 { width: clamp(9rem, 16vw, 15rem); aspect-ratio: 3 / 4.2; margin-top: -8vh; rotate: -3deg; }
.hab__photo--1 { width: clamp(10rem, 19vw, 18rem); aspect-ratio: 3 / 4.5; margin-top: 10vh; rotate: 2deg; }
.hab__photo--2 { width: clamp(9rem, 15vw, 14rem); aspect-ratio: 3 / 4; margin-top: -4vh; rotate: -1.5deg; }
.hab__meter { position: absolute; left: var(--pad); right: var(--pad); bottom: 1.6rem; height: 3px; background: rgba(255, 255, 255, 0.15); z-index: 3; border-radius: 3px; overflow: hidden; }
.hab__meter-fill { height: 100%; background: linear-gradient(90deg, var(--pink), var(--peach)); transform: scaleX(0); transform-origin: left; }
@media (max-width: 899px), (prefers-reduced-motion: reduce) {
  .habitats { height: auto; overflow: visible; padding-top: 5rem; }
  .hab__track { width: auto; overflow-x: auto; scroll-snap-type: x mandatory; padding-bottom: 1rem; -webkit-overflow-scrolling: touch; }
  .hab__intro { width: 84vw; padding: 0 var(--pad) 0 var(--pad); scroll-snap-align: start; height: auto; }
  .hab__panel { width: 88vw; height: auto; min-height: 36rem; grid-template-columns: 1fr; align-content: start; padding: 2.5rem 1.5rem; scroll-snap-align: start; margin-right: 0.8rem; border-radius: 28px 6px 28px 6px; }
  .hab__photos { margin-top: 1rem; }
  .hab__photo--0, .hab__photo--1, .hab__photo--2 { margin-top: 0; width: 28vw; }
  .hab__meter { display: none; }
}

/* ============ Journey ============ */
.journey { position: relative; min-height: 100vh; min-height: 100svh; background: radial-gradient(90% 70% at 20% 80%, #1c2a7a 0%, var(--indigo-950) 65%); overflow: hidden; }
.journey__inner { min-height: inherit; width: min(100% - 2 * var(--pad), 1300px); margin-inline: auto; display: grid; grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr); gap: 3rem; align-items: center; padding-block: 6.5rem 3rem; }
.journey__km { margin-top: 1.4rem; color: var(--muted); }
.journey__km strong { font-family: var(--display); font-size: clamp(2.2rem, 4.5vw, 3.6rem); font-weight: 800; color: var(--peach); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; margin-right: 0.3rem; }
.journey__steps { margin-top: 1.6rem; display: grid; gap: 0.9rem; }
.journey__steps li { display: grid; grid-template-columns: 2rem 1fr; gap: 0.9rem; opacity: 0.4; transition: opacity 0.4s; }
.journey__steps li.is-past { opacity: 0.65; }
.journey__steps li.is-on { opacity: 1; }
.journey__n { width: 2rem; height: 2rem; border-radius: 50%; display: grid; place-items: center; font-weight: 700; font-size: 0.9rem; border: 1.5px solid var(--line); transition: background 0.3s, color 0.3s, border-color 0.3s; }
.journey__steps li.is-on .journey__n { background: var(--peach); border-color: var(--peach); color: var(--indigo-900); }
.journey__steps h3 { font-family: var(--display); font-size: 1.1rem; font-weight: 700; }
.journey__steps p { font-size: 0.95rem; color: var(--muted); }
.journey__steps li:not(.is-on) p { display: none; }
.journey__map svg { width: 100%; height: auto; max-height: 76vh; overflow: visible; }
.map__label { fill: var(--muted); font-family: var(--display); font-size: 22px; font-weight: 700; }
@media (max-width: 900px) { .journey__inner { grid-template-columns: 1fr; padding-top: 6rem; } .journey__map { order: -1; } .journey__map svg { max-height: 40vh; } }

/* ============ Quiz ============ */
.quiz { background: var(--paper); color: var(--ink); }
.quiz .lead { color: #4b5190; }
.quiz__inner { max-width: 62rem; }
.quiz__box { margin-top: 1rem; }
.quiz__progress { font-weight: 600; color: #5a62a8; }
.quiz__q { margin-top: 0.5rem; font-family: var(--display); font-weight: 800; font-size: clamp(1.8rem, 4vw, 3rem); line-height: 1.05; letter-spacing: -0.025em; }
.quiz__opts { margin-top: 1.8rem; display: grid; gap: 0.7rem; }
.quiz__opt { text-align: left; padding: 1.1rem 1.4rem; font-size: 1.15rem; font-weight: 500; border-radius: 14px 4px 14px 4px; background: #fff; border: 2px solid transparent; box-shadow: 0 1px 0 rgba(18, 21, 61, 0.08); transition: border-color 0.2s, translate 0.2s, background 0.2s; }
.quiz__opt:hover { border-color: var(--ink); translate: 6px 0; }
.quiz__opt:focus-visible { outline-color: var(--ink); }
.quiz__result { display: grid; grid-template-columns: minmax(0, 0.9fr) minmax(0, 1fr); gap: clamp(1.5rem, 4vw, 3rem); align-items: center; }
.quiz__img { aspect-ratio: 4 / 5; border-radius: 40px 8px 40px 8px; }
.quiz__name { font-family: var(--display); font-weight: 800; font-size: clamp(2.2rem, 5vw, 4rem); line-height: 1; letter-spacing: -0.03em; margin-top: 0.3rem; }
.quiz__sci { font-style: italic; color: #5a62a8; margin-top: 0.3rem; }
.quiz__fact { margin-top: 1rem; max-width: 30rem; }
.quiz__actions { margin-top: 1.5rem; display: flex; gap: 0.6rem; flex-wrap: wrap; }
.quiz .btn--ghost { border-color: var(--ink); color: var(--ink); }
.quiz .btn--ghost:hover { background: rgba(18, 21, 61, 0.08); }
@media (max-width: 760px) { .quiz__result { grid-template-columns: 1fr; } .quiz__img { aspect-ratio: 4 / 3; } }

/* ============ Protect ============ */
.protect { background: linear-gradient(180deg, #0b1a3a 0%, var(--indigo-900) 100%); }
.bigstats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2rem; padding-block: 2rem; border-block: 1px solid var(--line); }
.bigstats__n { font-family: var(--display); font-weight: 800; font-size: clamp(2.6rem, 6vw, 5rem); line-height: 1; letter-spacing: -0.04em; color: var(--peach); font-variant-numeric: tabular-nums; }
.bigstats p:last-child { margin-top: 0.5rem; color: var(--muted); max-width: 17rem; }
.protect__cols { margin-top: clamp(2.5rem, 5vw, 4.5rem); display: grid; grid-template-columns: 1fr 1.3fr; gap: clamp(2rem, 5vw, 5rem); }
.risk { display: grid; gap: 0.1rem; margin-bottom: 1rem; }
.risk li { display: grid; grid-template-columns: 1rem 1fr auto; gap: 0.8rem; align-items: center; padding: 0.7rem 0; border-bottom: 1px solid var(--line); }
.risk li span:last-child { color: var(--muted); font-size: 0.9rem; }
.risk__dot { width: 0.8rem; height: 0.8rem; border-radius: 50%; }
.actions { display: grid; grid-template-columns: 1fr 1fr; gap: 1.6rem 2rem; }
.actions h4 { font-family: var(--display); font-size: 1.15rem; font-weight: 700; }
.actions p { margin-top: 0.3rem; color: var(--muted); font-size: 0.97rem; }
@media (max-width: 860px) { .bigstats, .protect__cols, .actions { grid-template-columns: 1fr; } }

/* ============ Footer ============ */
.footer { background: var(--indigo-950); padding-block: 4rem 2rem; }
.footer__grid { display: grid; grid-template-columns: 1.1fr 1.4fr auto; gap: 2.5rem; align-items: start; }
.footer__tag { margin-top: 0.8rem; color: var(--muted); max-width: 18rem; }
.news label { font-family: var(--display); font-weight: 700; font-size: 1.25rem; }
.news__row { margin-top: 0.8rem; display: flex; gap: 0.6rem; }
.news__row input { flex: 1; min-width: 0; padding: 0.8rem 1.1rem; border-radius: 999px; border: 1.5px solid var(--line); background: rgba(255, 255, 255, 0.04); outline: none; }
.news__row input:focus { border-color: var(--peach); }
.news__row input[aria-invalid='true'] { border-color: #ff6b6b; }
.news__msg { min-height: 1.5rem; margin-top: 0.6rem; font-size: 0.9rem; }
.news__msg.done { color: #7be0a5; }
.news__msg.error { color: #ff9b9b; }
.footer__links { display: grid; gap: 0.5rem; }
.footer__links a { text-decoration: none; color: var(--muted); }
.footer__links a:hover { color: var(--peach); }
.footer__credit { margin-top: 3rem; padding-top: 1.5rem; border-top: 1px solid var(--line); font-size: 0.85rem; color: var(--muted); max-width: 62rem; }
@media (max-width: 860px) { .footer__grid { grid-template-columns: 1fr; } }

/* ============ Reduced motion ============ */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; }
  .hero__line > span { transform: none; }
  .hero__sub, .hero__actions { opacity: 1; transform: none; }
  .hero__hint { opacity: 1; }
}
`,

  "src/components/BirdCard.jsx": `import { useRef } from 'react';
import gsap from 'gsap';
import BirdImage from './BirdImage.jsx';
import { STATUS, catLabel, soundFor } from '../data/birds.js';
import { chirp } from '../lib/sound.js';

export default function BirdCard({ bird, index, onOpen }) {
  const ref = useRef(null);
  const tall = index % 7 === 0 || index % 7 === 4;
  const status = STATUS[bird.status];

  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    gsap.to(ref.current, { rotateY: px * 9, rotateX: -py * 9, duration: 0.5, ease: 'power3.out', transformPerspective: 900 });
    gsap.to(ref.current.querySelector('.bimg'), { x: -px * 14, y: -py * 14, duration: 0.6, ease: 'power3.out' });
  };
  const onLeave = () => {
    gsap.to(ref.current, { rotateY: 0, rotateX: 0, duration: 0.8, ease: 'elastic.out(1, 0.6)' });
    gsap.to(ref.current.querySelector('.bimg'), { x: 0, y: 0, duration: 0.8, ease: 'power3.out' });
  };

  return (
    <article
      ref={ref}
      className={\`card \${tall ? 'card--tall' : ''}\`}
      style={{ '--accent': bird.accent }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      onPointerEnter={() => chirp(soundFor(bird))}
    >
      <BirdImage bird={bird} className="card__img" />
      <div className="card__shade" />
      <div className="card__body">
        <span className="card__cat">{catLabel(bird.cat)}</span>
        <h3 className="card__name">
          <button onClick={() => onOpen(bird.id)} data-cursor>
            {bird.name}
          </button>
        </h3>
        <p className="card__sci">{bird.sci}</p>
        <p className="card__trait">{bird.trait}</p>
      </div>
      <span className="card__status" style={{ '--c': status.color }} title={status.label}>
        {bird.status}
      </span>
    </article>
  );
}
`,

  "src/components/BirdImage.jsx": `import { useState } from 'react';
import { useBirdImage } from '../lib/wiki.js';

export function FeatherMark() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <path d="M8 36c10-2 16-8 24-20 8 12 14 18 24 20-10 2-16 6-24 14C24 42 18 38 8 36z" fill="currentColor" />
    </svg>
  );
}

// Shows a real photograph (loaded from Wikipedia) with a graceful fallback.
export default function BirdImage({ bird, className = '', eager = false }) {
  const data = useBirdImage(bird.wiki);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const src = data?.src && !failed ? data.src : null;
  return (
    <div className={\`bimg \${loaded ? 'is-loaded' : ''} \${className}\`} style={{ '--accent': bird.accent }}>
      <div className="bimg__fallback" aria-hidden="true">
        <FeatherMark />
      </div>
      {src && (
        <img
          src={src}
          alt={\`\${bird.name} (\${bird.sci})\`}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}
`,

  "src/components/BirdModal.jsx": `import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import BirdImage from './BirdImage.jsx';
import { useBirdImage } from '../lib/wiki.js';
import { BIRDS, STATUS, catLabel, soundFor } from '../data/birds.js';
import { chirp } from '../lib/sound.js';

export default function BirdModal({ id, onClose, onNav }) {
  const root = useRef(null);
  const idx = BIRDS.findIndex((b) => b.id === id);
  const bird = BIRDS[idx];
  const img = useBirdImage(bird.wiki);
  const st = STATUS[bird.status];

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNav(1);
      if (e.key === 'ArrowLeft') onNav(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose, onNav]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo('.modal__panel', { opacity: 0, y: 40, scale: 0.97 }, { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: 'power3.out' });
    }, root);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    gsap.fromTo('.modal__swap', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.05, ease: 'power2.out' });
  }, [id]);

  useEffect(() => {
    root.current?.querySelector('.modal__close')?.focus();
  }, []);

  return (
    <div className="modal" ref={root} role="dialog" aria-modal="true" aria-label={bird.name} style={{ '--accent': bird.accent }}>
      <div className="modal__backdrop" onClick={onClose} />
      <div className="modal__panel">
        <button className="modal__close icon-btn" onClick={onClose} aria-label="Close">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        </button>
        <div className="modal__media">
          <BirdImage bird={bird} className="modal__img" eager />
          <p className="modal__credit">
            Photo via{' '}
            <a href={img?.page || \`https://en.wikipedia.org/wiki/\${encodeURIComponent(bird.wiki.replace(/ /g, '_'))}\`} target="_blank" rel="noreferrer">
              Wikipedia
            </a>{' '}
            (open licence, see page for author)
          </p>
        </div>
        <div className="modal__info">
          <p className="modal__cat modal__swap">{catLabel(bird.cat)} from {bird.region}</p>
          <h2 className="modal__name modal__swap">{bird.name}</h2>
          <p className="modal__sci modal__swap">{bird.sci}</p>
          <p className="modal__fact modal__swap">{bird.fact}</p>
          <dl className="stats modal__swap">
            <div><dt>{bird.spanLabel}</dt><dd>{bird.span}</dd></div>
            <div><dt>Weight</dt><dd>{bird.weight}</dd></div>
            <div><dt>Lifespan</dt><dd>{bird.lifespan}</dd></div>
          </dl>
          <div className="status modal__swap">
            <p>
              Conservation status: <strong style={{ color: st.color }}>{st.label}</strong>
            </p>
            <div className="status__scale" aria-hidden="true">
              {Object.entries(STATUS).map(([k, s]) => (
                <span key={k} className={k === bird.status ? 'on' : ''} style={{ '--c': s.color }}>{k}</span>
              ))}
            </div>
          </div>
          <div className="modal__actions modal__swap">
            <button className="btn btn--primary" onClick={() => chirp(soundFor(bird), true)}>Hear a call</button>
            <button className="btn btn--ghost" onClick={() => onNav(-1)} aria-label="Previous bird">Previous</button>
            <button className="btn btn--ghost" onClick={() => onNav(1)} aria-label="Next bird">Next</button>
          </div>
          <p className="modal__note modal__swap">Calls are synthesised in your browser as a stylised impression, not recordings.</p>
        </div>
      </div>
    </div>
  );
}
`,

  "src/components/Conservation.jsx": `import { useEffect, useRef } from 'react';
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
`,

  "src/components/Cursor.jsx": `import { useEffect, useRef } from 'react';
import gsap from 'gsap';

// A soft ring that follows the pointer on devices with a mouse.
export default function Cursor() {
  const ring = useRef(null);
  const dot = useRef(null);

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return undefined;
    document.documentElement.classList.add('has-cursor');
    const rx = gsap.quickTo(ring.current, 'x', { duration: 0.45, ease: 'power3' });
    const ry = gsap.quickTo(ring.current, 'y', { duration: 0.45, ease: 'power3' });
    const dx = gsap.quickTo(dot.current, 'x', { duration: 0.1 });
    const dy = gsap.quickTo(dot.current, 'y', { duration: 0.1 });
    const move = (e) => {
      rx(e.clientX); ry(e.clientY); dx(e.clientX); dy(e.clientY);
      const hot = e.target.closest?.('a, button, input, [data-cursor]');
      ring.current.classList.toggle('is-hot', !!hot);
    };
    const down = () => ring.current.classList.add('is-down');
    const up = () => ring.current.classList.remove('is-down');
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    return () => {
      document.documentElement.classList.remove('has-cursor');
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
    };
  }, []);

  return (
    <>
      <div className="cursor-ring" ref={ring} aria-hidden="true" />
      <div className="cursor-dot" ref={dot} aria-hidden="true" />
    </>
  );
}
`,

  "src/components/Explorer.jsx": `import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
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
                className={\`chip \${cat === c.id ? 'is-on' : ''}\`}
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
`,

  "src/components/Footer.jsx": `import { useState } from 'react';
import { FeatherMark } from './BirdImage.jsx';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState('idle');

  const submit = (e) => {
    e.preventDefault();
    if (!/^\\S+@\\S+\\.\\S+$/.test(email)) {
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
          <p className={\`news__msg \${state}\`} role="status">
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
`,

  "src/components/Habitats.jsx": `import { useLayoutEffect, useRef } from 'react';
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
          end: () => \`+=\${distance()}\`,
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
                <figure key={id} className={\`hab__photo hab__photo--\${k} hab__float\`}>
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
`,

  "src/components/Header.jsx": `import { useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FeatherMark } from './BirdImage.jsx';
import { isMuted, setMuted, chirp } from '../lib/sound.js';

const LINKS = [
  { href: '#explore', label: 'Explore' },
  { href: '#anatomy', label: 'Meet in 3D' },
  { href: '#habitats', label: 'Habitats' },
  { href: '#journey', label: 'Migration' },
  { href: '#quiz', label: 'Quiz' },
  { href: '#protect', label: 'Protect' },
];

export default function Header() {
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [muted, setMute] = useState(isMuted());
  const bar = useRef(null);
  const lastY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(y > 120 && y > lastY.current + 4 && !open);
      if (y < lastY.current - 4) setHidden(false);
      lastY.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => bar.current && (bar.current.style.transform = \`scaleX(\${self.progress})\`),
    });
    return () => {
      window.removeEventListener('scroll', onScroll);
      st.kill();
    };
  }, [open]);

  const go = (e, href) => {
    e.preventDefault();
    setOpen(false);
    const el = document.querySelector(href);
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: y, behavior: 'smooth' });
  };

  return (
    <header className={\`site-header \${hidden ? 'is-hidden' : ''} \${open ? 'is-open' : ''}\`}>
      <div className="progress" ref={bar} aria-hidden="true" />
      <a className="brand" href="#top" onClick={(e) => go(e, '#top')} aria-label="Avian, back to top">
        <FeatherMark />
        <span>Avian</span>
      </a>
      <nav className="nav" aria-label="Main">
        {LINKS.map((l) => (
          <a key={l.href} href={l.href} onClick={(e) => go(e, l.href)}>
            {l.label}
          </a>
        ))}
      </nav>
      <div className="header-tools">
        <button
          className="icon-btn"
          aria-pressed={!muted}
          aria-label={muted ? 'Turn bird sounds on' : 'Turn bird sounds off'}
          title={muted ? 'Sounds are off' : 'Sounds are on'}
          onClick={() => {
            const next = !muted;
            setMute(next);
            setMuted(next);
            if (!next) chirp('trill', true);
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />
            {muted ? (
              <path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            ) : (
              <path d="M16 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
            )}
          </svg>
        </button>
        <button className="icon-btn burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <span /><span />
        </button>
      </div>
    </header>
  );
}
`,

  "src/components/Hero.jsx": `import { useEffect, useRef } from 'react';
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
`,

  "src/components/Journey.jsx": `import { useEffect, useRef, useState } from 'react';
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
      markRef.current.setAttribute('transform', \`translate(\${a.x} \${a.y}) rotate(\${ang})\`);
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
`,

  "src/components/Preloader.jsx": `import { useEffect, useRef, useState } from 'react';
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
          if (bar.current) bar.current.style.transform = \`scaleX(\${progress.v})\`;
          setCount(Math.round(progress.v * 100));
        },
      });
    };
    const finish = () => {
      if (finished) return;
      finished = true;
      gsap.to(progress, { v: 1, duration: 0.3, onUpdate: () => bar.current && (bar.current.style.transform = \`scaleX(\${progress.v})\`) });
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
`,

  "src/components/Quiz.jsx": `import { useRef, useState } from 'react';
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
`,

  "src/components/Viewer3D.jsx": `import { useEffect, useRef, useState } from 'react';
import { createViewer } from '../three/viewer.js';
import { PRESETS } from '../three/birdModel.js';
import { chirp } from '../lib/sound.js';

const PARTS = [
  { id: 'beak', label: 'Beak', text: 'A bird\\'s toolkit. Its shape tells you what it eats: hooked for tearing, dagger-like for fishing, broad for cracking seeds. It is a light keratin sheath over bone.' },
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
                className={\`swatch \${species.id === p.id ? 'is-on' : ''}\`}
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
              <button key={p.id} className={\`chip \${part === p.id ? 'is-on' : ''}\`} onClick={() => choosePart(p.id)}>
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="anatomy__stage" ref={stage}>
          <canvas ref={canvas} aria-label={\`Interactive 3D model of a \${species.name}\`} role="img" />
          {!supported && <p className="stage__fallback">Your browser could not start WebGL, so the 3D bird is unavailable.</p>}
          {PARTS.map((p) => (
            <button
              key={p.id}
              ref={(el) => (dots.current[p.id] = el)}
              className={\`hotspot \${part === p.id ? 'is-on' : ''}\`}
              onClick={() => choosePart(p.id)}
              aria-label={\`Learn about the \${p.label.toLowerCase()}\`}
            >
              <span>{p.label}</span>
            </button>
          ))}
          <div className="stage__tools">
            <button
              className={\`chip \${flap ? 'is-on' : ''}\`}
              aria-pressed={flap}
              onClick={() => { setFlap(!flap); viewer.current?.setFlapping(!flap); }}
            >
              Flap wings
            </button>
            <button
              className={\`chip \${spin ? 'is-on' : ''}\`}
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
`,

  "src/data/birds.js": `// Bird catalogue. Photographs are loaded at runtime from the Wikipedia REST API
// using the \`wiki\` page title, so every image is a real, openly licensed photo.

export const CATEGORIES = [
  { id: 'all', label: 'All birds', sound: 'trill' },
  { id: 'raptors', label: 'Raptors', blurb: 'Hunters of the open sky', sound: 'screech' },
  { id: 'tropical', label: 'Tropical', blurb: 'Colour from the canopy', sound: 'squawk' },
  { id: 'water', label: 'Water and coast', blurb: 'Divers, waders and wanderers', sound: 'trill' },
  { id: 'night', label: 'Night hunters', blurb: 'Silent wings after dark', sound: 'hoot' },
  { id: 'small', label: 'Small and sharp', blurb: 'Tiny bodies, huge personalities', sound: 'trill' },
  { id: 'flightless', label: 'Flightless', blurb: 'Built for land and sea', sound: 'honk' },
];

export const STATUS = {
  LC: { label: 'Least concern', color: '#5fd38d', step: 0 },
  NT: { label: 'Near threatened', color: '#f2c14e', step: 1 },
  VU: { label: 'Vulnerable', color: '#ff9248', step: 2 },
  EN: { label: 'Endangered', color: '#ff5d5d', step: 3 },
  CR: { label: 'Critically endangered', color: '#d6336c', step: 4 },
};

export const BIRDS = [
  {
    id: 'bald-eagle', name: 'Bald eagle', sci: 'Haliaeetus leucocephalus', cat: 'raptors',
    wiki: 'Bald eagle', habitat: 'skies', region: 'North America', accent: '#f2b632',
    spanLabel: 'Wingspan', span: '1.8 to 2.3 m', weight: '3 to 6.3 kg', lifespan: '20+ years', status: 'LC',
    trait: 'Builds nests that can weigh over a tonne',
    fact: 'Its nest is the largest of any North American bird. Pairs reuse it for decades, adding sticks every year until it can weigh more than a tonne.',
  },
  {
    id: 'peregrine', name: 'Peregrine falcon', sci: 'Falco peregrinus', cat: 'raptors',
    wiki: 'Peregrine falcon', habitat: 'skies', region: 'Every continent but Antarctica', accent: '#7aa2c9',
    spanLabel: 'Wingspan', span: '74 to 120 cm', weight: '0.3 to 1.5 kg', lifespan: 'About 15 years', status: 'LC',
    trait: 'Fastest animal on Earth',
    fact: 'In a hunting stoop the peregrine can pass 320 km/h (200 mph), making it the fastest animal ever measured.',
  },
  {
    id: 'harpy-eagle', name: 'Harpy eagle', sci: 'Harpia harpyja', cat: 'raptors',
    wiki: 'Harpy eagle', habitat: 'rainforest', region: 'Central and South America', accent: '#9aa5b1',
    spanLabel: 'Wingspan', span: '1.8 to 2.0 m', weight: '4 to 9 kg', lifespan: 'About 25 to 35 years', status: 'NT',
    trait: 'Talons as long as a grizzly bear\\'s claws',
    fact: 'Its rear talons can reach about 13 cm, comparable to a grizzly bear\\'s claws, strong enough to lift sloths and monkeys out of the canopy.',
  },
  {
    id: 'scarlet-macaw', name: 'Scarlet macaw', sci: 'Ara macao', cat: 'tropical',
    wiki: 'Scarlet macaw', habitat: 'rainforest', region: 'Central and South America', accent: '#ff4b3a',
    spanLabel: 'Length', span: 'About 85 cm', weight: 'About 1 kg', lifespan: '40 to 50 years', status: 'LC',
    trait: 'Pairs stay together for life',
    fact: 'Scarlet macaws form lifelong pairs and gather in noisy groups at riverbank clay licks, where the soil helps them cope with toxins in their diet.',
  },
  {
    id: 'toco-toucan', name: 'Toco toucan', sci: 'Ramphastos toco', cat: 'tropical',
    wiki: 'Toco toucan', habitat: 'rainforest', region: 'South America', accent: '#ff8a1f',
    spanLabel: 'Bill', span: 'About 20 cm', weight: '0.5 to 0.9 kg', lifespan: 'About 20 years', status: 'LC',
    trait: 'A bill that works as a radiator',
    fact: 'That huge bill is light and honeycombed with bone, and it is rich in blood vessels. Researchers found it helps the toucan shed excess body heat.',
  },
  {
    id: 'indian-peafowl', name: 'Indian peafowl', sci: 'Pavo cristatus', cat: 'tropical',
    wiki: 'Indian peafowl', habitat: 'grassland', region: 'South Asia', accent: '#1fa7b8',
    spanLabel: 'Train', span: 'Up to 1.5 m', weight: '4 to 6 kg', lifespan: 'About 20 years', status: 'LC',
    trait: 'Colour made by structure, not pigment',
    fact: 'The famous train is made of elongated upper-tail feathers. Its shimmering blues and greens come from microscopic structures that bend light.',
  },
  {
    id: 'quetzal', name: 'Resplendent quetzal', sci: 'Pharomachrus mocinno', cat: 'tropical',
    wiki: 'Resplendent quetzal', habitat: 'rainforest', region: 'Central American cloud forests', accent: '#3ecf8e',
    spanLabel: 'Tail streamers', span: 'Up to 1 m', weight: 'About 210 g', lifespan: 'Up to about 20 years', status: 'NT',
    trait: 'Sacred to the Maya and Aztecs',
    fact: 'Its metre-long tail feathers were reserved for rulers and priests in ancient Mesoamerica. Today the quetzal is the national bird of Guatemala.',
  },
  {
    id: 'flamingo', name: 'Greater flamingo', sci: 'Phoenicopterus roseus', cat: 'water',
    wiki: 'Greater flamingo', habitat: 'wetland', region: 'Africa, southern Europe and Asia', accent: '#ff7fa1',
    spanLabel: 'Height', span: '1.1 to 1.5 m', weight: '2 to 4 kg', lifespan: '20 to 30 years', status: 'LC',
    trait: 'Pink from what it eats',
    fact: 'Flamingo chicks hatch grey. Their pink comes from carotenoid pigments in the algae and tiny crustaceans they filter from shallow water.',
  },
  {
    id: 'puffin', name: 'Atlantic puffin', sci: 'Fratercula arctica', cat: 'water',
    wiki: 'Atlantic puffin', habitat: 'wetland', region: 'North Atlantic coasts', accent: '#ff7a2f',
    spanLabel: 'Wingspan', span: '47 to 63 cm', weight: 'About 0.4 kg', lifespan: '20+ years', status: 'VU',
    trait: 'Carries a dozen fish crosswise',
    fact: 'A puffin can hold more than a dozen small fish crosswise in its beak at once. Its bright outer beak plates are shed after the breeding season.',
  },
  {
    id: 'kingfisher', name: 'Common kingfisher', sci: 'Alcedo atthis', cat: 'water',
    wiki: 'Common kingfisher', habitat: 'wetland', region: 'Europe, Asia and North Africa', accent: '#22b8e8',
    spanLabel: 'Wingspan', span: 'About 25 cm', weight: 'About 35 g', lifespan: '1 to 3 years', status: 'LC',
    trait: 'Its beak shaped a bullet train',
    fact: 'It dives headfirst for fish with barely a splash. The shape of its beak inspired the nose of Japan\\'s Shinkansen bullet train.',
  },
  {
    id: 'arctic-tern', name: 'Arctic tern', sci: 'Sterna paradisaea', cat: 'water',
    wiki: 'Arctic tern', habitat: 'polar', region: 'Arctic breeding, Antarctic wintering', accent: '#ff5a5f',
    spanLabel: 'Wingspan', span: '76 to 85 cm', weight: 'About 100 g', lifespan: 'About 30 years', status: 'LC',
    trait: 'Migrates about 70,000 km a year',
    fact: 'It flies from the Arctic to the Antarctic and back every year, chasing summer. Over a lifetime that adds up to roughly three round trips to the Moon.',
  },
  {
    id: 'snowy-owl', name: 'Snowy owl', sci: 'Bubo scandiacus', cat: 'night',
    wiki: 'Snowy owl', habitat: 'polar', region: 'Arctic tundra', accent: '#e8eef7',
    spanLabel: 'Wingspan', span: '1.3 to 1.6 m', weight: '1.6 to 3 kg', lifespan: 'About 10 years in the wild', status: 'VU',
    trait: 'An owl that hunts in daylight',
    fact: 'Unlike most owls, the snowy owl hunts by day, which suits an Arctic summer where the sun barely sets.',
  },
  {
    id: 'barn-owl', name: 'Barn owl', sci: 'Tyto alba', cat: 'night',
    wiki: 'Barn owl', habitat: 'skies', region: 'Every continent but Antarctica', accent: '#e9c98f',
    spanLabel: 'Wingspan', span: '80 to 95 cm', weight: '0.3 to 0.7 kg', lifespan: '2 to 4 years on average', status: 'LC',
    trait: 'Hunts by sound alone',
    fact: 'Its ear openings sit at different heights on its skull, so it can pinpoint a mouse by sound alone, even in complete darkness.',
  },
  {
    id: 'hummingbird', name: 'Ruby-throated hummingbird', sci: 'Archilochus colubris', cat: 'small',
    wiki: 'Ruby-throated hummingbird', habitat: 'grassland', region: 'North and Central America', accent: '#e8344f',
    spanLabel: 'Wingspan', span: '8 to 11 cm', weight: 'About 3 g', lifespan: '3 to 5 years', status: 'LC',
    trait: 'Wings beat about 50 times a second',
    fact: 'Its wings beat roughly 50 times per second. It can hover, and fly backwards, and some cross the Gulf of Mexico non-stop on migration.',
  },
  {
    id: 'blue-jay', name: 'Blue jay', sci: 'Cyanocitta cristata', cat: 'small',
    wiki: 'Blue jay', habitat: 'grassland', region: 'Eastern North America', accent: '#3b7bff',
    spanLabel: 'Wingspan', span: '34 to 43 cm', weight: '70 to 100 g', lifespan: 'About 7 years', status: 'LC',
    trait: 'Mimics hawk calls',
    fact: 'Blue jays imitate the calls of hawks and cache thousands of acorns, which helps oak forests spread.',
  },
  {
    id: 'emperor-penguin', name: 'Emperor penguin', sci: 'Aptenodytes forsteri', cat: 'flightless',
    wiki: 'Emperor penguin', habitat: 'polar', region: 'Antarctica', accent: '#ffd36b',
    spanLabel: 'Height', span: '1.1 to 1.2 m', weight: '22 to 45 kg', lifespan: '15 to 20 years', status: 'NT',
    trait: 'Dives deeper than 500 m',
    fact: 'Males balance a single egg on their feet through the Antarctic winter, fasting for about two months while the females feed at sea.',
  },
  {
    id: 'ostrich', name: 'Common ostrich', sci: 'Struthio camelus', cat: 'flightless',
    wiki: 'Common ostrich', habitat: 'grassland', region: 'Africa', accent: '#c98b5b',
    spanLabel: 'Height', span: '1.8 to 2.7 m', weight: '90 to 150 kg', lifespan: '30 to 40 years', status: 'LC',
    trait: 'Sprints at about 70 km/h',
    fact: 'The largest living bird has eyes about 5 cm across, bigger than its brain, and it can sprint at around 70 km/h.',
  },
];

export const HABITATS = [
  {
    id: 'skies', name: 'Open skies and cliffs', tone: '#2a4a8a', tone2: '#7fb3ff',
    text: 'Thermals, updrafts and cliff ledges. Birds here trade flapping for gliding, and sharp eyesight for survival.',
    species: ['bald-eagle', 'peregrine', 'barn-owl'],
  },
  {
    id: 'rainforest', name: 'Rainforest canopy', tone: '#0f5d4a', tone2: '#5be3a5',
    text: 'Dense, humid and loud. Colour and sound do the work that distance cannot, and every layer has its specialists.',
    species: ['harpy-eagle', 'scarlet-macaw', 'quetzal'],
  },
  {
    id: 'wetland', name: 'Wetlands and coasts', tone: '#0b5d78', tone2: '#59d3ee',
    text: 'Shallows, estuaries and sea cliffs where fish, shrimp and algae turn into feathers, pink ones included.',
    species: ['flamingo', 'kingfisher', 'puffin'],
  },
  {
    id: 'polar', name: 'Polar extremes', tone: '#2d3a6e', tone2: '#c8d6ff',
    text: 'Ice, wind and months of unbroken light or dark. Only the most efficient bodies, and longest journeys, succeed.',
    species: ['emperor-penguin', 'snowy-owl', 'arctic-tern'],
  },
  {
    id: 'grassland', name: 'Savanna, scrub and gardens', tone: '#7a3b1e', tone2: '#ffb47a',
    text: 'Open ground and backyard edges. Speed, display and sharp wits are the strategies that pay off here.',
    species: ['ostrich', 'indian-peafowl', 'hummingbird'],
  },
];

export const byId = (id) => BIRDS.find((b) => b.id === id);
export const catLabel = (id) => CATEGORIES.find((c) => c.id === id)?.label ?? id;
export const soundFor = (bird) => CATEGORIES.find((c) => c.id === bird.cat)?.sound ?? 'trill';
`,

  "src/lib/sound.js": `// Tiny Web Audio synth. No audio files, just short stylised bird-like calls.
let ctx = null;
let master = null;
let muted = true; // ambient sounds (hover, clicks) are opt-in; explicit buttons always play

export function setMuted(value) {
  muted = value;
}
export const isMuted = () => muted;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.6;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function note(c, { t, f0, f1 = f0, dur = 0.15, type = 'sine', vol = 0.2, vib = 0, vibRate = 30, filter }) {
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(f0, t);
  osc.frequency.exponentialRampToValueAtTime(Math.max(f1, 20), t + dur);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.025, dur / 3));
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

  if (vib) {
    const lfo = c.createOscillator();
    const lfoGain = c.createGain();
    lfo.frequency.value = vibRate;
    lfoGain.gain.value = vib;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    lfo.start(t);
    lfo.stop(t + dur + 0.05);
  }
  if (filter) {
    const f = c.createBiquadFilter();
    f.type = filter.type;
    f.frequency.value = filter.f;
    f.Q.value = filter.q ?? 1;
    osc.connect(f);
    f.connect(gain);
  } else {
    osc.connect(gain);
  }
  gain.connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

const PATTERNS = {
  screech: (c, t) => {
    note(c, { t, f0: 3600, f1: 2100, dur: 0.85, type: 'sawtooth', vol: 0.09, vib: 140, vibRate: 40, filter: { type: 'bandpass', f: 3000, q: 2 } });
    note(c, { t: t + 1.0, f0: 3300, f1: 1900, dur: 0.6, type: 'sawtooth', vol: 0.07, vib: 120, vibRate: 36, filter: { type: 'bandpass', f: 2800, q: 2 } });
  },
  squawk: (c, t) => {
    [0, 0.34, 0.62].forEach((d, i) =>
      note(c, { t: t + d, f0: 900 + i * 120, f1: 1500 - i * 200, dur: 0.22, type: 'square', vol: 0.08, vib: 60, vibRate: 25, filter: { type: 'lowpass', f: 2400 } })
    );
  },
  trill: (c, t) => {
    for (let i = 0; i < 9; i++) {
      const base = 3000 + (i % 3) * 500 + Math.random() * 300;
      note(c, { t: t + i * 0.085, f0: base, f1: base + 900, dur: 0.07, vol: 0.13 });
    }
    note(c, { t: t + 0.95, f0: 4600, f1: 3000, dur: 0.18, vol: 0.12 });
  },
  hoot: (c, t) => {
    [0, 0.5, 1.15].forEach((d, i) =>
      note(c, { t: t + d, f0: 420, f1: i === 2 ? 300 : 380, dur: i === 2 ? 0.7 : 0.32, vol: 0.28, vib: 6, vibRate: 5 })
    );
  },
  honk: (c, t) => {
    [0, 0.42].forEach((d) =>
      note(c, { t: t + d, f0: 340, f1: 230, dur: 0.34, type: 'sawtooth', vol: 0.11, filter: { type: 'lowpass', f: 900 } })
    );
  },
};

export function chirp(kind = 'trill', force = false) {
  if (muted && !force) return;
  const c = ensure();
  if (!c) return;
  (PATTERNS[kind] || PATTERNS.trill)(c, c.currentTime + 0.02);
}
`,

  "src/lib/wiki.js": `import { useEffect, useState } from 'react';

// Real photographs come from the Wikipedia REST API (openly licensed, CORS enabled).
// Results are cached in memory and sessionStorage so each species is fetched once.
const memory = new Map();
const STEPS = [320, 640, 800, 1024, 1280]; // thumbnail widths Wikimedia serves

function pickSize(info) {
  const thumb = info.thumbnail;
  const orig = info.originalimage;
  if (!thumb && !orig) return null;
  const width = orig?.width || (thumb ? thumb.width * 3 : 640);
  const target = [...STEPS].reverse().find((s) => s <= Math.min(width, 1280)) || 320;
  if (thumb?.source && /\\/\\d+px-/.test(thumb.source)) {
    return thumb.source.replace(/\\/\\d+px-/, \`/\${target}px-\`);
  }
  return orig?.source || thumb?.source || null;
}

export function loadBirdImage(title) {
  if (memory.has(title)) return memory.get(title);
  const key = \`avian:img:\${title}\`;
  let cached = null;
  try {
    cached = JSON.parse(sessionStorage.getItem(key));
  } catch {
    /* ignore */
  }
  const fallbackPage = \`https://en.wikipedia.org/wiki/\${encodeURIComponent(title.replace(/ /g, '_'))}\`;
  const promise = cached
    ? Promise.resolve(cached)
    : fetch(\`https://en.wikipedia.org/api/rest_v1/page/summary/\${encodeURIComponent(title.replace(/ /g, '_'))}\`)
        .then((r) => {
          if (!r.ok) throw new Error(\`HTTP \${r.status}\`);
          return r.json();
        })
        .then((info) => {
          const out = { src: pickSize(info), page: info.content_urls?.desktop?.page || fallbackPage };
          try {
            sessionStorage.setItem(key, JSON.stringify(out));
          } catch {
            /* ignore */
          }
          return out;
        })
        .catch(() => ({ src: null, page: fallbackPage }));
  memory.set(title, promise);
  return promise;
}

export function useBirdImage(title) {
  const [data, setData] = useState(null);
  useEffect(() => {
    let alive = true;
    loadBirdImage(title).then((d) => alive && setData(d));
    return () => {
      alive = false;
    };
  }, [title]);
  return data;
}
`,

  "src/three/birdModel.js": `import * as THREE from 'three';
import gsap from 'gsap';

// A stylised, procedurally built bird that can morph between species presets.
// Palette keys: back, belly, head, wing, tip, tail, beak, eye, leg
// Shape keys: beakL, beakW, beakH, headS, tailL, wingS, bodyS, neck, legL

export const PRESETS = [
  {
    id: 'eagle', name: 'Bald eagle', sci: 'Haliaeetus leucocephalus', sound: 'screech',
    note: 'Broad wings with finger-like tip feathers cut turbulence, so an eagle can soar for hours on rising air.',
    palette: { back: '#4a2f1d', belly: '#5a3a24', head: '#f6f3ec', wing: '#3d2717', tip: '#2a190e', tail: '#f6f3ec', beak: '#f2b632', eye: '#f7d54a', leg: '#f2b632' },
    shape: { beakL: 0.95, beakW: 1.25, beakH: 1.35, headS: 1.0, tailL: 0.85, wingS: 1.3, bodyS: 1.05, neck: 0, legL: 0.9 },
  },
  {
    id: 'macaw', name: 'Scarlet macaw', sci: 'Ara macao', sound: 'squawk',
    note: 'A long tail steadies a heavy-bodied parrot in dense forest. The strong, curved bill doubles as a third foot for climbing.',
    palette: { back: '#d92b1c', belly: '#e83a22', head: '#e83a22', wing: '#f7c818', tip: '#1f63d6', tail: '#1f63d6', beak: '#f5eedc', eye: '#f8f6ee', leg: '#4b4b52' },
    shape: { beakL: 0.8, beakW: 1.4, beakH: 1.6, headS: 1.0, tailL: 1.9, wingS: 1.0, bodyS: 1.0, neck: 0, legL: 0.7 },
  },
  {
    id: 'kingfisher', name: 'Common kingfisher', sci: 'Alcedo atthis', sound: 'trill',
    note: 'A dagger-shaped bill and a compact body let it enter water headfirst with almost no splash.',
    palette: { back: '#13a8cf', belly: '#f48a25', head: '#1495bd', wing: '#1479a8', tip: '#0d5b86', tail: '#1479a8', beak: '#17181c', eye: '#101114', leg: '#e4572e' },
    shape: { beakL: 2.0, beakW: 0.8, beakH: 0.8, headS: 1.05, tailL: 0.4, wingS: 0.72, bodyS: 0.78, neck: 0, legL: 0.5 },
  },
  {
    id: 'flamingo', name: 'Greater flamingo', sci: 'Phoenicopterus roseus', sound: 'honk',
    note: 'Long legs and neck let it feed in deeper water. Black flight feathers are hidden until it opens its wings.',
    palette: { back: '#f58aa6', belly: '#f9a9bd', head: '#f9a9bd', wing: '#f58aa6', tip: '#25232c', tail: '#f58aa6', beak: '#fbe0d4', eye: '#25232c', leg: '#f58aa6' },
    shape: { beakL: 1.25, beakW: 1.0, beakH: 1.05, headS: 0.85, tailL: 0.55, wingS: 1.15, bodyS: 0.95, neck: 1.45, legL: 2.6 },
  },
  {
    id: 'owl', name: 'Snowy owl', sci: 'Bubo scandiacus', sound: 'hoot',
    note: 'Soft fringes on the flight feathers muffle the sound of flight, and a wide face dish funnels sound to the ears.',
    palette: { back: '#f3f1ed', belly: '#fcfbf8', head: '#fcfbf8', wing: '#e8e4dc', tip: '#62605d', tail: '#e8e4dc', beak: '#2d2c2e', eye: '#ffd23f', leg: '#ebe6dc' },
    shape: { beakL: 0.35, beakW: 0.75, beakH: 0.75, headS: 1.4, tailL: 0.6, wingS: 1.1, bodyS: 1.12, neck: 0, legL: 0.75 },
  },
  {
    id: 'toucan', name: 'Toco toucan', sci: 'Ramphastos toco', sound: 'squawk',
    note: 'The enormous bill is hollow and light. It reaches fruit on thin branches and helps the bird lose heat.',
    palette: { back: '#17171b', belly: '#fff8e3', head: '#17171b', wing: '#17171b', tip: '#0c0c0f', tail: '#17171b', beak: '#ff8a1f', eye: '#2aa8e0', leg: '#8fa3ad' },
    shape: { beakL: 2.3, beakW: 1.7, beakH: 1.8, headS: 1.0, tailL: 0.85, wingS: 0.78, bodyS: 0.95, neck: 0, legL: 0.65 },
  },
];

function wingShapes() {
  const s = new THREE.Shape();
  s.moveTo(0, 0.15); s.lineTo(0.9, 0.55); s.lineTo(2.2, 0.45); s.lineTo(3.1, 0.0);
  s.lineTo(2.5, -0.2); s.lineTo(2.7, -0.45); s.lineTo(2.0, -0.55); s.lineTo(1.6, -0.9);
  s.lineTo(0.9, -0.8); s.lineTo(0, -0.55); s.closePath();
  const t = new THREE.Shape();
  t.moveTo(1.95, 0.5); t.lineTo(2.2, 0.45); t.lineTo(3.1, 0.0); t.lineTo(2.5, -0.2);
  t.lineTo(2.7, -0.45); t.lineTo(2.0, -0.55); t.closePath();
  const a = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: false });
  const b = new THREE.ExtrudeGeometry(t, { depth: 0.07, bevelEnabled: false });
  a.rotateX(Math.PI / 2);
  b.rotateX(Math.PI / 2);
  b.translate(0, 0.02, 0);
  return [a, b];
}

function tailGeometry() {
  const s = new THREE.Shape();
  s.moveTo(-0.26, 0); s.lineTo(-0.75, -1.8); s.lineTo(-0.28, -1.55); s.lineTo(0, -2.0);
  s.lineTo(0.28, -1.55); s.lineTo(0.75, -1.8); s.lineTo(0.26, 0); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false });
  g.rotateX(Math.PI / 2);
  return g;
}

export function buildBird() {
  const root = new THREE.Group();
  const mats = {};
  const mk = (key, side = THREE.FrontSide) => {
    mats[key] = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.62, metalness: 0.02, flatShading: true, side });
    return mats[key];
  };
  ['back', 'belly', 'head', 'beak', 'eye', 'leg'].forEach((k) => mk(k));
  ['wing', 'tip', 'tail'].forEach((k) => mk(k, THREE.DoubleSide));
  const pupilMat = new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.3, flatShading: true });

  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 14), mats.back);
  const belly = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), mats.belly);
  root.add(body, belly);

  // head, eyes, beak
  const headG = new THREE.Group();
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12), mats.head);
  headG.add(head);
  [-1, 1].forEach((s) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), mats.eye);
    eye.position.set(0.26 * s, 0.1, 0.28);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), pupilMat);
    pupil.position.set(0.31 * s, 0.1, 0.32);
    headG.add(eye, pupil);
  });
  const beakGeo = new THREE.ConeGeometry(0.22, 1, 8);
  beakGeo.rotateX(Math.PI / 2);
  beakGeo.translate(0, 0, 0.5);
  const beak = new THREE.Mesh(beakGeo, mats.beak);
  beak.position.set(0, -0.06, 0.38);
  headG.add(beak);
  root.add(headG);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 1, 10).rotateX(Math.PI / 2), mats.head);
  root.add(neck);

  // wings
  const [wingGeo, tipGeo] = wingShapes();
  const wings = [-1, 1].map((side) => {
    const pivot = new THREE.Group();
    pivot.position.set(0.72 * side, 0.28, 0.15);
    pivot.add(new THREE.Mesh(wingGeo, mats.wing), new THREE.Mesh(tipGeo, mats.tip));
    root.add(pivot);
    return { pivot, side };
  });

  // tail
  const tail = new THREE.Mesh(tailGeometry(), mats.tail);
  tail.position.set(0, 0.06, -1.05);
  root.add(tail);

  // legs and feet
  const legs = [-1, 1].map((side) => {
    const g = new THREE.Group();
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1, 6), mats.leg);
    const foot = new THREE.Group();
    for (let i = -1; i <= 1; i++) {
      const toe = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.38, 5).rotateX(Math.PI / 2), mats.leg);
      toe.position.z = 0.19;
      toe.rotation.y = i * 0.45;
      const holder = new THREE.Group();
      holder.add(toe);
      holder.rotation.y = i * 0.5;
      foot.add(holder);
    }
    g.add(shin, foot);
    root.add(g);
    return { g, shin, foot, side };
  });

  // anchors for hotspot labels
  const mkAnchor = (parent, x, y, z) => {
    const o = new THREE.Object3D();
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  };
  const anchors = {
    beak: mkAnchor(beak, 0, 0, 0.75),
    eye: mkAnchor(headG, 0.34, 0.2, 0.3),
    wing: mkAnchor(wings[1].pivot, 1.9, 0.1, -0.1),
    tail: mkAnchor(tail, 0, 0, -1.5),
    talons: mkAnchor(legs[1].foot, 0, -0.05, 0.3),
  };

  // morphable state
  const state = { beakL: 1, beakW: 1, beakH: 1, headS: 1, tailL: 1, wingS: 1, bodyS: 1, neck: 0, legL: 1 };
  const up = new THREE.Vector3(0, 0, 1);
  const A = new THREE.Vector3();
  const B = new THREE.Vector3();
  const D = new THREE.Vector3();

  function applyState() {
    const s = state;
    const bs = s.bodyS;
    body.scale.set(0.85 * bs, 0.8 * bs, 1.3 * bs);
    belly.scale.set(0.74 * bs, 0.68 * bs, 1.0 * bs);
    belly.position.set(0, -0.2 * bs, 0.3 * bs);

    B.set(0, 0.6 * bs + s.neck * 0.95, 0.98 * bs + s.neck * 0.5);
    headG.position.copy(B);
    headG.scale.setScalar(s.headS);
    beak.scale.set(s.beakW, s.beakH, 0.8 * s.beakL);

    A.set(0, 0.3 * bs, 0.6 * bs);
    D.subVectors(B, A);
    const len = D.length();
    neck.visible = s.neck > 0.05;
    neck.position.copy(A).addScaledVector(D, 0.5);
    neck.quaternion.setFromUnitVectors(up, D.normalize());
    const thick = 1 - Math.min(s.neck, 1.5) * 0.28;
    neck.scale.set(thick, thick, len);

    wings.forEach(({ pivot, side }) => {
      pivot.position.set(0.72 * bs * side, 0.28 * bs, 0.15);
      pivot.scale.set(side * s.wingS, 1, 1 + (s.wingS - 1) * 0.35);
    });

    tail.scale.set(0.55 + 0.45 * s.tailL, 1, s.tailL);
    tail.position.set(0, 0.06, -1.05 * bs);

    legs.forEach(({ g, shin, foot, side }) => {
      const L = s.legL;
      g.position.set(0.3 * side * bs, -0.62 * bs, 0.1);
      shin.scale.set(1, 0.75 * L, 1);
      shin.position.y = -0.375 * L;
      foot.position.y = -0.75 * L;
    });
  }
  applyState();

  function setPalette(palette, duration = 0.9) {
    Object.entries(palette).forEach(([key, hex]) => {
      const c = new THREE.Color(hex);
      if (!mats[key]) return;
      if (duration === 0) mats[key].color.copy(c);
      else gsap.to(mats[key].color, { r: c.r, g: c.g, b: c.b, duration, ease: 'power2.inOut' });
    });
  }

  function setShape(shape, duration = 1.1) {
    if (duration === 0) {
      Object.assign(state, shape);
      applyState();
      return;
    }
    gsap.to(state, { ...shape, duration, ease: 'power3.inOut', onUpdate: applyState });
  }

  function setWingAngle(angle) {
    wings.forEach(({ pivot }) => {
      pivot.rotation.z = angle;
      pivot.rotation.x = -Math.abs(angle) * 0.12;
    });
  }

  function dispose() {
    root.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
    });
    Object.values(mats).forEach((m) => m.dispose());
    pupilMat.dispose();
  }

  return { root, anchors, setPalette, setShape, setWingAngle, dispose };
}
`,

  "src/three/flock.js": `import * as THREE from 'three';

const COUNT = 96;
const TINTS = ['#fff1d6', '#ffc58a', '#ff8fa3', '#7fe7ee', '#ffffff', '#ffd9a8'];

// One low-poly bird: a dart body plus two wings. Nose points along +z.
function birdGeometry() {
  const v = [];
  const tri = (a, b, c) => v.push(...a, ...b, ...c);
  const nose = [0, 0, 1.0], tail = [0, 0.02, -0.9], top = [0, 0.26, -0.1], bot = [0, -0.18, -0.1];
  const l = [-0.17, 0, -0.1], r = [0.17, 0, -0.1];
  tri(nose, top, l); tri(nose, r, top); tri(nose, l, bot); tri(nose, bot, r);
  tri(top, tail, l); tri(top, r, tail); tri(l, tail, bot); tri(bot, tail, r);
  // wings (double sided in the shader)
  const wing = (s) => {
    tri([0.1 * s, 0.02, 0.4], [1.7 * s, 0.0, -0.35], [0.1 * s, 0.02, -0.6]);
    tri([0.1 * s, 0.02, -0.1], [1.7 * s, 0.0, -0.35], [1.0 * s, 0.0, -0.95]);
  };
  wing(-1); wing(1);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  return g;
}

const vertexShader = /* glsl */ \`
  uniform float uTime;
  attribute float aPhase;
  attribute vec3 aTint;
  varying vec3 vView;
  varying vec3 vTint;
  varying float vWing;
  void main() {
    vec3 p = position;
    float flap = sin(uTime * 9.0 + aPhase) * abs(p.x) * 0.5;
    p.y += flap;
    p.z -= abs(flap) * 0.12;
    vWing = abs(position.x);
    vTint = aTint;
    vec4 mv = modelViewMatrix * instanceMatrix * vec4(p, 1.0);
    vView = mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
\`;

const fragmentShader = /* glsl */ \`
  uniform vec3 uFog;
  varying vec3 vView;
  varying vec3 vTint;
  varying float vWing;
  void main() {
    vec3 n = normalize(cross(dFdx(vView), dFdy(vView)));
    float d = abs(dot(n, normalize(vec3(0.35, 0.9, 0.55))));
    vec3 c = mix(vTint, vec3(1.0), smoothstep(0.3, 1.7, vWing) * 0.22);
    c *= 0.42 + 0.78 * d;
    float fog = smoothstep(26.0, 62.0, -vView.z);
    c = mix(c, uFog, fog);
    gl_FragColor = linearToOutputTexel(vec4(c, 1.0));
  }
\`;

export function createFlock(canvas, container) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) {
    return { setScroll() {}, scatter() {}, dispose() {} };
  }
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 200);
  camera.position.set(0, 0, 30);

  // --- flock mesh
  const geometry = birdGeometry();
  const phase = new Float32Array(COUNT);
  const tint = new Float32Array(COUNT * 3);
  const color = new THREE.Color();
  for (let i = 0; i < COUNT; i++) {
    phase[i] = Math.random() * Math.PI * 2;
    color.set(TINTS[i % TINTS.length]);
    tint.set([color.r, color.g, color.b], i * 3);
  }
  geometry.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phase, 1));
  geometry.setAttribute('aTint', new THREE.InstancedBufferAttribute(tint, 3));

  const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 }, uFog: { value: new THREE.Color('#5d3f7a') } },
  });
  const mesh = new THREE.InstancedMesh(geometry, material, COUNT);
  mesh.frustumCulled = false;
  scene.add(mesh);

  // --- floating dust for depth
  const dustGeo = new THREE.BufferGeometry();
  const dustPos = new Float32Array(300 * 3);
  for (let i = 0; i < 300; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 70;
    dustPos[i * 3 + 1] = (Math.random() - 0.5) * 40;
    dustPos[i * 3 + 2] = -25 + Math.random() * 40;
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({ color: '#ffe4cf', size: 0.14, transparent: true, opacity: 0.55, depthWrite: false })
  );
  scene.add(dust);

  // --- boids state
  const pos = [], vel = [], ringR = [], zOff = [], size = [], bank = new Float32Array(COUNT), heading = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) {
    pos.push(new THREE.Vector3((Math.random() - 0.5) * 30, (Math.random() - 0.5) * 16, (Math.random() - 0.5) * 12));
    vel.push(new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).setLength(6));
    ringR.push(3.5 + (i % 8) * 0.95);
    zOff.push((Math.random() - 0.5) * 9);
    size.push(0.5 + Math.random() * 0.45);
  }
  const dummy = new THREE.Object3D();
  const target = new THREE.Vector3();
  const goal = new THREE.Vector3();
  const acc = new THREE.Vector3(), ali = new THREE.Vector3(), coh = new THREE.Vector3(), sep = new THREE.Vector3(), tmp = new THREE.Vector3(), tan = new THREE.Vector3();

  const pointer = { x: 0, y: 0, last: -10 };
  let half = { w: 20, h: 14 };
  let scatterUntil = 0;
  let scrollP = 0;
  let running = false;
  let visible = true;
  let raf = 0;
  const clock = new THREE.Clock();

  function resize() {
    const w = container.clientWidth || 1;
    const h = container.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const hh = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 30;
    half = { w: hh * camera.aspect, h: hh };
  }

  function onPointer(e) {
    const rect = container.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    pointer.last = clock.elapsedTime;
  }

  function step(dt, t) {
    const scattering = t < scatterUntil;
    const R2 = 49, S2 = 5.8;
    const idle = t - pointer.last > 3;
    if (idle) goal.set(Math.sin(t * 0.32) * half.w * 0.55, Math.cos(t * 0.23) * half.h * 0.35 + 1, 0);
    else goal.set(pointer.x * half.w, pointer.y * half.h, 0);
    target.lerp(goal, 1 - Math.pow(0.02, dt));

    for (let i = 0; i < COUNT; i++) {
      const p = pos[i], v = vel[i];
      ali.set(0, 0, 0); coh.set(0, 0, 0); sep.set(0, 0, 0);
      let n = 0;
      for (let j = 0; j < COUNT; j++) {
        if (j === i) continue;
        const d2 = p.distanceToSquared(pos[j]);
        if (d2 < R2) {
          n++;
          ali.add(vel[j]);
          coh.add(pos[j]);
          if (d2 < S2) sep.add(tmp.subVectors(p, pos[j]).multiplyScalar(1 / (d2 + 0.15)));
        }
      }
      acc.set(0, 0, 0);
      if (n) {
        ali.divideScalar(n).sub(v).multiplyScalar(0.7);
        coh.divideScalar(n).sub(p).multiplyScalar(scattering ? 0 : 0.22);
        acc.add(ali).add(coh);
      }
      acc.addScaledVector(sep, 7);

      // orbit the pointer on a personal ring radius
      tmp.subVectors(target, p);
      tmp.z = 0;
      const dist = tmp.length() + 0.0001;
      tmp.divideScalar(dist);
      acc.addScaledVector(tmp, (dist - ringR[i]) * 0.55);
      tan.set(-tmp.y, tmp.x, 0);
      acc.addScaledVector(tan, 2.4);
      acc.z += (zOff[i] - p.z) * 0.5;

      if (scattering) acc.addScaledVector(tmp, -22);

      v.addScaledVector(acc, dt);
      const maxSpeed = scattering ? 15 : reduce ? 5 : 9.5;
      const speed = v.length();
      if (speed > maxSpeed) v.multiplyScalar(maxSpeed / speed);
      else if (speed < 4) v.multiplyScalar(4 / (speed + 0.0001));
      p.addScaledVector(v, dt);

      // soft bounds
      const bx = half.w * 1.25, by = half.h * 1.2;
      if (p.x > bx) v.x -= 20 * dt; else if (p.x < -bx) v.x += 20 * dt;
      if (p.y > by) v.y -= 20 * dt; else if (p.y < -by) v.y += 20 * dt;

      const h = Math.atan2(v.y, v.x);
      let dh = h - heading[i];
      if (dh > Math.PI) dh -= Math.PI * 2;
      if (dh < -Math.PI) dh += Math.PI * 2;
      heading[i] = h;
      bank[i] += (THREE.MathUtils.clamp(-dh * 14, -1.0, 1.0) - bank[i]) * Math.min(1, dt * 6);

      dummy.position.copy(p);
      dummy.lookAt(p.x + v.x, p.y + v.y, p.z + v.z);
      dummy.rotateZ(bank[i]);
      dummy.scale.setScalar(size[i]);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }

  function frame() {
    raf = requestAnimationFrame(frame);
    if (!visible) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    material.uniforms.uTime.value = t;
    step(dt, t);
    dust.rotation.y = t * 0.01;
    dust.position.y = Math.sin(t * 0.1) * 0.6;
    camera.position.x += (pointer.x * 1.6 - camera.position.x) * 0.03;
    camera.position.y += (pointer.y * 0.8 - scrollP * 9 - camera.position.y) * 0.05;
    camera.position.z = 30 + scrollP * 10;
    camera.lookAt(0, -scrollP * 9, 0);
    renderer.render(scene, camera);
  }

  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) clock.getDelta();
  });
  io.observe(container);
  window.addEventListener('pointermove', onPointer, { passive: true });
  if (!running) {
    running = true;
    clock.start();
    frame();
  }

  return {
    setScroll(p) {
      scrollP = p;
    },
    scatter() {
      scatterUntil = clock.elapsedTime + 0.9;
    },
    dispose() {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPointer);
      ro.disconnect();
      io.disconnect();
      geometry.dispose();
      material.dispose();
      dustGeo.dispose();
      dust.material.dispose();
      renderer.dispose();
    },
  };
}
`,

  "src/three/viewer.js": `import * as THREE from 'three';
import gsap from 'gsap';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { buildBird, PRESETS } from './birdModel.js';

function shadowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, 'rgba(0,0,0,0.55)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export function createViewer(canvas, container) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch (e) {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(5.5, 2.6, 7.2);

  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.minDistance = 5;
  controls.maxDistance = 13;
  controls.maxPolarAngle = Math.PI * 0.62;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 1.1;
  controls.target.set(0, -0.2, 0);

  scene.add(new THREE.HemisphereLight('#d9ecff', '#4a3550', 1.35));
  const key = new THREE.DirectionalLight('#fff0dc', 2.6);
  key.position.set(4, 6, 5);
  scene.add(key);
  const rim = new THREE.DirectionalLight('#7fd6ff', 1.6);
  rim.position.set(-5, 3, -5);
  scene.add(rim);

  const bird = buildBird();
  scene.add(bird.root);

  const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -2.7;
  scene.add(shadow);

  let flapping = true;
  let hotspots = [];
  let visible = true;
  let raf = 0;
  const clock = new THREE.Clock();
  const v = new THREE.Vector3();
  const clipCam = new THREE.Vector3();

  function resize() {
    const w = container.clientWidth || 1;
    const h = container.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function frame() {
    raf = requestAnimationFrame(frame);
    if (!visible) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    controls.update(dt);

    const flap = flapping ? Math.sin(t * 5.2) : 0;
    const glide = 0.16 + Math.sin(t * 0.9) * 0.04;
    bird.setWingAngle(flapping ? flap * 0.75 + 0.1 : glide);
    bird.root.position.y = Math.sin(t * 1.4) * 0.07 + (flapping ? flap * 0.08 : 0);
    bird.root.rotation.z = Math.sin(t * 0.7) * 0.025;
    shadow.scale.setScalar(1 - (bird.root.position.y + 0.1) * 0.6);
    shadowMat.opacity = 0.9;

    const w = container.clientWidth;
    const h = container.clientHeight;
    bird.root.updateMatrixWorld(true);
    hotspots.forEach(({ el, anchor }) => {
      anchor.getWorldPosition(v);
      clipCam.copy(v).project(camera);
      const x = (clipCam.x * 0.5 + 0.5) * w;
      const y = (-clipCam.y * 0.5 + 0.5) * h;
      el.style.transform = \`translate(\${x.toFixed(1)}px, \${y.toFixed(1)}px) translate(-50%, -50%)\`;
      el.style.opacity = clipCam.z < 1 ? '1' : '0';
    });
    renderer.render(scene, camera);
  }

  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) clock.getDelta();
  });
  io.observe(container);
  clock.start();
  frame();

  function setSpecies(id, immediate = false) {
    const p = PRESETS.find((x) => x.id === id) || PRESETS[0];
    bird.setPalette(p.palette, immediate ? 0 : 0.9);
    bird.setShape(p.shape, immediate ? 0 : 1.1);
    if (!immediate) {
      gsap.fromTo(bird.root.scale, { x: 0.94, y: 0.94, z: 0.94 }, { x: 1, y: 1, z: 1, duration: 0.9, ease: 'elastic.out(1, 0.5)' });
    }
    return p;
  }

  return {
    setSpecies,
    setFlapping(v) { flapping = v; },
    setAutoRotate(v) { controls.autoRotate = v; },
    registerHotspots(map) {
      hotspots = Object.entries(map).map(([id, el]) => ({ el, anchor: bird.anchors[id] })).filter((h) => h.anchor);
    },
    focus(id) {
      const anchor = bird.anchors[id];
      if (!anchor) return;
      bird.root.updateMatrixWorld(true);
      anchor.getWorldPosition(v);
      const end = v.clone().add(new THREE.Vector3().subVectors(camera.position, v).setLength(6));
      gsap.to(camera.position, { x: end.x, y: end.y, z: end.z, duration: 1.1, ease: 'power3.inOut' });
      gsap.to(controls.target, { x: v.x * 0.5, y: v.y * 0.5, z: v.z * 0.5, duration: 1.1, ease: 'power3.inOut' });
    },
    resetView() {
      gsap.to(camera.position, { x: 5.5, y: 2.6, z: 7.2, duration: 1.1, ease: 'power3.inOut' });
      gsap.to(controls.target, { x: 0, y: -0.2, z: 0, duration: 1.1, ease: 'power3.inOut' });
    },
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      controls.dispose();
      bird.dispose();
      shadowMat.map.dispose();
      shadowMat.dispose();
      renderer.dispose();
    },
  };
}
`,

  ".gitignore": `node_modules
dist
.DS_Store
`,

  "README.md": `# Avian: an interactive bird atlas

React + three.js + GSAP + Vite.

\`\`\`bash
npm install
npm run dev      # start the dev server
npm run build    # production build in /dist
\`\`\`

Photographs are fetched at runtime from the Wikipedia REST API using the \`wiki\` title of each bird in
\`src/data/birds.js\`. To add a bird, add an entry there (the page title must match its English Wikipedia article).
`,

};

const root = process.cwd();
let created = 0;
for (const [file, content] of Object.entries(FILES)) {
  const target = path.join(root, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content);
  created++;
  console.log('  created  ' + file);
}
console.log('\nDone. ' + created + ' files written to ' + root);

if (process.argv.includes('--install')) {
  console.log('\nInstalling dependencies...\n');
  execSync('npm install', { stdio: 'inherit' });
  console.log('\nAll set. Start the site with:  npm run dev');
} else {
  console.log('\nNext steps:\n  npm install\n  npm run dev');
}
