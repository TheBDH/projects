/* ============================================================
   Data Desk charts — self-contained SVG, drawn to mirror the
   Datawrapper look in the mockup. Text stays placeholder; the
   series shapes approximate the figures shown.
   ============================================================ */

const SERIF = 'Georgia, "Times New Roman", serif';

/* ---------- tiny SVG helpers ---------- */

function svgOpen(w, h) {
  return `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" role="img">`;
}

function linePath(points) {
  return points
    .map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`)
    .join(" ");
}

// map a value within [min,max] onto a pixel range [p0,p1]
function scale(v, min, max, p0, p1) {
  return p0 + ((v - min) / (max - min)) * (p1 - p0);
}

/* ============================================================
   LINE CHART (single or multi series)
   ============================================================ */

// split text into lines of at most maxChars characters, breaking at spaces
function wrapWords(text, maxChars) {
  const lines = [];
  let cur = "";
  text.split(" ").forEach((word) => {
    if (cur && (cur + " " + word).length > maxChars) {
      lines.push(cur);
      cur = word;
    } else {
      cur = cur ? cur + " " + word : word;
    }
  });
  if (cur) lines.push(cur);
  return lines;
}

function lineChart(cfg) {
  const W = 660;
  const H = 300;
  const m = { top: 14, right: cfg.rightLabels ? 150 : 24, bottom: 30, left: 34 };
  const plotL = m.left;
  const plotR = W - m.right;
  const plotT = m.top;
  const plotB = H - m.bottom;

  const years = cfg.years;
  const xOf = (i) => scale(i, 0, years.length - 1, plotL, plotR);
  const yOf = (v) => scale(v, cfg.yMin, cfg.yMax, plotB, plotT);

  let s = svgOpen(W, H);

  // horizontal gridlines + y labels
  s += `<g class="grid">`;
  cfg.yTicks.forEach((t) => {
    const y = yOf(t);
    s += `<line x1="${plotL}" x2="${plotR}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}"${
      t === 0 ? ' class="baseline"' : ""
    }/>`;
  });
  s += `</g>`;

  s += `<g class="axis">`;
  cfg.yTicks.forEach((t) => {
    const y = yOf(t);
    s += `<text x="${plotL - 8}" y="${(y + 3.5).toFixed(1)}" text-anchor="end">${t}</text>`;
  });
  // x labels (every other year to avoid crowding)
  years.forEach((yr, i) => {
    if (i % 2 !== 0 && i !== years.length - 1) return;
    s += `<text x="${xOf(i).toFixed(1)}" y="${H - 10}" text-anchor="middle">${yr}</text>`;
  });
  s += `</g>`;

  // series
  cfg.series.forEach((ser) => {
    const pts = ser.values.map((v, i) => [xOf(i), yOf(v)]);

    if (ser.area) {
      const base = yOf(cfg.yMin);
      const areaPts = [[pts[0][0], base], ...pts, [pts[pts.length - 1][0], base]];
      s += `<path d="${linePath(areaPts)} Z" fill="${ser.color}" fill-opacity="0.16"/>`;
    }

    s += `<path d="${linePath(pts)}" fill="none" stroke="${ser.color}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`;

    // dots
    pts.forEach((p) => {
      s += `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2.6" fill="${ser.color}"/>`;
    });

    // right-hand series label
    if (cfg.rightLabels) {
      const last = pts[pts.length - 1];
      // SVG text doesn't wrap, so break long labels into lines that fit the right margin
      const lines = wrapWords(ser.label, 22);
      const lineH = 13;
      const x = plotR + 8;
      const y0 = last[1] + 3.5 - ((lines.length - 1) * lineH) / 2; // center the block on the last point
      s += `<text class="series-label" x="${x}" y="${y0.toFixed(1)}" style="fill:${ser.color}">`;
      lines.forEach((ln, i) => {
        s += `<tspan x="${x}" dy="${i === 0 ? 0 : lineH}">${ln}</tspan>`;
      });
      s += `</text>`;
    }
  });

  s += `</svg>`;
  return s;
}

/* ============================================================
   GROUPED BAR CHART
   ============================================================ */

