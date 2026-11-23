const creditDiv = document.getElementById("current-credit");
const steps = document.querySelectorAll(".step");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if ("scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}

/* ---------- bill texture ----------
   Both bill graphics slice up one bill image. Drop a sepia scan of a bill at
   assets/dollar.jpg (landscape, ~2.35:1) and it's used automatically; until
   then a drawn placeholder bill stands in. */

const BILL_SRC = "assets/dollar.jpg";
const BILL_RATIO = 2.35;

function drawPlaceholderBill() {
  const W = 1200;
  const H = Math.round(W / BILL_RATIO);
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  const ink = "#5f4f43";
  const paper = "#e3d7c3";

  g.fillStyle = paper;
  g.fillRect(0, 0, W, H);

  // fine engraving lines across the whole note
  g.strokeStyle = "rgba(95, 79, 67, 0.16)";
  g.lineWidth = 1;
  for (let y = 0; y < H; y += 5) {
    g.beginPath();
    for (let x = 0; x <= W; x += 8) {
      const yy = y + Math.sin(x / 22 + y / 9) * 1.6;
      x === 0 ? g.moveTo(x, yy) : g.lineTo(x, yy);
    }
    g.stroke();
  }

  // borders
  g.strokeStyle = ink;
  g.lineWidth = 9;
  g.strokeRect(22, 22, W - 44, H - 44);
  g.lineWidth = 2;
  g.strokeRect(38, 38, W - 76, H - 76);

  // guilloche band inside the border
  g.strokeStyle = "rgba(95, 79, 67, 0.55)";
  g.lineWidth = 1;
  for (let k = 0; k < 4; k++) {
    g.beginPath();
    for (let x = 40; x <= W - 40; x += 3) {
      const y = 48 + Math.sin(x / 7 + k) * 5;
      x === 40 ? g.moveTo(x, y) : g.lineTo(x, y);
    }
    g.stroke();
    g.beginPath();
    for (let x = 40; x <= W - 40; x += 3) {
      const y = H - 48 + Math.sin(x / 7 + k) * 5;
      x === 40 ? g.moveTo(x, y) : g.lineTo(x, y);
    }
    g.stroke();
  }

  // corner numerals
  g.textAlign = "center";
  g.textBaseline = "middle";
  [
    [110, 105],
    [W - 110, 105],
    [110, H - 105],
    [W - 110, H - 105],
  ].forEach(([x, y]) => {
    g.fillStyle = "#d3c4ab";
    g.beginPath();
    g.arc(x, y, 52, 0, Math.PI * 2);
    g.fill();
    g.lineWidth = 3;
    g.strokeStyle = ink;
    g.stroke();
    g.fillStyle = ink;
    g.font = "bold 72px Georgia, serif";
    g.fillText("1", x, y + 4);
  });

  // portrait oval
  const cx = W / 2;
  const cy = H / 2 + 4;
  g.save();
  g.beginPath();
  g.ellipse(cx, cy, 135, 165, 0, 0, Math.PI * 2);
  g.clip();
  const bg = g.createRadialGradient(cx, cy - 20, 20, cx, cy, 180);
  bg.addColorStop(0, "#cdbca2");
  bg.addColorStop(1, "#7b6a5b");
  g.fillStyle = bg;
  g.fillRect(cx - 140, cy - 170, 280, 340);
  g.strokeStyle = "rgba(60, 48, 40, 0.35)";
  for (let y = cy - 170; y < cy + 170; y += 4) {
    g.beginPath();
    g.moveTo(cx - 140, y);
    g.lineTo(cx + 140, y);
    g.stroke();
  }
  // shoulders, head, hair
  g.fillStyle = "#4b3d33";
  g.beginPath();
  g.ellipse(cx, cy + 165, 120, 85, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#4b3d33";
  g.beginPath();
  g.ellipse(cx, cy - 15, 56, 74, 0, 0, Math.PI * 2);
  g.fill();
  g.fillRect(cx - 26, cy + 40, 52, 50);
  g.restore();
  g.lineWidth = 6;
  g.strokeStyle = ink;
  g.beginPath();
  g.ellipse(cx, cy, 135, 165, 0, 0, Math.PI * 2);
  g.stroke();

  // seals
  const seal = (x, y, label) => {
    g.lineWidth = 3;
    g.strokeStyle = ink;
    g.beginPath();
    g.arc(x, y, 48, 0, Math.PI * 2);
    g.stroke();
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 18) {
      g.beginPath();
      g.moveTo(x + Math.cos(a) * 48, y + Math.sin(a) * 48);
      g.lineTo(x + Math.cos(a) * 56, y + Math.sin(a) * 56);
      g.stroke();
    }
    g.fillStyle = ink;
    g.font = "bold 46px Georgia, serif";
    g.fillText(label, x, y + 3);
  };
  seal(W * 0.3, H / 2 + 10, "A");
  seal(W * 0.72, H / 2 + 30, "$");

  // lettering
  g.fillStyle = ink;
  g.font = "bold 40px Georgia, serif";
  g.fillText("THE UNITED STATES OF AMERICA", cx, 96);
  g.font = "italic 20px Georgia, serif";
  g.fillText("FEDERAL RESERVE NOTE", cx, 60);
  g.font = "bold 46px Georgia, serif";
  g.fillText("ONE DOLLAR", cx, H - 82);
  g.font = "26px Georgia, serif";
  g.fillText("A 26112025 A", W * 0.24, 150);
  g.fillText("A 26112025 A", W * 0.78, H - 135);

  return c;
}

// the snake runs top-to-bottom, so it slices a copy turned on its side
function rotateTexture(src) {
  const c = document.createElement("canvas");
  c.width = src.height;
  c.height = src.width;
  const g = c.getContext("2d");
  g.translate(c.width, 0);
  g.rotate(Math.PI / 2);
  g.drawImage(src, 0, 0);
  return c;
}

let bill = drawPlaceholderBill();
let billTall = rotateTexture(bill);

const img = new Image();
img.onload = () => {
  const c = document.createElement("canvas");
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  c.getContext("2d").drawImage(img, 0, 0);
  bill = c;
  billTall = rotateTexture(c);
  drawWave(lastT);
  drawSnake();
};
img.src = BILL_SRC;

/* ---------- shared drawing helpers ---------- */

// fixed jitter per slice so the stair-stepping stays put between frames
function jitter(i) {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s) - 0.5;
}

