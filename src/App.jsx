import { useCallback, useEffect, useState } from 'react';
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
import { BIRDS } from './data/birds.js';
import { prefetchBirdImages } from './lib/wiki.js';

export default function App() {
  const [ready, setReady] = useState(false);
  const [mounted, setMounted] = useState(true);

  useEffect(() => {
    prefetchBirdImages(BIRDS.map((b) => b.wiki));
  }, []);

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
