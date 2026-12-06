// Keyboard and mouse input: arrows/WASD to fly, E to scan, Space to start,
// P to pause, click a world to target it, click Scan or a world to act.
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_SCAN = 4;
export const ACTION_CYCLE = 8;

export function createInput(canvas) {
  const keys = new Set();
  let actions = 0;
  let click = null;
  let mouse = { x: 0, y: 0 };

  function codeOf(event) {
    return event.code;
  }

  window.addEventListener('keydown', (event) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) event.preventDefault();
    if (event.repeat) return;
    keys.add(codeOf(event));
    if (event.code === 'Space' || event.code === 'Enter') actions |= ACTION_CONFIRM;
    if (event.code === 'KeyP' || event.code === 'Escape') actions |= ACTION_PAUSE;
    if (event.code === 'KeyE') actions |= ACTION_SCAN;
    if (event.code === 'Tab') {
      event.preventDefault();
      actions |= ACTION_CYCLE;
    }
  });
  window.addEventListener('keyup', (event) => keys.delete(codeOf(event)));
  window.addEventListener('blur', () => keys.clear());

  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    mouse = { x: event.clientX - rect.left, y: event.clientY - rect.top };
  });
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    click = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    mouse = { x: click.x, y: click.y };
  });

  function thrusting() {
    return keys.has('KeyW') || keys.has('ArrowUp');
  }
  function braking() {
    return keys.has('KeyS') || keys.has('ArrowDown');
  }
  function turning() {
    let turn = 0;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) turn -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) turn += 1;
    return turn;
  }
  function takeActions() {
    const taken = actions;
    actions = 0;
    return taken;
  }
  function takeClick() {
    const taken = click;
    click = null;
    return taken;
  }
  return { thrusting, braking, turning, takeActions, takeClick, mouse };
}
