import { useEffect, useState } from 'react';

// Photos come from Wikipedia (open licence). Two sources are tried in order so a
// single failure never leaves a blank card: the REST summary, then the pageimages API.
const memory = new Map();
const WIDTH = 900;

const resize = (url, w) => (url && /\/\d+px-/.test(url) ? url.replace(/\/\d+px-/, `/${w}px-`) : url);

async function fromSummary(title) {
  const r = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, '_'))}`);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const info = await r.json();
  const src = resize(info.thumbnail?.source, WIDTH) || info.originalimage?.source || null;
  if (!src) throw new Error('no image');
  return { src, page: info.content_urls?.desktop?.page };
}

async function fromPageImages(title) {
  const u = `https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&prop=pageimages&piprop=thumbnail&pithumbsize=${WIDTH}&redirects=1&titles=${encodeURIComponent(title)}`;
  const r = await fetch(u);
  const j = await r.json();
  const page = Object.values(j.query?.pages || {})[0];
  if (!page?.thumbnail?.source) throw new Error('no image');
  return { src: page.thumbnail.source, page: `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}` };
}

async function attempt(title) {
  for (const fn of [fromSummary, fromPageImages, fromSummary]) {
    try {
      return await fn(title);
    } catch {
      await new Promise((r) => setTimeout(r, 350));
    }
  }
  return { src: null, page: `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}` };
}

export function loadBirdImage(title) {
  if (memory.has(title)) return memory.get(title);
  const key = `avian:img2:${title}`;
  let cached = null;
  try {
    cached = JSON.parse(localStorage.getItem(key));
  } catch {
    /* ignore */
  }
  const p = cached?.src
    ? Promise.resolve(cached)
    : attempt(title).then((out) => {
        if (out.src) {
          try {
            localStorage.setItem(key, JSON.stringify(out));
          } catch {
            /* ignore */
          }
        }
        return out;
      });
  memory.set(title, p);
  return p;
}

// Warm every photo as soon as the app starts so nothing waits for a scroll or a click.
export function prefetchBirdImages(titles) {
  titles.forEach((t) =>
    loadBirdImage(t).then((d) => {
      if (d.src) {
        const i = new Image();
        i.decoding = 'async';
        i.src = d.src;
      }
    })
  );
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
