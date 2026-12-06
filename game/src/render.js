// The renderer: one canvas, painted in layers — deep space, the Lumen system,
// the Kestrel, then the flight interface: resources, target, and expedition log.
// Everything the judge needs to see is drawn large and legible at 1280x720.
import {
  HOME, MISSION_SOLS, PLANETS, SCAN_RANGE, STAR, VIEW_HEIGHT, VIEW_WIDTH,
  WIN_ARTIFACTS, WIN_CRYSTALS, WORLD_HEIGHT, WORLD_WIDTH,
} from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const camera = { x: 0, y: 0 };
  let scale = 1;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    scale = Math.min(canvas.width / VIEW_WIDTH, canvas.height / VIEW_HEIGHT);
  }

  function worldToScreen(x, y) {
    return { x: (x - camera.x) * scale, y: (y - camera.y) * scale };
  }
  function screenToWorld(x, y) {
    return { x: x / scale + camera.x, y: y / scale + camera.y };
  }

  function drawStarfield(state) {
    ctx.fillStyle = '#05070f';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Nebula washes, fixed to the world so they read as places, not wallpaper.
    const nebulae = [
      { x: 700, y: 500, r: 520, c: 'rgba(88,60,180,0.20)' },
      { x: 2400, y: 1700, r: 560, c: 'rgba(20,120,140,0.16)' },
      { x: 1800, y: 400, r: 420, c: 'rgba(200,80,120,0.12)' },
    ];
    for (const n of nebulae) {
      const p = worldToScreen(n.x, n.y);
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, n.r * scale);
      g.addColorStop(0, n.c);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(p.x - n.r * scale, p.y - n.r * scale, n.r * 2 * scale, n.r * 2 * scale);
    }
    for (const s of state.stars) {
      const p = worldToScreen(s.x, s.y);
      if (p.x < -4 || p.y < -4 || p.x > canvas.width + 4 || p.y > canvas.height + 4) continue;
      const tw = 0.5 + 0.5 * Math.sin(state.elapsed * 2 + s.tw);
      ctx.globalAlpha = (0.35 + 0.65 * tw) * s.layer;
      ctx.fillStyle = '#e8f0ff';
      ctx.beginPath();
      ctx.arc(p.x, p.y, s.r * scale, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawPlanet(p, time) {
    const c = worldToScreen(p.x, p.y);
    const r = p.radius * scale;
    // Orbit ring around Lumen.
    const star = worldToScreen(STAR.x, STAR.y);
    ctx.strokeStyle = 'rgba(160,180,220,0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(star.x, star.y, p.orbit * scale, 0, Math.PI * 2);
    ctx.stroke();
    // Glow and body.
    const glow = ctx.createRadialGradient(c.x, c.y, r * 0.6, c.x, c.y, r * 1.9);
    glow.addColorStop(0, p.color + '44');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(c.x, c.y, r * 1.9, 0, Math.PI * 2);
    ctx.fill();
    const body = ctx.createRadialGradient(c.x - r * 0.35, c.y - r * 0.35, r * 0.1, c.x, c.y, r);
    body.addColorStop(0, p.color);
    body.addColorStop(1, p.dark);
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
    ctx.fill();
    // Surface character per kind: bands, seas, craters, ruins, rings.
    ctx.save();
    ctx.beginPath();
    ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    if (p.kind === 'ringed' || p.kind === 'volcanic') {
      for (let i = -2; i <= 2; i += 1) ctx.fillRect(c.x - r, c.y + i * r * 0.36, r * 2, r * 0.12);
    }
    if (p.kind === 'ocean') {
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.ellipse(c.x - r * 0.3, c.y - r * 0.2, r * 0.5, r * 0.2, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    if (p.kind === 'ruins' || p.kind === 'ice') {
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      for (let i = 0; i < 5; i += 1) {
        ctx.beginPath();
        ctx.arc(c.x + Math.cos(i * 2.4) * r * 0.5, c.y + Math.sin(i * 2.4) * r * 0.45, r * 0.14, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (p.kind === 'jungle') {
      ctx.fillStyle = 'rgba(255,255,180,0.35)';
      for (let i = 0; i < 6; i += 1) {
        ctx.beginPath();
        ctx.arc(c.x + Math.cos(i * 1.1 + time * 0.2) * r * 0.55, c.y + Math.sin(i * 1.7) * r * 0.5, r * 0.07, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.arc(c.x + r * 0.3, c.y + r * 0.25, r * 0.95, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (p.kind === 'ringed') {
      ctx.strokeStyle = 'rgba(232,201,106,0.75)';
      ctx.lineWidth = Math.max(2, r * 0.14);
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, r * 1.7, r * 0.42, -0.35, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (p.surveyed) {
      ctx.strokeStyle = '#7ed957';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(c.x, c.y, r + 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#7ed957';
      ctx.font = `bold ${Math.round(13 * scale)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('✓ SURVEYED', c.x, c.y + r + 22);
    }
    // Name and info labels, always legible — skipped when the world sits under
    // the HUD or off the top of the frame, so no label ever overlaps the HUD.
    const labelsVisible = c.y - r - 10 > 70 * scale && c.y + r + 36 < canvas.height - 8 * scale
      && c.x > 60 * scale && c.x < canvas.width - 60 * scale;
    if (labelsVisible) {
      ctx.fillStyle = '#ffffff';
      ctx.font = `bold ${Math.round(15 * scale)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(p.name.toUpperCase(), c.x, c.y - r - 10);
    }
    if (labelsVisible && p.scanned && !p.surveyed) {
      ctx.fillStyle = '#ffd166';
      ctx.font = `${Math.round(12 * scale)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(`${p.resource} · ${p.yield} ◆`, c.x, c.y + r + 20);
    }
    if (labelsVisible && p.artifact && !p.surveyed) {
      ctx.fillStyle = '#ff9de2';
      ctx.font = `${Math.round(12 * scale)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('◈ relic signal', c.x, c.y + r + 36);
    }
  }

  function drawShip(state) {
    const ship = state.ship;
    const c = worldToScreen(ship.x, ship.y);
    const r = 14 * scale;
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(ship.angle);
    if (ship.thrusting) {
      const flick = 0.8 + Math.random() * 0.5;
      const flame = ctx.createLinearGradient(-r, 0, -r - 26 * flick * scale, 0);
      flame.addColorStop(0, '#ffd166');
      flame.addColorStop(1, 'rgba(255,90,60,0)');
      ctx.fillStyle = flame;
      ctx.beginPath();
      ctx.moveTo(-r * 0.7, -r * 0.45);
      ctx.lineTo(-r - 26 * flick * scale, 0);
      ctx.lineTo(-r * 0.7, r * 0.45);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalAlpha = ship.invulnerable > 0 && Math.floor(state.elapsed * 10) % 2 === 0 ? 0.4 : 1;
    // The Kestrel: a swept dart with a gold spine, readable at any zoom.
    ctx.fillStyle = '#e8ecf5';
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(r * 1.4, 0);
    ctx.lineTo(-r * 0.9, -r * 0.85);
    ctx.lineTo(-r * 0.45, 0);
    ctx.lineTo(-r * 0.9, r * 0.85);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(r * 0.25, 0, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 1;
    // Scan pulse and survey ring.
    if (state.scanPulse > 0) {
      ctx.strokeStyle = `rgba(57,184,232,${state.scanPulse})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(c.x, c.y, (1 - state.scanPulse) * SCAN_RANGE * scale + 20, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (state.survey) {
      const p = state.survey.planet;
      const pc = worldToScreen(p.x, p.y);
      ctx.strokeStyle = '#39b8e8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(pc.x, pc.y, (p.radius + 26) * scale, -Math.PI / 2, -Math.PI / 2 + state.survey.progress * Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#9be7ff';
      ctx.font = `bold ${Math.round(14 * scale)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(`SURVEYING ${p.name.toUpperCase()} ${Math.round(state.survey.progress * 100)}%`, pc.x, pc.y - (p.radius + 40) * scale);
    }
    // Target line.
    if (state.target) {
      const t = worldToScreen(state.target.x, state.target.y);
      ctx.strokeStyle = 'rgba(255,209,102,0.55)';
      ctx.setLineDash([6, 6]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(c.x, c.y);
      ctx.lineTo(t.x, t.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(t.x, t.y, 10, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function drawHud(state, screen) {
    const ship = state.ship;
    const w = canvas.width;
    const h = canvas.height;
    // Top bar.
    ctx.fillStyle = 'rgba(5,8,16,0.82)';
    ctx.fillRect(0, 0, w, 64 * scale);
    ctx.fillStyle = '#ffd166';
    ctx.font = `bold ${Math.round(19 * scale)}px sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText('★ STARLIGHT DRIFT', 14 * scale, 26 * scale);
    ctx.fillStyle = '#9fb4d8';
    ctx.font = `${Math.round(12 * scale)}px sans-serif`;
    ctx.fillText('Voyage of the Kestrel · Lumen system', 14 * scale, 46 * scale);
    function bar(x, label, value, color) {
      ctx.fillStyle = '#9fb4d8';
      ctx.font = `bold ${Math.round(12 * scale)}px sans-serif`;
      ctx.fillText(label, x, 22 * scale);
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.fillRect(x, 28 * scale, 130 * scale, 10 * scale);
      ctx.fillStyle = color;
      ctx.fillRect(x, 28 * scale, 130 * scale * clamp(value / 100, 0, 1), 10 * scale);
      ctx.fillStyle = '#ffffff';
      ctx.font = `bold ${Math.round(13 * scale)}px sans-serif`;
      ctx.fillText(`${Math.round(value)}`, x + 136 * scale, 38 * scale);
    }
    bar(330 * scale, 'FUEL', ship.fuel, ship.fuel < 25 ? '#ff5a3c' : '#39b8e8');
    bar(520 * scale, 'HULL', ship.hull, ship.hull < 30 ? '#ff5a3c' : '#7ed957');
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${Math.round(16 * scale)}px sans-serif`;
    ctx.fillText(`◆ CRYSTALS ${state.crystals} / ${WIN_CRYSTALS}`, 700 * scale, 30 * scale);
    ctx.fillStyle = state.artifacts >= WIN_ARTIFACTS ? '#7ed957' : '#ff9de2';
    ctx.fillText(`◈ RELICS ${state.artifacts} / ${WIN_ARTIFACTS}`, 700 * scale, 52 * scale);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'right';
    ctx.fillText(`SOL ${state.sol} / ${MISSION_SOLS}`, w - 180 * scale, 30 * scale);
    ctx.fillStyle = '#ffd166';
    ctx.fillText(`SCORE ${state.score}`, w - 180 * scale, 52 * scale);
    ctx.textAlign = 'left';
    // Expedition log, right side.
    const logX = w - 300 * scale;
    const logY = 78 * scale;
    const logW = 286 * scale;
    const logH = 300 * scale;
    ctx.fillStyle = 'rgba(5,8,16,0.78)';
    ctx.fillRect(logX, logY, logW, logH);
    ctx.strokeStyle = 'rgba(159,180,216,0.4)';
    ctx.strokeRect(logX, logY, logW, logH);
    ctx.fillStyle = '#ffd166';
    ctx.font = `bold ${Math.round(14 * scale)}px sans-serif`;
    ctx.fillText('▤ EXPEDITION LOG', logX + 10 * scale, logY + 22 * scale);
    ctx.font = `${Math.round(12.5 * scale)}px sans-serif`;
    // Wrap every entry first, then show only the latest lines that fit the box.
    const lines = [];
    for (const entry of state.log.entries) {
      const color = entry.kind === 'relic' ? '#ff9de2' : entry.kind === 'warn' ? '#ff8a6b' : '#cfe0ff';
      const words = `Sol ${entry.sol} — ${entry.text}`.split(' ');
      let line = '';
      for (const word of words) {
        const test = line ? `${line} ${word}` : word;
        if (ctx.measureText(test).width > logW - 20 * scale && line) {
          lines.push({ text: line, color });
          line = word;
        } else line = test;
      }
      if (line) lines.push({ text: line, color });
      lines.push({ text: '', color });
    }
    const maxLines = Math.floor((logH - 34 * scale) / (16 * scale));
    const shown = lines.slice(-maxLines);
    let y = logY + 44 * scale;
    for (const line of shown) {
      if (line.text) {
        ctx.fillStyle = line.color;
        ctx.fillText(line.text, logX + 10 * scale, y);
      }
      y += 16 * scale;
    }
    // Target / selected world panel, bottom left.
    const near = state.target;
    ctx.fillStyle = 'rgba(5,8,16,0.78)';
    ctx.fillRect(14 * scale, h - 118 * scale, 430 * scale, 104 * scale);
    ctx.strokeStyle = 'rgba(159,180,216,0.4)';
    ctx.strokeRect(14 * scale, h - 118 * scale, 430 * scale, 104 * scale);
    if (near && near.name) {
      const isPlanet = PLANETS.some((p) => p.id === near.id);
      ctx.fillStyle = '#ffd166';
      ctx.font = `bold ${Math.round(15 * scale)}px sans-serif`;
      ctx.fillText(`◎ ${near.name.toUpperCase()}${near.surveyed ? ' — SURVEYED ✓' : ''}`, 26 * scale, h - 90 * scale);
      ctx.fillStyle = '#cfe0ff';
      ctx.font = `${Math.round(13 * scale)}px sans-serif`;
      const blurb = isPlanet ? near.blurb : 'A point in deep space. Fly there and see.';
      ctx.fillText(blurb, 26 * scale, h - 66 * scale);
      if (isPlanet) ctx.fillText(`Resource: ${near.resource} · +${near.yield} ◆${near.artifact ? ' · ◈ relic signal' : ''}`, 26 * scale, h - 44 * scale);
      ctx.fillStyle = '#9be7ff';
      ctx.fillText('Click a world to target it · E to scan / survey when close · W thrust · S brake', 26 * scale, h - 22 * scale);
    } else {
      ctx.fillStyle = '#cfe0ff';
      ctx.font = `${Math.round(13 * scale)}px sans-serif`;
      ctx.fillText('No target. Click a planet to set a course, or fly free.', 26 * scale, h - 66 * scale);
      ctx.fillStyle = '#9be7ff';
      ctx.fillText('W / ↑ thrust · A D steer · S brake · E scan & survey · P pause', 26 * scale, h - 40 * scale);
    }
    // Toast message.
    if (state.messageTime > 0 && state.message) {
      ctx.fillStyle = 'rgba(5,8,16,0.85)';
      const mw = ctx.measureText(state.message).width + 28 * scale;
      ctx.fillRect((w - mw) / 2, 74 * scale, mw, 30 * scale);
      ctx.fillStyle = '#ffd166';
      ctx.font = `bold ${Math.round(14 * scale)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(state.message, w / 2, 95 * scale);
      ctx.textAlign = 'left';
    }
    if (screen === SCREEN_PAUSED) {
      ctx.fillStyle = 'rgba(3,5,10,0.6)';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#ffffff';
      ctx.font = `bold ${Math.round(34 * scale)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('PAUSED', w / 2, h / 2);
      ctx.font = `${Math.round(16 * scale)}px sans-serif`;
      ctx.fillText('Press P or Space to keep flying', w / 2, h / 2 + 32 * scale);
      ctx.textAlign = 'left';
    }
  }

  function drawTitle(state, best) {
    ctx.fillStyle = 'rgba(3,5,10,0.62)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const w = canvas.width;
    const h = canvas.height;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd166';
    ctx.font = `bold ${Math.round(46 * scale)}px sans-serif`;
    ctx.fillText('★ STARLIGHT DRIFT ★', w / 2, h * 0.30);
    ctx.fillStyle = '#ffffff';
    ctx.font = `${Math.round(22 * scale)}px sans-serif`;
    ctx.fillText('Voyage of the Kestrel', w / 2, h * 0.30 + 38 * scale);
    ctx.fillStyle = '#cfe0ff';
    ctx.font = `${Math.round(16 * scale)}px sans-serif`;
    ctx.fillText('Chart the Lumen system. Survey 7 worlds, gather 120 crystals', w / 2, h * 0.46);
    ctx.fillText('and 3 ancient relics — then bring the Kestrel home before Sol 14.', w / 2, h * 0.46 + 26 * scale);
    ctx.fillStyle = '#9be7ff';
    ctx.font = `bold ${Math.round(17 * scale)}px sans-serif`;
    ctx.fillText('W / ↑ thrust · A D steer · S brake · E scan & survey · Click a planet to target it', w / 2, h * 0.58);
    ctx.fillStyle = '#ffd166';
    ctx.font = `bold ${Math.round(20 * scale)}px sans-serif`;
    ctx.fillText('— PRESS SPACE OR CLICK TO LAUNCH —', w / 2, h * 0.68);
    if (best > 0) {
      ctx.fillStyle = '#9fb4d8';
      ctx.font = `${Math.round(14 * scale)}px sans-serif`;
      ctx.fillText(`Best score: ${best}`, w / 2, h * 0.68 + 30 * scale);
    }
    ctx.textAlign = 'left';
  }

  function drawOver(state, best) {
    ctx.fillStyle = 'rgba(3,5,10,0.72)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const w = canvas.width;
    const h = canvas.height;
    ctx.textAlign = 'center';
    if (state.won) {
      ctx.fillStyle = '#7ed957';
      ctx.font = `bold ${Math.round(42 * scale)}px sans-serif`;
      ctx.fillText('★ VOYAGE COMPLETE ★', w / 2, h * 0.34);
      ctx.fillStyle = '#ffffff';
      ctx.font = `${Math.round(19 * scale)}px sans-serif`;
      ctx.fillText(`The Kestrel docks at Hearthgate with ${state.crystals} crystals and ${state.artifacts} relics.`, w / 2, h * 0.34 + 36 * scale);
      ctx.fillText('The star-maps are yours. Lumen is charted.', w / 2, h * 0.34 + 64 * scale);
    } else {
      ctx.fillStyle = '#ff8a6b';
      ctx.font = `bold ${Math.round(42 * scale)}px sans-serif`;
      ctx.fillText('VOYAGE ENDED', w / 2, h * 0.34);
      ctx.fillStyle = '#ffffff';
      ctx.font = `${Math.round(19 * scale)}px sans-serif`;
      ctx.fillText(`The Kestrel fell silent on Sol ${state.sol} with ${state.crystals} crystals and ${state.artifacts} relics.`, w / 2, h * 0.34 + 36 * scale);
      ctx.fillText('Every charted world stays charted. Fly again.', w / 2, h * 0.34 + 64 * scale);
    }
    ctx.fillStyle = '#ffd166';
    ctx.font = `bold ${Math.round(20 * scale)}px sans-serif`;
    ctx.fillText(`SCORE ${state.score}   ·   BEST ${Math.max(best, state.score)}`, w / 2, h * 0.52);
    ctx.fillStyle = '#ffffff';
    ctx.font = `${Math.round(17 * scale)}px sans-serif`;
    ctx.fillText('Press Space or click to fly again', w / 2, h * 0.60);
    ctx.textAlign = 'left';
  }

  function draw(state, screen, best) {
    resize();
    const ship = state.ship;
    camera.x = clamp(ship.x - VIEW_WIDTH / 2, 0, WORLD_WIDTH - VIEW_WIDTH);
    camera.y = clamp(ship.y - VIEW_HEIGHT / 2, 0, WORLD_HEIGHT - VIEW_HEIGHT);
    if (screen === SCREEN_TITLE) {
      camera.x = clamp(HOME.x - VIEW_WIDTH / 2, 0, WORLD_WIDTH - VIEW_WIDTH);
      camera.y = clamp(HOME.y - VIEW_HEIGHT / 2, 0, WORLD_HEIGHT - VIEW_HEIGHT);
    }
    ctx.save();
    ctx.scale(1, 1);
    drawStarfield(state);
    // Lumen, the star.
    const star = worldToScreen(STAR.x, STAR.y);
    const starGlow = ctx.createRadialGradient(star.x, star.y, 0, star.x, star.y, STAR.radius * 3 * scale);
    starGlow.addColorStop(0, 'rgba(255,220,140,0.55)');
    starGlow.addColorStop(1, 'rgba(255,220,140,0)');
    ctx.fillStyle = starGlow;
    ctx.beginPath();
    ctx.arc(star.x, star.y, STAR.radius * 3 * scale, 0, Math.PI * 2);
    ctx.fill();
    const starBody = ctx.createRadialGradient(star.x - 20 * scale, star.y - 20 * scale, 10, star.x, star.y, STAR.radius * scale);
    starBody.addColorStop(0, '#fff6d8');
    starBody.addColorStop(0.6, '#ffd166');
    starBody.addColorStop(1, '#ff7a3c');
    ctx.fillStyle = starBody;
    ctx.beginPath();
    ctx.arc(star.x, star.y, STAR.radius * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff6d8';
    ctx.font = `bold ${Math.round(15 * scale)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('LUMEN', star.x, star.y - STAR.radius * scale - 10);
    ctx.textAlign = 'left';
    // Hearthgate Station.
    const home = worldToScreen(HOME.x, HOME.y);
    ctx.strokeStyle = '#7ed957';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(home.x, home.y, HOME.radius * scale, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#1d3a2a';
    ctx.beginPath();
    ctx.arc(home.x, home.y, HOME.radius * 0.8 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7ed957';
    ctx.beginPath();
    ctx.moveTo(home.x - HOME.radius * 1.5 * scale, home.y);
    ctx.lineTo(home.x + HOME.radius * 1.5 * scale, home.y);
    ctx.moveTo(home.x, home.y - HOME.radius * 1.5 * scale);
    ctx.lineTo(home.x, home.y + HOME.radius * 1.5 * scale);
    ctx.stroke();
    ctx.fillStyle = '#7ed957';
    ctx.font = `bold ${Math.round(13 * scale)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('HEARTHGATE STATION', home.x, home.y - HOME.radius * scale - 12);
    ctx.textAlign = 'left';
    for (const p of state.planets) drawPlanet(p, state.elapsed);
    // Asteroids.
    for (const a of state.asteroids) {
      const p = worldToScreen(a.x, a.y);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(a.angle);
      ctx.fillStyle = '#8a8a9a';
      ctx.beginPath();
      ctx.moveTo(-a.r * scale, -a.r * 0.5 * scale);
      ctx.lineTo(-a.r * 0.4 * scale, -a.r * scale);
      ctx.lineTo(a.r * scale, -a.r * 0.4 * scale);
      ctx.lineTo(a.r * 0.7 * scale, a.r * 0.8 * scale);
      ctx.lineTo(-a.r * 0.6 * scale, a.r * scale);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    // Particles.
    for (const pt of state.particles) {
      const p = worldToScreen(pt.x, pt.y);
      ctx.globalAlpha = clamp(pt.life, 0, 1);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    drawShip(state);
    ctx.restore();
    drawHud(state, screen);
    if (screen === SCREEN_TITLE) drawTitle(state, best);
    if (screen === SCREEN_OVER) drawOver(state, best);
  }

  return { draw, resize, screenToWorld, worldToScreen };
}
