// Starlight Drift — game tuning and the star system.
// Every number that shapes a run lives here so the other files stay about behaviour.
export const STEP = 1 / 60;
export const WORLD_WIDTH = 3200;
export const WORLD_HEIGHT = 2200;
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;
export const BEST_KEY = 'starlight-drift-best';

// The mission clock: a run lasts 14 sols. Surveying a world costs time as well as fuel,
// so every detour is a decision about what the route is worth.
export const MISSION_SOLS = 14;
export const WIN_CRYSTALS = 120;
export const WIN_ARTIFACTS = 3;

// Ship tuning: thrust you can feel, drift you have to manage.
export const SHIP = {
  radius: 14,
  thrust: 260,
  turnSpeed: 3.4,
  maxSpeed: 340,
  drag: 0.35,
  fuelPerSecondThrust: 2.6,
  fuelPerSurvey: 6,
  hull: 100,
  fuel: 100,
};

export const SCAN_RANGE = 260;
export const SURVEY_SECONDS = 2.2;
export const DOCK_RANGE = 90;

// The star system of Lumen, drawn and named by us. Each world has one resource,
// one flavour of discovery, and a reason to fly further out than the last.
export const STAR = { x: WORLD_WIDTH / 2, y: WORLD_HEIGHT / 2, radius: 110, name: 'Lumen' };

export const HOME = {
  name: 'Hearthgate Station',
  x: WORLD_WIDTH / 2 + 420,
  y: WORLD_HEIGHT / 2 - 160,
  radius: 34,
  blurb: 'Home port. Dock here to refuel and end the voyage.',
};

export const PLANETS = [
  {
    id: 'emberfall', name: 'Emberfall', kind: 'volcanic', color: '#ff7a3c', dark: '#7a2a12',
    x: 1080, y: 760, radius: 62, orbit: 560, resource: 'Ember Ore', yield: 22,
    blurb: 'A molten world. Rivers of glass run under black basalt.',
    find: 'Survey drones map a vein of Ember Ore glowing through the crust.',
  },
  {
    id: 'tideglass', name: 'Tideglass', kind: 'ocean', color: '#39b8e8', dark: '#0d4a6b',
    x: 2050, y: 620, radius: 74, orbit: 780, resource: 'Tide Crystals', yield: 26,
    blurb: 'One endless ocean under a pale sky. Something sings below the waves.',
    find: 'Sonar catches a crystal reef humming in harmony — a Tide Crystal cache.',
  },
  {
    id: 'hollowspire', name: 'Hollowspire', kind: 'ringed', color: '#e8c96a', dark: '#8a6d2f',
    x: 2350, y: 1650, radius: 96, orbit: 1080, resource: 'Spire Gas', yield: 18,
    blurb: 'A ringed giant. Its storms have run for a thousand years.',
    find: 'Scoops pull Spire Gas from the upper clouds; the rings hide old ice.',
  },
  {
    id: 'frostmere', name: 'Frostmere', kind: 'ice', color: '#bfe8ff', dark: '#4a7a9e',
    x: 820, y: 1560, radius: 58, orbit: 980, resource: 'Frost Shards', yield: 24,
    blurb: 'A frozen world. Geysers of blue vapour break the white silence.',
    find: 'A geyser field cracks open, scattering Frost Shards across the ice.',
  },
  {
    id: 'dusthaven', name: 'Dusthaven', kind: 'ruins', color: '#d98a4a', dark: '#7a4a22',
    x: 2650, y: 1080, radius: 66, orbit: 1180, resource: 'Relic Shards', yield: 20, artifact: true,
    blurb: 'Desert ruins of a people who left no name, only doorways.',
    find: 'Among the doorways: a carved star-map. ANCIENT RELIC recovered.',
  },
  {
    id: 'bloomreach', name: 'Bloomreach', kind: 'jungle', color: '#7ed957', dark: '#2f6b2a',
    x: 560, y: 1050, radius: 70, orbit: 1240, resource: 'Bloom Spores', yield: 28, artifact: true,
    blurb: 'A jungle world that glows at night. The canopy hides whole rivers.',
    find: 'Night-blooms open as one, revealing a buried beacon. ANCIENT RELIC recovered.',
  },
  {
    id: 'wreck', name: 'Wreck of the Wanderer', kind: 'wreck', color: '#c9c9d6', dark: '#55556a',
    x: 1750, y: 350, radius: 40, orbit: 900, resource: 'Salvage', yield: 30, artifact: true,
    blurb: 'A derelict survey ship, adrift for decades, its log still warm.',
    find: 'The Wanderer’s log names a safe road home. ANCIENT RELIC recovered.',
  },
];

export const ASTEROID_COUNT = 46;
export const ASTEROID_BELT = { x: 1500, y: 1150, rx: 700, ry: 420 };