function fitCanvas(canvas) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const { width, height } = canvas.getBoundingClientRect();
  if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
  }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);
  return { ctx, w: width, h: height };
}

const PAPER_EDGE = "#efe8dd";

/* ---------- hero: horizontal wave of sliced bills ---------- */

const waveCanvas = document.getElementById("bill-wave");
let lastT = 0;

function drawWave(t) {
  lastT = t;
  const { ctx, w, h } = fitCanvas(waveCanvas);
  if (!w || !h) return;

  // bills chain end to end across the page, as tall as the wave allows
  const bh = Math.min(h * 0.55, (w / BILL_RATIO) * 0.75);
  const bw = bh * BILL_RATIO;
  const amp = Math.max(8, (h - bh) / 2 - 8);
  const sliceW = w < 600 ? 9 : 14;
  const wavelength = Math.max(w * 0.85, 420);
  const phase = t * 0.00045 + window.scrollY * 0.004;
  const start = (w - bw * Math.ceil(w / bw)) / 2; // center the chain

  for (let i = 0, x = start; x < w; i++, x += sliceW) {
    const arg = (2 * Math.PI * x) / wavelength + phase;
    const y = h / 2 - bh / 2 + amp * Math.sin(arg) + jitter(i) * 10;
    const fold = Math.cos(arg); // slope of the wave: steeper means more folded
    const sh = bh * (1 - 0.06 * Math.abs(fold));
    const sy = y + (bh - sh) / 2;

    const u = (((x - start) % bw) + bw) % bw;
    const srcX = (u / bw) * bill.width;
    const srcW = (sliceW / bw) * bill.width;

    ctx.fillStyle = PAPER_EDGE;
    ctx.fillRect(x, sy - 2, sliceW, sh + 4);
    ctx.drawImage(bill, srcX, 0, Math.min(srcW, bill.width - srcX), bill.height, x, sy, sliceW, sh);

    ctx.fillStyle = `rgba(40, 30, 24, ${(0.28 * Math.max(0, fold)).toFixed(3)})`;
    ctx.fillRect(x, sy, sliceW, sh);
    ctx.fillStyle = "rgba(0, 0, 0, 0.18)";
    ctx.fillRect(x + sliceW - 1, sy, 1, sh);
  }
}

