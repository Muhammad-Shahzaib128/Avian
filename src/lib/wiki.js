import { useEffect, useState } from 'react';

// Real photographs come from the Wikipedia REST API (openly licensed, CORS enabled).
// Results are cached in memory and sessionStorage so each species is fetched once.
const memory = new Map();
const STEPS = [320, 640, 800, 1024, 1280]; // thumbnail widths Wikimedia serves

export function loadBirdImageFallback(title) {
  const fallbackPage = `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`;
  return fetch(`https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(title)}&gsrnamespace=0&gsrlimit=1&prop=pageimages%7Cinfo&piprop=thumbnail%7Coriginal&pithumbsize=900&inprop=url&format=json&origin=*`)
    .then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json();
    })
    .then((json) => {
      const page = Object.values(json.query?.pages || {})[0];
      const image = page?.original || page?.thumbnail;
      return {
        src: page?.thumbnail?.source || page?.original?.source || null,
        backupSrc: page?.original?.source || null,
        page: page?.fullurl || fallbackPage,
        aspectRatio: image?.width && image?.height ? image.width / image.height : null,
      };
    })
    .catch(() => ({ src: null, backupSrc: null, page: fallbackPage }));
}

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
  const pageTitle = title.replace(/ /g, '_');
  const fallback = () => loadBirdImageFallback(title);
  const promise = cached?.src
    ? Promise.resolve(cached)
    : fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(pageTitle)}`)
        .then((r) => {
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          return r.json();
        })
        .then(async (info) => {
          const out = {
            src: pickSize(info),
            backupSrc: info.originalimage?.source || info.thumbnail?.source || null,
            page: info.content_urls?.desktop?.page || fallbackPage,
            aspectRatio: info.originalimage?.width && info.originalimage?.height
              ? info.originalimage.width / info.originalimage.height
              : info.thumbnail?.width && info.thumbnail?.height
                ? info.thumbnail.width / info.thumbnail.height
                : null,
          };
          if (!out.src) return fallback();
          try {
            sessionStorage.setItem(key, JSON.stringify(out));
          } catch {
            /* ignore */
          }
          return out;
        })
        .catch(fallback);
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
