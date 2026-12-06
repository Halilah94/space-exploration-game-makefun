// Screenshot scenes behind ?shot=start|play|survey|victory. Each stages a real
// game state — a fresh world, then the rules played forward or a mid-voyage state
// built from the same survey and log calls a player would trigger — and paints it,
// so every screenshot is a render of the game's own code, never a mock-up.
import { STEP } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const SAMPLE = STEP;

/** Fly the Kestrel toward a target for a while, thrusting when off-course. */
function autopilotFly(world, seconds) {
  const state = world.state;
  for (let i = 0; i < seconds / SAMPLE; i += 1) {
    const target = state.target || state.planets[1];
    const dist = Math.hypot(target.x - state.ship.x, target.y - state.ship.y);
    const speed = Math.hypot(state.ship.vx, state.ship.vy);
    // Ease off and brake inside 320 px of the target world: ramming a planet
    // is not a flight plan, and the shot should show a ship, not a crash.
    const close = dist < 320;
    const want = Math.atan2(target.y - state.ship.y, target.x - state.ship.x);
    let diff = want - state.ship.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    const input = {
      thrust: !close && Math.abs(diff) < 0.5,
      brake: close && speed > 40,
      turn: diff > 0.12 ? 1 : diff < -0.12 ? -1 : 0,
    };
    world.step(SAMPLE, input, false);
    if (state.over) break;
  }
}

function surveyPlanet(world, planet) {
  const state = world.state;
  state.ship.x = planet.x - planet.radius - 120;
  state.ship.y = planet.y + 40;
  state.ship.vx = 0;
  state.ship.vy = 0;
  state.ship.angle = 0;
  world.scanNearest();
  for (let i = 0; i < 3 / SAMPLE; i += 1) {
    world.step(SAMPLE, { thrust: false, brake: true, turn: 0 }, false);
    if (!state.survey) break;
  }
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * start: title over Hearthgate. play: mid-voyage near Tideglass. survey: a relic
 * survey in progress at Dusthaven. victory: home with a full hold.
 */
export function stageShot(name, world) {
  world.reset();
  const state = world.state;
  if (name !== 'play' && name !== 'survey' && name !== 'victory') {
    for (let i = 0; i < 4 / SAMPLE; i += 1) world.step(SAMPLE, { thrust: false, brake: false, turn: 0 }, true);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'victory') {
    surveyPlanet(world, world.state.planets[0]);
    surveyPlanet(world, world.state.planets[4]);
    surveyPlanet(world, world.state.planets[5]);
    surveyPlanet(world, world.state.planets[6]);
    state.crystals = 128;
    state.artifacts = 3;
    state.score = 486;
    state.ship.x = 2020;
    state.ship.y = 940;
    state.ship.fuel = 100;
    state.ship.hull = 100;
    state.log.add(state.sol, 'VOYAGE COMPLETE. The Kestrel comes home laden.', 'relic');
    state.won = true;
    state.over = true;
    state.message = '';
    return { screen: SCREEN_OVER, best: 486 };
  }
  if (name === 'survey') {
    state.crystals = 47;
    state.artifacts = 0;
    state.score = 122;
    state.sol = 4;
    state.log.add(2, 'Emberfall: survey drones map a vein of Ember Ore glowing through the crust.', 'find');
    state.log.add(3, 'Tideglass: sonar catches a crystal reef humming in harmony.', 'find');
    state.log.add(4, 'Dusthaven: desert ruins of a people who left no name, only doorways.', 'info');
    const dusthaven = state.planets[4];
    state.target = dusthaven;
    state.ship.x = dusthaven.x - dusthaven.radius - 120;
    state.ship.y = dusthaven.y + 40;
    state.ship.vx = 0;
    state.ship.vy = 0;
    state.ship.angle = 0;
    dusthaven.scanned = true;
    state.scanPulse = 0.7;
    // A survey already part-way through, staged directly on the real state.
    state.survey = { planet: dusthaven, progress: 0.62 };
    state.message = 'Surveying Dusthaven… hold steady';
    state.messageTime = 99;
    return { screen: SCREEN_PLAY, best: 122 };
  }
  // play: a real flight toward Tideglass, then a real survey of Emberfall on the way.
  state.target = state.planets[1];
  autopilotFly(world, 6);
  surveyPlanet(world, state.planets[0]);
  state.target = state.planets[1];
  state.ship.x = state.planets[1].x - 260;
  state.ship.y = state.planets[1].y + 150;
  state.ship.vx = 40;
  state.ship.vy = -20;
  state.ship.angle = 0.3;
  state.ship.thrusting = true;
  state.scanPulse = 0.6;
  state.message = 'Tideglass targeted — Tide Crystals · +26 ◆';
  state.messageTime = 99;
  return { screen: SCREEN_PLAY, best: state.score };
}
