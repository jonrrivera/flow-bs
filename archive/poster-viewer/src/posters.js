// Basic.Space LA 2027 — the eight posters on Figma "Page 3" (file INl0ptee23AzJIY5WfAKeU,
// node 83:1746), in canvas order. Every number is Figma's, in frame px (1080 × 1350).
//
// Type: JJannon Book, line height 100%, tracking −4% at every size.
// Colour: navy #002863 on white; the steel variant is #6E92B5 on #F0F0F0.
// Posters 1–4 set the info grid as live type; on 5–8 Figma outlined it, so those use the
// exported outlines (assets/svg/info-*.svg) at Figma's exact boxes.

export const FRAME = { w: 1080, h: 1350 };

export const THEME = {
  navy: { bg: '#FFFFFF', ink: '#002863' },
  steel: { bg: '#F0F0F0', ink: '#6E92B5' },
};

export const TRACK = -0.04; // em

// Photo motion is defined in photo space (x and sizes in units of the photo's width, y in the
// same units from the top), so every crop of a photo gets the same light. See motion/photo-gl.js.
export const PHOTOS = {
  brick: {
    src: 'assets/img/brick.jpg', w: 2043, h: 1363,
    alt: 'Two-storey brick warehouse with arched windows under a clear blue sky',
    motion: {
      grain: 0.026,
      // A cloud's shadow crosses the facade (never the sky); the glass catches its reflection.
      cloud: { amount: 0.11, scale: 0.42, speed: 0.018 },
      glass: { amount: 0.2, y0: 0.205, y1: 0.305 },
    },
  },
  signs: {
    src: 'assets/img/signs.jpg', w: 1536, h: 1024,
    alt: 'Blue Melrose Hill street sign half hidden in hedge leaves',
    motion: {
      grain: 0.03,
      // The hedge breathes in a light breeze; sun through it moves across the sign.
      leaves: { amp: 2.2, scale: 0.05, speed: 0.07 },
      dapple: { amount: 0.06, scale: 0.16, speed: 0.012 },
    },
  },
};

const MARK = {
  sm: { src: 'assets/svg/melrose-hill-340.svg', w: 340, h: 185.191 },
  lg: { src: 'assets/svg/melrose-hill-996.svg', w: 996, h: 542.501 },
  smSteel: { src: 'assets/svg/melrose-hill-340-steel.svg', w: 340, h: 185.191 },
};
const MARK_ALT = 'Melrose Hill';

const NAME = 'Basic.Space Los Angeles';

const INTRO = [
  'Basic.Space is a curated IRL-to-URL destination for',
  "culture-defining sellers and today's most influential",
  'buyers. A club, not a community. The 2027 Los',
  'Angeles edition is all design: furniture, home,',
  'objects, sound, and automotive.',
];

const MANIFESTO = [
  'Basic.Space is a curated',
  'IRL-to-URL destination',
  'for culture-defining',
  "sellers and today's most",
  'influential buyers. A',
  'club, not a community.',
  'The 2027 Los Angeles',
  'edition is all design:',
  'furniture, home,',
  'objects, sound, and',
  'automotive.',
  'Own the future.',
];

const INFO = {
  date: ['02.24–02.28,', '2027'],
  address: ['619 and 629 N. Western Ave.', 'Los Angeles, CA'],
  invite: ['An invite-only', 'IRL-to-URL', 'shopping experience'],
  curated: ['Obsessively curated', 'and unapologetically', 'commercial'],
};

// ---- item helpers -------------------------------------------------------------------------
const text = (x, y, size, lines, role = 'text') => ({ kind: 'text', x, y, size, lines, role });
const photo = (name, x, y, w, h, crop) => ({ kind: 'photo', photo: name, x, y, w, h, crop });
const mark = (m, x, y) => ({ kind: 'mark', ...MARK[m], x, y, alt: MARK_ALT });

// Live-type info grid: two columns, two rows, 22 px.
const infoType = (x0, y0, x1, y1) => [
  text(x0, y0, 22, INFO.date, 'info'),
  text(x1, y0, 22, INFO.address, 'info'),
  text(x0, y1, 22, INFO.invite, 'info'),
  text(x1, y1, 22, INFO.curated, 'info'),
];

// Outlined info blocks, at the boxes Figma exports them with. `at` maps block → [x, y, w, h].
const infoSvg = (set, at) =>
  Object.entries(at).map(([k, [x, y, w, h]]) => ({
    kind: 'svg', src: `assets/svg/info-${set}-${k}.svg`, x, y, w, h, alt: INFO[k].join(' '),
  }));

