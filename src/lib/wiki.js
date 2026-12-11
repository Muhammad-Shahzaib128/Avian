import { useEffect, useState } from 'react';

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
  if (thumb?.source && /\/\d+px-/.test(thumb.source)) {
    return thumb.source.replace(/\/\d+px-/, `/${target}px-`);
  }
  return orig?.source || thumb?.source || null;
}

export function loadBirdImage(title) {
  if (memory.has(title)) return memory.get(title);
  const key = `avian:img:${title}`;
  let cached = null;
  try {
    cached = JSON.parse(sessionStorage.getItem(key));
  } catch {
    /* ignore */
  }
  const fallbackPage = `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`;
  const promise = cached
    ? Promise.resolve(cached)
    : fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, '_'))}`)
        .then((r) => {
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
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
