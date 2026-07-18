/* ============================================================
   Heatmap — GitHub-style contribution grid
   ============================================================
   Reads `data-heatmap` (JSON array of {date, minutes}) from a
   container and renders 7-row × N-column grid of colored squares.
   Level buckets:
     0 → no practice
     1 → 1–15 min
     2 → 16–30 min
     3 → 31–60 min
     4 → 60+ min
   Weeks flow left-to-right (columns), days top-to-bottom (rows).
   ============================================================ */

function minutesToLevel(m) {
  if (!m) return 0;
  if (m <= 15) return 1;
  if (m <= 30) return 2;
  if (m <= 60) return 3;
  return 4;
}

function renderHeatmap(el) {
  const raw = el.getAttribute('data-heatmap');
  if (!raw) return;
  let data;
  try { data = JSON.parse(raw); } catch { return; }
  if (!Array.isArray(data) || data.length === 0) return;

  // The grid's day-of-week alignment needs the first cell placed at
  // the correct row so Sunday is always in row 0. Pad the start with
  // blank cells if the first date isn't a Sunday.
  const firstDate = new Date(data[0].date);
  const firstDow = firstDate.getDay();  // 0 = Sunday
  const pads = firstDow;

  el.innerHTML = '';
  el.style.gridTemplateRows = 'repeat(7, auto)';

  for (let i = 0; i < pads; i++) {
    const empty = document.createElement('span');
    empty.className = 'heat-cell';
    empty.style.visibility = 'hidden';
    el.appendChild(empty);
  }

  for (const d of data) {
    const level = minutesToLevel(d.minutes);
    const cell = document.createElement('span');
    cell.className = 'heat-cell';
    cell.setAttribute('data-level', String(level));
    cell.title = `${d.date} · ${d.minutes || 0} min`;
    el.appendChild(cell);
  }
}

window.renderHeatmap = renderHeatmap;
