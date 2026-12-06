// The world: the Kestrel, the Lumen system, and the rules that make a route a decision.
// Fuel burns on thrust, time passes on every survey, asteroids hurt, and the only way
// home with a full hold is to choose which worlds are worth the trip.
import {
  ASTEROID_BELT, ASTEROID_COUNT, DOCK_RANGE, HOME, MISSION_SOLS, PLANETS, SCAN_RANGE,
  SHIP, STAR, SURVEY_SECONDS, WIN_ARTIFACTS, WIN_CRYSTALS, WORLD_HEIGHT, WORLD_WIDTH,
} from './config.js';
import { createLog } from './log.js';

export const EVENT_SURVEYED = 1;
export const EVENT_HIT = 2;
export const EVENT_OVER = 4;
export const EVENT_WIN = 8;
export const EVENT_LOW_FUEL = 16;

function distance(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}

export function createWorld(random) {
  const log = createLog();
  let state = null;

  function reset() {
    log.clear();
    const stars = [];
    for (let i = 0; i < 260; i += 1) {
      stars.push({
        x: random.range(0, WORLD_WIDTH), y: random.range(0, WORLD_HEIGHT),
        r: random.range(0.6, 2.2), tw: random.range(0, Math.PI * 2),
        layer: random.pick([0.3, 0.55, 1]),
      });
    }
    const asteroids = [];
    for (let i = 0; i < ASTEROID_COUNT; i += 1) {
      const a = random.range(0, Math.PI * 2);
      asteroids.push({
        x: ASTEROID_BELT.x + Math.cos(a) * random.range(80, ASTEROID_BELT.rx),
        y: ASTEROID_BELT.y + Math.sin(a) * random.range(60, ASTEROID_BELT.ry),
        r: random.range(7, 20), vx: random.range(-14, 14), vy: random.range(-10, 10),
        spin: random.range(-0.6, 0.6), angle: random.range(0, Math.PI * 2),
      });
    }
    state = {
      ship: {
        x: HOME.x + 70, y: HOME.y + 60, vx: 0, vy: 0, angle: -Math.PI / 2,
        fuel: SHIP.fuel, hull: SHIP.hull, thrusting: false, invulnerable: 0,
      },
      crystals: 0, artifacts: 0, score: 0, sol: 1, solClock: 0,
      planets: PLANETS.map((p) => ({ ...p, surveyed: false, scanned: false })),
      stars, asteroids, log,
      target: null, survey: null, scanPulse: 0, particles: [],
      message: '', messageTime: 0, over: false, won: false, elapsed: 0,
    };
    log.add(1, 'Kestrel departs Hearthgate Station. Lumen system ahead.', 'info');
    log.add(1, 'Brief: survey worlds, gather 120 crystals and 3 relics, come home.', 'info');
    return state;
  }

  function nearestBody(x, y) {
    let best = null;
    let bestD = Infinity;
    for (const p of state.planets) {
      const d = distance(x, y, p.x, p.y) - p.radius;
      if (d < bestD) { bestD = d; best = p; }
    }
    const homeD = distance(x, y, HOME.x, HOME.y) - HOME.radius;
    if (homeD < bestD) return { body: HOME, d: homeD, isHome: true };
    return { body: best, d: bestD, isHome: false };
  }

  function addParticles(x, y, count, color, speed) {
    for (let i = 0; i < count; i += 1) {
      const a = random.range(0, Math.PI * 2);
      const s = random.range(speed * 0.3, speed);
      state.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: random.range(0.4, 0.9), color });
    }
  }

  function startSurvey(planet) {
    if (state.survey || planet.surveyed) return false;
    state.survey = { planet, progress: 0 };
    state.message = `Surveying ${planet.name}… hold steady`;
    state.messageTime = 2.4;
    return true;
  }

  function finishSurvey(planet) {
    planet.surveyed = true;
    planet.scanned = true;
    state.crystals += planet.yield;
    state.score += planet.yield + 15;
    state.solClock += 0.6;
    state.ship.fuel = Math.max(0, state.ship.fuel - SHIP.fuelPerSurvey);
    log.add(state.sol, `${planet.name}: ${planet.find}`, planet.artifact ? 'relic' : 'find');
    addParticles(planet.x, planet.y, 26, planet.color, 120);
    if (planet.artifact) {
      state.artifacts += 1;
      state.score += 50;
      log.add(state.sol, `ANCIENT RELIC secured (${state.artifacts}/${WIN_ARTIFACTS}).`, 'relic');
    }
    state.message = `${planet.name} surveyed: +${planet.yield} ${planet.resource}`;
    state.messageTime = 3;
    if (state.crystals >= WIN_CRYSTALS && state.artifacts >= WIN_ARTIFACTS) {
      log.add(state.sol, 'Hold full. Return to Hearthgate Station to complete the voyage.', 'info');
    }
    return EVENT_SURVEYED;
  }

  function dockHome() {
    state.ship.fuel = SHIP.fuel;
    state.ship.hull = SHIP.hull;
    log.add(state.sol, 'Docked at Hearthgate Station. Fuel and hull restored.', 'info');
    state.message = 'Docked — refuelled and repaired';
    state.messageTime = 2.5;
    if (state.crystals >= WIN_CRYSTALS && state.artifacts >= WIN_ARTIFACTS) {
      state.won = true;
      state.over = true;
      state.score += 100;
      log.add(state.sol, 'VOYAGE COMPLETE. The Kestrel comes home laden.', 'relic');
      return EVENT_WIN;
    }
    return 0;
  }

  function scanNearest() {
    const near = nearestBody(state.ship.x, state.ship.y);
    if (near.isHome) return dockHome();
    if (near.d < SCAN_RANGE) {
      near.body.scanned = true;
      state.scanPulse = 1;
      if (!near.body.surveyed) return startSurvey(near.body) ? EVENT_SURVEYED : 0;
      state.message = `${near.body.name} already surveyed`;
      state.messageTime = 1.6;
      return 0;
    }
    state.message = 'Nothing in scan range — fly closer to a world';
    state.messageTime = 1.8;
    return 0;
  }

  function step(dt, input, titleMode) {
    const ship = state.ship;
    let events = 0;
    state.elapsed += dt;
    if (titleMode) {
      ship.angle += dt * 0.15;
      return 0;
    }
    if (state.over) return 0;

    // Time: a sol passes every 40 seconds of flight; surveys cost extra time.
    state.solClock += dt / 40;
    if (state.solClock >= 1) {
      state.solClock -= 1;
      state.sol += 1;
      log.add(state.sol, `Sol ${state.sol} begins. ${MISSION_SOLS - state.sol + 1} sols left in the window.`, 'info');
      if (state.sol > MISSION_SOLS) {
        state.over = true;
        state.message = 'The window closed — the voyage ends here';
        return EVENT_OVER;
      }
    }

    // Steering: turn, thrust with visible burn, brake against drift.
    ship.angle += input.turn * 3.4 * dt;
    ship.thrusting = false;
    if (input.thrust && ship.fuel > 0) {
      ship.vx += Math.cos(ship.angle) * SHIP.thrust * dt;
      ship.vy += Math.sin(ship.angle) * SHIP.thrust * dt;
      ship.fuel = Math.max(0, ship.fuel - SHIP.fuelPerSecondThrust * dt);
      ship.thrusting = true;
      addParticles(
        ship.x - Math.cos(ship.angle) * 18, ship.y - Math.sin(ship.angle) * 18,
        2, ship.fuel < 20 ? '#ff5a3c' : '#ffb347', 90,
      );
      if (ship.fuel <= 0) {
        log.add(state.sol, 'Fuel exhausted — the Kestrel drifts.', 'warn');
        events |= EVENT_LOW_FUEL;
      }
    }
    if (input.brake) {
      ship.vx *= Math.max(0, 1 - 2.2 * dt);
      ship.vy *= Math.max(0, 1 - 2.2 * dt);
    }

    // Gentle pull of Lumen, the star at the system's heart.
    const starD = distance(ship.x, ship.y, STAR.x, STAR.y);
    if (starD > STAR.radius + 60) {
      const pull = 9000 / (starD * starD) * 1000;
      ship.vx += ((STAR.x - ship.x) / starD) * pull * dt * 0.12;
      ship.vy += ((STAR.y - ship.y) / starD) * pull * dt * 0.12;
    }

    // Autopilot: a clicked world steers the nose until the pilot takes over.
    if (state.target && !input.thrust && input.turn === 0) {
      const want = Math.atan2(state.target.y - ship.y, state.target.x - ship.x);
      let diff = want - ship.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      ship.angle += Math.max(-2.2 * dt, Math.min(2.2 * dt, diff));
    }

    ship.vx *= Math.max(0, 1 - SHIP.drag * dt);
    ship.vy *= Math.max(0, 1 - SHIP.drag * dt);
    const speed = Math.hypot(ship.vx, ship.vy);
    if (speed > SHIP.maxSpeed) {
      ship.vx = (ship.vx / speed) * SHIP.maxSpeed;
      ship.vy = (ship.vy / speed) * SHIP.maxSpeed;
    }
    ship.x += ship.vx * dt;
    ship.y += ship.vy * dt;
    ship.x = Math.max(40, Math.min(WORLD_WIDTH - 40, ship.x));
    ship.y = Math.max(40, Math.min(WORLD_HEIGHT - 40, ship.y));
    if (ship.invulnerable > 0) ship.invulnerable -= dt;

    // Survey in progress: hold near the world and the drones do their work.
    if (state.survey) {
      const p = state.survey.planet;
      state.survey.progress += dt / SURVEY_SECONDS;
      if (distance(ship.x, ship.y, p.x, p.y) > p.radius + SCAN_RANGE + 60) {
        state.survey = null;
        state.message = 'Survey broken — drifted out of range';
        state.messageTime = 2;
        log.add(state.sol, `Survey of ${p.name} broken off.`, 'warn');
      } else if (state.survey.progress >= 1) {
        state.survey = null;
        events |= finishSurvey(p);
      }
    }

    // Docking home refuels; flying into the star or a world is a hard stop.
    if (distance(ship.x, ship.y, HOME.x, HOME.y) < HOME.radius + DOCK_RANGE * 0.4) {
      if (ship.fuel < SHIP.fuel - 1 || ship.hull < SHIP.hull) events |= dockHome();
      else if (state.crystals >= WIN_CRYSTALS && state.artifacts >= WIN_ARTIFACTS) events |= dockHome();
    }
    if (starD < STAR.radius + SHIP.radius) {
      ship.hull = 0;
      state.over = true;
      log.add(state.sol, 'The Kestrel flew into Lumen. The voyage ends in light.', 'warn');
      return EVENT_OVER;
    }
    for (const p of state.planets) {
      if (distance(ship.x, ship.y, p.x, p.y) < p.radius + SHIP.radius - 4 && ship.invulnerable <= 0) {
        ship.hull -= 18;
        ship.invulnerable = 1.2;
        ship.vx = -ship.vx * 0.6;
        ship.vy = -ship.vy * 0.6;
        addParticles(ship.x, ship.y, 18, '#ffb347', 160);
        log.add(state.sol, `Hull scrape on ${p.name} — hull ${Math.max(0, Math.round(ship.hull))}%.`, 'warn');
        events |= EVENT_HIT;
        if (ship.hull <= 0) {
          state.over = true;
          return EVENT_OVER;
        }
      }
    }

    // Asteroids drift and hurt.
    for (const a of state.asteroids) {
      a.x += a.vx * dt;
      a.y += a.vy * dt;
      a.angle += a.spin * dt;
      if (a.x < ASTEROID_BELT.x - ASTEROID_BELT.rx - 60) a.vx = Math.abs(a.vx);
      if (a.x > ASTEROID_BELT.x + ASTEROID_BELT.rx + 60) a.vx = -Math.abs(a.vx);
      if (a.y < ASTEROID_BELT.y - ASTEROID_BELT.ry - 60) a.vy = Math.abs(a.vy);
      if (a.y > ASTEROID_BELT.y + ASTEROID_BELT.ry + 60) a.vy = -Math.abs(a.vy);
      if (ship.invulnerable <= 0 && distance(ship.x, ship.y, a.x, a.y) < a.r + SHIP.radius - 2) {
        ship.hull -= 12;
        ship.invulnerable = 1.2;
        ship.vx += (ship.x - a.x) * 2;
        ship.vy += (ship.y - a.y) * 2;
        addParticles(ship.x, ship.y, 16, '#c9c9d6', 150);
        log.add(state.sol, `Asteroid strike in the belt — hull ${Math.max(0, Math.round(ship.hull))}%.`, 'warn');
        events |= EVENT_HIT;
        if (ship.hull <= 0) {
          state.over = true;
          return EVENT_OVER;
        }
      }
    }

    // Out of fuel with no way home: adrift is the end.
    if (ship.fuel <= 0 && speed < 8 && distance(ship.x, ship.y, HOME.x, HOME.y) > 200) {
      state.over = true;
      log.add(state.sol, 'Adrift, out of fuel, far from home.', 'warn');
      return EVENT_OVER;
    }

    if (state.scanPulse > 0) state.scanPulse = Math.max(0, state.scanPulse - dt * 1.4);
    if (state.messageTime > 0) state.messageTime -= dt;
    for (let i = state.particles.length - 1; i >= 0; i -= 1) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }
    return events;
  }

  function selectAt(worldX, worldY) {
    const near = nearestBody(worldX, worldY);
    if (!near.isHome && near.d < 120) {
      state.target = near.body;
      state.message = `${near.body.name} targeted — ${near.body.blurb}`;
      state.messageTime = 3;
      return near.body;
    }
    state.target = { x: worldX, y: worldY, name: 'Nav point' };
    state.message = 'Nav point set — autopilot holds the heading';
    state.messageTime = 2;
    return state.target;
  }

  function cycleTarget() {
    const list = state.planets.filter((p) => !p.surveyed);
    const next = list.length > 0 ? list[0] : state.planets[0];
    state.target = next;
    state.message = `${next.name} targeted`;
    state.messageTime = 2;
  }

  reset();
  return {
    get state() { return state; },
    reset, step, scanNearest, selectAt, cycleTarget, nearestBody, startSurvey,
  };
}