function groupedBars(cfg) {
  const W = 660;
  const H = 320;
  const m = { top: 18, right: 16, bottom: 30, left: 30 };
  const plotL = m.left;
  const plotR = W - m.right;
  const plotT = m.top;
  const plotB = H - m.bottom;

  const groups = cfg.groups; // [{label, values:[...]}]
  const nSeries = cfg.series.length;
  const groupW = (plotR - plotL) / groups.length;
  const innerPad = groupW * 0.16;
  const barW = (groupW - innerPad) / nSeries;

  const yOf = (v) => scale(v, cfg.yMin, cfg.yMax, plotB, plotT);
  const zero = yOf(0);

  let s = svgOpen(W, H);

  // gridlines
  s += `<g class="grid">`;
  cfg.yTicks.forEach((t) => {
    const y = yOf(t);
    s += `<line x1="${plotL}" x2="${plotR}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}"${
      t === 0 ? ' class="baseline"' : ""
    }/>`;
  });
  s += `</g>`;

  s += `<g class="axis">`;
  cfg.yTicks.forEach((t) => {
    const y = yOf(t);
    s += `<text x="${plotL - 7}" y="${(y + 3.5).toFixed(1)}" text-anchor="end">${t}</text>`;
  });
  s += `</g>`;

  // bars
  groups.forEach((g, gi) => {
    const gx = plotL + gi * groupW + innerPad / 2;
    g.values.forEach((v, si) => {
      const x = gx + si * barW;
      const y = yOf(Math.max(v, 0));
      const h = Math.abs(zero - yOf(v));
      s += `<rect x="${(x + 1).toFixed(1)}" y="${y.toFixed(1)}" width="${(barW - 2).toFixed(
        1
      )}" height="${h.toFixed(1)}" fill="${cfg.series[si].color}"/>`;

      // value label on tallest / first series bars to echo the mockup
      if (cfg.labelSeries && cfg.labelSeries.includes(si)) {
        const ly = v >= 0 ? y - 3 : yOf(v) + 10;
        s += `<text x="${(x + barW / 2).toFixed(1)}" y="${ly.toFixed(
          1
        )}" text-anchor="middle" style="fill:#2b2320;font-size:9px;font-family:${SERIF}">${v}</text>`;
      }
    });

    // group (year) label
    s += `<text class="axis-x" x="${(gx + (groupW - innerPad) / 2).toFixed(1)}" y="${
      H - 10
    }" text-anchor="middle" style="fill:#2b2320;font-size:11px;font-family:${SERIF}">${g.label}</text>`;
  });

  s += `</svg>`;
  return s;
}

/* ============================================================
   figure assembly
   ============================================================ */

function legendHTML(series) {
  return (
    `<div class="chart__legend">` +
    series.map((ser) => `<span><i style="background:${ser.color}"></i>${ser.label}</span>`).join("") +
    `</div>`
  );
}

function renderFigure(id, parts) {
  const fig = document.getElementById(id);
  if (!fig) return;
  fig.innerHTML = parts.join("");
}

/* ---------- Chart 4: S&P 500 vs Brown ---------- */

const spYears = [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026];

renderFigure("chart-sp500", [
  `<figcaption class="chart__title">In the past 10 fiscal years, S&amp;P 500 return rates were farthest from the University's return rates in 2023</figcaption>`,
  `<p class="chart__sub">Endowment return rates and S&amp;P 500 return rates by fiscal year from 2016 to 2026.</p>`,
  lineChart({
    years: spYears,
    yMin: -20,
    yMax: 60,
    yTicks: [-20, 0, 20, 40, 60],
    rightLabels: true,
    series: [
      {
        label: "S&P 500 Return",
        color: "#8f2d3f",
        values: [1.7, 15.5, 12.2, 8.2, 5.4, 38.6, -11.9, 17.6, 22.7, 13.0, 14.5],
      },
      {
        label: "Brown Return",
        color: "#6d574a",
        values: [-1.0, 13.4, 12.4, 5.8, 12.1, 51.5, -4.6, 9.0, 12.0, 16.0, 20.0],
      },
    ],
  }),
  `<p class="chart__note">Return rates were calculated from the closing price on June 30. If there was no available data for the closing price, then the previous day was used. Brown's return rates are reported in Brown news articles.</p>`,
  `<p class="chart__credit">Chart: Alex Chen and Rohan Khar · Source: Yahoo S&amp;P 500 Historical Data · Created with Datawrapper</p>`,
]);
