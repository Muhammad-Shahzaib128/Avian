// Bird catalogue. Photographs are loaded at runtime from the Wikipedia REST API
// using the `wiki` page title, so every image is a real, openly licensed photo.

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
    trait: 'Talons as long as a grizzly bear\'s claws',
    fact: 'Its rear talons can reach about 13 cm, comparable to a grizzly bear\'s claws, strong enough to lift sloths and monkeys out of the canopy.',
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
    fact: 'It dives headfirst for fish with barely a splash. The shape of its beak inspired the nose of Japan\'s Shinkansen bullet train.',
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
