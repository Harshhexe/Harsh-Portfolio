import {
  SiTypescript,
  SiJavascript,
  SiReact,
  SiSupabase,
  SiElectron,
  SiNodedotjs,
  SiExpo,
  SiVite,
  SiTailwindcss,
  SiGsap,
  SiExpress,
  SiHtml5,
  SiCss,
  SiEsbuild,
  SiVercel,
} from 'react-icons/si'

export const stack = {
  TypeScript: [SiTypescript, '#3178c6'],
  JavaScript: [SiJavascript, '#f5cb20'],
  React: [SiReact, '#15afd9'],
  'Node.js': [SiNodedotjs, '#47944b'],
  Supabase: [SiSupabase, '#2aba84'],
  Electron: [SiElectron, '#466488'],
  Tailwind: [SiTailwindcss, '#07adce'],
  Vite: [SiVite, '#8562e8'],
  Expo: [SiExpo, '#202035'],
  'React Native': [SiReact, '#0b95bd'],
  GSAP: [SiGsap, '#528b0d'],
  Express: [SiExpress, '#21232f'],
  HTML: [SiHtml5, '#e5532d'],
  CSS: [SiCss, '#663399'],
  esbuild: [SiEsbuild, '#bd8400'],
  Vercel: [SiVercel, '#252336'],
}
export const github = 'https://github.com/Harshhexe'
export const instagram = 'https://www.instagram.com/har3hhhhh/'
export const email = 'hdhiman0302@gmail.com'
export const projects = {
  blink: {
    name: 'Blink',
    category: 'Social app',
    color: '#98db43',
    repo: 'Blink',
    description:
      'A social app that opens for ten minutes a day. Everyone counts down together, then the feed comes alive.',
    layers: [
      {
        name: 'Mobile interface',
        text: 'The lobby, camera, and live feed share a single set of screens across iOS and Android.',
        tools: ['React Native', 'Expo'],
      },
      {
        name: 'Session logic',
        text: 'The shared countdown moves everyone from the lobby to the live feed and closes it when time runs out.',
        tools: ['TypeScript'],
      },
      {
        name: 'Live data',
        text: 'Supabase handles sign-in, updates the feed in real time, and stores photos and videos.',
        tools: ['Supabase'],
      },
    ],
  },
  nova: {
    name: 'Nova',
    category: 'Desktop browser',
    color: '#a085fb',
    repo: 'Nova',
    url: 'https://harshhexe.github.io/Nova/',
    demo: 'https://the-nova-web.vercel.app/',
    description:
      'A browser for macOS with vertical tabs, a customizable start page, and a search bar you can summon from anywhere.',
    layers: [
      {
        name: 'Browser interface',
        text: 'React components power the tab rail, search palette, and dashboard. Tailwind styles adapt to the wallpaper.',
        tools: ['React', 'Tailwind'],
      },
      {
        name: 'App logic',
        text: 'TypeScript keeps the dashboard and browser controls in sync. Vite bundles the web and desktop interfaces.',
        tools: ['TypeScript', 'Vite'],
      },
      {
        name: 'Desktop shell',
        text: 'Electron embeds Chromium and connects the interface to native windows, downloads, and macOS controls.',
        tools: ['Electron', 'Node.js'],
      },
    ],
  },
  lyrics: {
    name: 'Liquid Lyrics',
    category: 'Web player',
    color: '#ff8c39',
    repo: 'Liquid-Lyrics',
    url: 'https://liquidlyrics.netlify.app/',
    description:
      'A lyrics-first player. Search for a track and follow the words line by line through three animated themes.',
    layers: [
      {
        name: 'Player interface',
        text: 'React renders the player and theme controls. Tailwind styles the lyrics for each screen size, and Vite builds the app.',
        tools: ['React', 'Tailwind', 'Vite'],
      },
      {
        name: 'Synced motion',
        text: 'The current playback time drives the active line, smooth scrolling, and word-by-word transitions.',
        tools: ['JavaScript', 'GSAP'],
      },
      {
        name: 'Track search',
        text: 'An Express server runs on Node.js to search for tracks. The player matches them with timed lyrics from LRCLIB.',
        tools: ['Node.js', 'Express'],
      },
    ],
  },
  socks: {
    name: 'Oh My Socks!',
    category: 'Online storefront',
    color: '#dd537e',
    url: 'https://www.ohmysocks.club/',
    description:
      'A playful sock shop with a filterable catalog, mix-and-match pairs, and a designer for custom socks.',
    layers: [
      {
        name: 'Storefront',
        text: 'Responsive HTML and CSS lay out the catalog, product galleries, and quick views. A Node.js build script generates individual product pages.',
        tools: ['HTML', 'CSS', 'Node.js'],
      },
      {
        name: 'Mix & match',
        text: 'JavaScript updates the pair preview as shoppers mix designs, manages the bag, and saves custom sock designs locally.',
        tools: ['JavaScript'],
      },
      {
        name: 'Customer accounts',
        text: 'Supabase handles sign-up, sign-in, and profile updates. esbuild bundles the account code for the browser.',
        tools: ['Supabase', 'esbuild'],
      },
    ],
  },
  uncommon: {
    name: 'The Uncommon Co.',
    category: 'Brand portfolio',
    color: '#df333b',
    url: 'https://www.theuncommon.info/',
    description:
      'An editorial portfolio for five brands, from Proteiin Mate and CoreScale to Oh My Socks!, Ride Mate, and PM Console.',
    layers: [
      {
        name: 'Editorial layout',
        text: 'HTML structures the brand profiles. CSS gives each profile its own color and composition, from the striped opening poster to the alternating project spreads.',
        tools: ['HTML', 'CSS'],
      },
      {
        name: 'Scroll choreography',
        text: 'GSAP and ScrollTrigger drive the brand reveals, image parallax, and reading progress, with reduced-motion support.',
        tools: ['JavaScript', 'GSAP'],
      },
      {
        name: 'Publishing',
        text: 'Vercel serves the static portfolio, including its locally bundled motion scripts, fonts, and brand imagery.',
        tools: ['Vercel'],
      },
    ],
  },
}
export const entries = Object.entries(projects)
export function toolConnections(tool) {
  return entries.flatMap(([id, project]) =>
    project.layers.flatMap((layer, index) =>
      layer.tools.includes(tool) ? [{ id, project, layer, index }] : [],
    ),
  )
}
