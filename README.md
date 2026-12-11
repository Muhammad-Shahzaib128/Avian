# Avian: an interactive bird atlas

React + three.js + GSAP + Vite.

```bash
npm install
npm run dev      # start the dev server
npm run build    # production build in /dist
```

Photographs are fetched at runtime from the Wikipedia REST API using the `wiki` title of each bird in
`src/data/birds.js`. To add a bird, add an entry there (the page title must match its English Wikipedia article).