/* ---------- story: column of bills snaking down behind the cards ---------- */

const story = document.getElementById("story");
const snakeCanvas = document.getElementById("bill-snake");

function drawSnake() {
  const { ctx, w, h } = fitCanvas(snakeCanvas);
  if (!w || !h) return;

  const storyTop = story.getBoundingClientRect().top + window.scrollY;
  const storyH = story.offsetHeight;
  const viewTop = window.scrollY - storyTop; // story-space y at the top of the screen
  const bw = Math.min(Math.max(w * 0.2, 130), 250); // bill width across the page
  const bl = bw * BILL_RATIO; // bill length down the page
  const amp = Math.min(w * 0.2, 260);
  const rowH = w < 600 ? 8 : 11;
  const wavelength = 1100;
  const phase = reduceMotion ? 0 : window.scrollY * 0.0012;

  // the snake's canvas is sticky, so where the story itself starts or ends
  // on screen is where the column starts or ends
  const startRow = Math.floor(Math.max(0, viewTop) / rowH);
  const endY = Math.min(storyH, viewTop + h);

  for (let r = startRow; r * rowH < endY; r++) {
    const d = r * rowH; // story-space y of this row
    const y = d - viewTop;
    const arg = (2 * Math.PI * d) / wavelength + phase;
    const x = w / 2 - bw / 2 + amp * Math.sin(arg) + jitter(r) * 12;
    const fold = Math.cos(arg);
    const sw = bw * (1 - 0.07 * Math.abs(fold));
    const sx = x + (bw - sw) / 2;

    const v = d % bl;
    const srcY = (v / bl) * billTall.height;
    const srcH = (rowH / bl) * billTall.height;

    ctx.fillStyle = PAPER_EDGE;
    ctx.fillRect(sx - 2, y, sw + 4, rowH);
    ctx.drawImage(billTall, 0, srcY, billTall.width, Math.min(srcH, billTall.height - srcY), sx, y, sw, rowH);

    ctx.fillStyle = `rgba(40, 30, 24, ${(0.28 * Math.max(0, -fold)).toFixed(3)})`;
    ctx.fillRect(sx, y, sw, rowH);
    ctx.fillStyle = "rgba(0, 0, 0, 0.18)";
    ctx.fillRect(sx, y + rowH - 1, sw, 1);
  }
}

/* ---------- render loop ---------- */

const heading = document.getElementById("heading");

function heroOnScreen() {
  return heading.getBoundingClientRect().bottom > 0;
}

if (reduceMotion) {
  drawWave(0);
} else {
  const loop = (t) => {
    if (heroOnScreen()) drawWave(t);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

let ticking = false;
function requestDraw() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    drawSnake();
    if (reduceMotion) drawWave(0);
    ticking = false;
  });
}

drawSnake();
window.addEventListener("scroll", requestDraw, { passive: true });
window.addEventListener("resize", requestDraw);
window.addEventListener("load", requestDraw);
document.fonts && document.fonts.ready.then(requestDraw);

/* ---------- scrollama: cards light up as they reach the middle ---------- */

const scroller = scrollama();

scroller
  .setup({
    step: ".step",
    offset: 0.6,
  })
  .onStepEnter(({ element }) => {
    steps.forEach((el) => el.classList.toggle("is-active", el === element));
    const name = element.dataset.credit;
    creditDiv.textContent = name ? `${name} | The Brown Daily Herald` : "";
  })
  .onStepExit(({ element, direction }) => {
    if (element === steps[0] && direction === "up") {
      element.classList.remove("is-active");
      creditDiv.textContent = "";
    }
  });

window.addEventListener("resize", scroller.resize);

/* ---------- progress bar ---------- */

const progressBar = document.getElementById("scroll-progress");

window.addEventListener(
  "scroll",
  () => {
    const docHeight = document.body.scrollHeight - window.innerHeight;
    progressBar.style.width = `${(window.scrollY / docHeight) * 100}%`;
  },
  { passive: true }
);
