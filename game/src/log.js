// The expedition log: every discovery, warning and decision, timestamped by sol,
// kept short enough to read at a glance on the right of the screen.
export const LOG_MAX = 9;

export function createLog() {
  const entries = [];
  function add(sol, text, kind) {
    entries.push({ sol, text, kind: kind || 'info' });
    if (entries.length > LOG_MAX) entries.shift();
  }
  function clear() {
    entries.length = 0;
  }
  return { entries, add, clear };
}