// The info row on posters 7 and 8 (Figma "Frame 28": four blocks, 94 px gaps).
const infoRow = (set, x) =>
  infoSvg(set, {
    date: [x, 37, 112.328, 37.95],
    address: [x + 206.3275, 37, 244.523, 43.846],
    invite: [x + 544.8508, 37, 179.825, 65.846],
    curated: [x + 818.675, 37, 181.105, 60.39],
  });

// Brick crops (Figma image fills: left, top, width, height as fractions of the slot).
const BRICK_WIDE = [-0.5751, -0.0187, 2.113, 1.7807];
const BRICK_TALL = [-1.4824, -0.0187, 5.4463, 1.7807];

// ---- posters -------------------------------------------------------------------------------
export const POSTERS = [
  {
    id: 'wordmark', n: '01', name: 'Wordmark', node: '83:1747', theme: 'navy',
    items: [
      text(40, 29, 24, INTRO),
      text(40, 622, 105.59, [NAME], 'display'),
      ...infoType(540, 1146, 793, 1244),
    ],
  },
  {
    id: 'building', n: '02', name: 'Building', node: '83:1755', theme: 'navy',
    items: [
      ...infoType(545, 40, 798, 138),
      text(40, 40, 34, [NAME], 'head'),
      photo('brick', 0, 495, 1080, 855, BRICK_WIDE),
    ],
  },
  {
    id: 'building-mark', n: '03', name: 'Building, mark', node: '83:1762', theme: 'navy',
    items: [
      ...infoType(545, 40, 798, 138),
      text(40, 40, 34, [NAME], 'head'),
      photo('brick', 0, 495, 1080, 855, BRICK_WIDE),
      mark('sm', 40, 265),
    ],
  },
  {
    id: 'mark', n: '04', name: 'Mark', node: '83:1770', theme: 'navy',
    items: [
      ...infoType(545, 40, 798, 138),
      text(40, 40, 34, ['Basic.Space', 'Los Angeles'], 'head'),
      mark('lg', 40, 504),
    ],
  },
  {
    id: 'signs', n: '05', name: 'Signs', node: '83:1777', theme: 'navy',
    items: [
      // Figma "Frame 6": two columns 74 px apart, at (545.0645, 1136).
      ...infoSvg('grid', {
        date: [545.5045, 1136, 112.328, 37.95],
        invite: [545.0645, 1233.03, 179.825, 65.846],
        curated: [798.9991, 1234, 181.105, 60.39],
        address: [798.8891, 1136, 244.523, 43.846],
      }),
      // Figma "Frame 5": four 243 px tiles, 10 px apart, cropping one photo.
      photo('signs', 40, 41.9395, 243, 243, [0.0019, -0.0038, 1.5, 1]),
      photo('signs', 293, 41.9395, 243, 243, [-0.3547, -0.4679, 2.8985, 1.9323]),
      photo('signs', 546, 41.9395, 243, 243, [-0.3401, -0.3539, 2.1016, 1.4011]),
      photo('signs', 799, 41.9395, 243, 243, [-1.2603, -0.2366, 2.7284, 1.819]),
      text(40, 657, 34, [NAME], 'head'), // Figma says y 658 but renders it 1 px higher
    ],
  },
  {
    id: 'manifesto', n: '06', name: 'Manifesto', node: '83:1930', theme: 'navy',
    items: [
      text(38, 40, 104, MANIFESTO, 'display'),
      // Figma "Frame 6", scaled to 62.7 %, at (729.0007, 1166.386).
      ...infoSvg('grid-sm', {
        date: [729.2807, 1166.386, 70.4174, 23.7913],
        invite: [729.0007, 1227.216, 112.731, 41.2778],
        curated: [888.1918, 1227.826, 113.534, 37.8581],
        address: [888.1218, 1166.386, 153.291, 27.4861],
      }),
    ],
  },
  {
    id: 'manifesto-building', n: '07', name: 'Manifesto, building', node: '83:2078', theme: 'navy',
    items: [
      text(420, 145, 104, MANIFESTO, 'display'),
      photo('brick', 0, 515, 409, 835, BRICK_TALL),
      ...infoRow('row', 40.4395),
    ],
  },
  {
    id: 'manifesto-steel', n: '08', name: 'Manifesto, steel', node: '83:2225', theme: 'steel',
    items: [
      text(420, 145, 104, MANIFESTO, 'display'),
      photo('brick', 0, 515, 409, 835, BRICK_TALL),
      ...infoRow('row-steel', 40),
      mark('smSteel', 40, 291),
    ],
  },
];
