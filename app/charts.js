// Home Ledger charts: small SVG builders, no chart library.
//
// Every chart is drawn from the numbers it is handed, so a bar can
// never disagree with the table beside it. All money values are
// dollars; the callers pass already-computed figures.

const CHART_GREEN = '#1d5c43';
const CHART_AMBER = '#d9930d';
const CHART_SAND = '#e8ddc9';
const CHART_GREY = '#8a8378';

// Escape text that goes inside an SVG label.
function svgText(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// Short dollar label: 1850 -> "$1,850", 86 -> "$86".
function shortMoney(n) {
  return '$' + Math.round(n).toLocaleString('en-US');
}

// Horizontal budget-vs-actual bars, one row per category.
// rows: [{ label, budget, actual }]
// The actual bar is green while it is inside budget and amber once it
// passes it; a thin tick marks the budget line.
function budgetBars(rows, width) {
  const w = width || 560;
  const rowH = 34;
  const labelW = 118;
  // Leave room on the right for the "$actual / $budget" label, which
  // runs about 100 px at this font size; a smaller reserve clips it
  // at the edge of the SVG.
  const barW = w - labelW - 122;
  const max = Math.max.apply(null, rows.map(function (r) {
    return Math.max(r.budget, r.actual);
  }));
  const h = rows.length * rowH + 8;
  let out = '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Budget versus actual spending by category">';
  rows.forEach(function (r, i) {
    const y = 8 + i * rowH;
    const actualW = Math.max(2, (r.actual / max) * barW);
    const budgetX = labelW + (r.budget / max) * barW;
    const over = r.actual > r.budget;
    out += '<text x="0" y="' + (y + 15) + '" class="chart-label">' + svgText(r.label) + '</text>';
    out += '<rect x="' + labelW + '" y="' + (y + 4) + '" width="' + barW + '" height="14" rx="3" fill="' + CHART_SAND + '"/>';
    out += '<rect x="' + labelW + '" y="' + (y + 4) + '" width="' + actualW.toFixed(1) + '" height="14" rx="3" fill="' + (over ? CHART_AMBER : CHART_GREEN) + '"/>';
    out += '<line x1="' + budgetX.toFixed(1) + '" y1="' + (y + 1) + '" x2="' + budgetX.toFixed(1) + '" y2="' + (y + 21) + '" stroke="#3d3a33" stroke-width="2"/>';
    out += '<text x="' + (labelW + barW + 8) + '" y="' + (y + 15) + '" class="chart-value">' + shortMoney(r.actual) + ' / ' + shortMoney(r.budget) + '</text>';
  });
  return out + '</svg>';
}

// Six-month grouped bars (income vs spending) with a savings line.
// rows: [{ month, income, spending, saved }]
function trendChart(rows, width) {
  const w = width || 560;
  const h = 260;
  const padL = 44;
  const padB = 28;
  const padT = 26;
  const plotW = w - padL - 12;
  const plotH = h - padT - padB;
  const max = Math.max.apply(null, rows.map(function (r) {
    return Math.max(r.income, r.spending);
  })) * 1.08;
  const groupW = plotW / rows.length;
  const barW = Math.min(26, groupW / 3.4);
  const y = function (v) { return padT + plotH - (v / max) * plotH; };
  let out = '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Income versus spending for the last six months, with a savings line">';
  for (let g = 0; g <= 4; g++) {
    const gv = (max / 1.08 / 4) * g;
    const gy = y(gv);
    out += '<line x1="' + padL + '" y1="' + gy.toFixed(1) + '" x2="' + (w - 12) + '" y2="' + gy.toFixed(1) + '" stroke="#e3d9c2" stroke-width="1"/>';
    out += '<text x="' + (padL - 6) + '" y="' + (gy + 4).toFixed(1) + '" class="chart-axis" text-anchor="end">' + shortMoney(gv) + '</text>';
  }
  let line = '';
  rows.forEach(function (r, i) {
    const cx = padL + groupW * i + groupW / 2;
    const x1 = cx - barW - 2;
    const x2 = cx + 2;
    out += '<rect x="' + x1.toFixed(1) + '" y="' + y(r.income).toFixed(1) + '" width="' + barW + '" height="' + (y(0) - y(r.income)).toFixed(1) + '" rx="2" fill="' + CHART_GREEN + '"/>';
    out += '<rect x="' + x2.toFixed(1) + '" y="' + y(r.spending).toFixed(1) + '" width="' + barW + '" height="' + (y(0) - y(r.spending)).toFixed(1) + '" rx="2" fill="' + CHART_SAND + '"/>';
    out += '<text x="' + cx.toFixed(1) + '" y="' + (h - 8) + '" class="chart-axis" text-anchor="middle">' + svgText(r.month) + '</text>';
    const sy = y(r.saved);
    line += (i === 0 ? 'M' : 'L') + cx.toFixed(1) + ' ' + sy.toFixed(1) + ' ';
    out += '<circle cx="' + cx.toFixed(1) + '" cy="' + sy.toFixed(1) + '" r="4" fill="' + CHART_AMBER + '" stroke="#fffdf6" stroke-width="1.5"/>';
  });
  out += '<path d="' + line + '" fill="none" stroke="' + CHART_AMBER + '" stroke-width="2.5"/>';
  out += '<text x="' + padL + '" y="14" class="chart-legend"><tspan fill="' + CHART_GREEN + '">■</tspan> Income&#160;&#160;<tspan fill="#c9b98f">■</tspan> Spending&#160;&#160;<tspan fill="' + CHART_AMBER + '">●</tspan> Saved (line)</text>';
  return out + '</svg>';
}

// Simple horizontal share bars for the Reports page: one bar per
// category showing its share of November spending, excluding the
// automatic savings transfer so the picture is about what was spent.
// rows: [{ label, amount, share }] where share is 0..1.
function shareBars(rows, width) {
  const w = width || 560;
  const rowH = 30;
  const labelW = 118;
  const barW = w - labelW - 64;
  const h = rows.length * rowH + 8;
  let out = '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Share of November spending by category">';
  rows.forEach(function (r, i) {
    const y = 8 + i * rowH;
    const bw = Math.max(2, r.share * barW);
    out += '<text x="0" y="' + (y + 14) + '" class="chart-label">' + svgText(r.label) + '</text>';
    out += '<rect x="' + labelW + '" y="' + (y + 4) + '" width="' + barW + '" height="12" rx="3" fill="' + CHART_SAND + '"/>';
    out += '<rect x="' + labelW + '" y="' + (y + 4) + '" width="' + bw.toFixed(1) + '" height="12" rx="3" fill="' + CHART_GREEN + '"/>';
    out += '<text x="' + (labelW + barW + 8) + '" y="' + (y + 14) + '" class="chart-value">' + (r.share * 100).toFixed(1) + '%</text>';
  });
  return out + '</svg>';
}
