
const canvas = document.getElementById("flowerCanvas");
const ctx = canvas.getContext("2d");

const bloomButton = document.getElementById("bloomButton");
const intro = document.getElementById("intro");
const signature = document.getElementById("signature");

let width;
let height;
let particles = [];
let stars = [];

let progress = 0;
let startTime = null;
let isBlooming = false;
let isComplete = false;

const TAU = Math.PI * 2;
const PARTICLE_COUNT = 3000;
const BLOOM_DURATION = 9000;

// Canvas-এর আকার ঠিক করা
function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  width = window.innerWidth;
  height = window.innerHeight;

  canvas.width = width * dpr;
  canvas.height = height * dpr;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  createStars();
  createParticles();
}

// পাপড়ির আকৃতি তৈরি
function flowerPoint(angle, layer) {
  const radius = Math.min(width, height) * 0.27;
  const wave = Math.cos(6 * angle);
  const petalShape = 0.48 + 0.52 * Math.pow((wave + 1) / 2, 1.4);
  const layerScale = [0.82, 0.65, 0.48][layer];

  const r = radius * petalShape * layerScale;

  return {
    x: Math.cos(angle) * r,
    y: Math.sin(angle) * r * 0.76
  };
}

// পটভূমির তারা তৈরি
function createStars() {
  stars = [];

  for (let i = 0; i < 140; i++) {
    stars.push({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 1.5 + 0.3,
      phase: Math.random() * TAU,
      speed: Math.random() * 0.5 + 0.2
    });
  }
}

// ফুলের কণা তৈরি
function createParticles() {
  particles = [];

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const typeRoll = Math.random();
    const type = typeRoll < 0.84 ? "petal" : typeRoll < 0.93 ? "stem" : "leaf";
    const layer = Math.floor(Math.random() * 3);
    const angle = Math.random() * TAU;
    let targetX;
    let targetY;
    let petalIndex = Math.floor((angle / TAU) * 6) % 6;

    if (type === "petal") {
      const point = flowerPoint(angle, layer);
      const distance = Math.sqrt(Math.random());
      const spread = 0.94 + Math.random() * 0.12;
      targetX = point.x * distance * spread;
      targetY = point.y * distance * spread;
    } else if (type === "stem") {
      targetX = (Math.random() - 0.5) * 7;
      targetY =
        Math.min(width, height) * 0.16 +
        Math.random() * height * 0.38;
      petalIndex = 5;
    } else {
      const side = Math.random() < 0.5 ? -1 : 1;
      const alongLeaf = Math.random();
      const acrossLeaf = (Math.random() - 0.5) * Math.sin(alongLeaf * Math.PI);
      targetX =
        side * (14 + alongLeaf * Math.min(width, height) * 0.2) +
        acrossLeaf * 36;
      targetY =
        Math.min(width, height) * 0.2 +
        alongLeaf * height * 0.22 +
        side * acrossLeaf * 44;
      petalIndex = 5;
    }

    particles.push({
      startX: (Math.random() - 0.5) * 16,
      startY: (Math.random() - 0.5) * 16,

      targetX,
      targetY,

      angle,
      type,
      petalIndex,

      size: Math.random() * 1.3 + 0.4,

      phase: Math.random() * TAU,

      speed: Math.random() * 0.5 + 0.3,

      color: Math.random()
    });
  }
}

// পটভূমির তারা আঁকা
function drawStars(time) {
  for (const star of stars) {
    const twinkle =
      0.25 +
      Math.abs(Math.sin(time * 0.0005 * star.speed + star.phase)) * 0.55;

    ctx.fillStyle = `rgba(255, 75, 85, ${twinkle})`;

    ctx.beginPath();

    ctx.arc(
      star.x,
      star.y,
      star.size,
      0,
      TAU
    );

    ctx.fill();
  }
}

// ফুলের কেন্দ্রের আলো
function drawCore(time) {
  const pulse =
    1 + Math.sin(time * 0.0008) * 0.08;

  const cx = Number.isFinite(width) ? width / 2 : 0;
  const cy = Number.isFinite(height) ? height * 0.39 : 0;
  const radius = Math.max(1, 36 * (0.25 + progress * 0.75) * pulse);

  const glow = ctx.createRadialGradient(
    cx,
    cy,
    1,
    cx,
    cy,
    radius
  );

  glow.addColorStop(0, "rgba(255,245,205,1)");
  glow.addColorStop(0.18, "rgba(255,45,35,0.95)");
  glow.addColorStop(0.5, "rgba(210,0,20,0.28)");
  glow.addColorStop(1, "rgba(140,0,15,0)");

  ctx.fillStyle = glow;

  ctx.beginPath();

  ctx.arc(
    cx,
    cy,
    radius,
    0,
    TAU
  );

  ctx.fill();
}

// কণাগুলো আঁকা
function drawParticles(time) {
  const cx = width / 2;
  const cy = height * 0.39;

  for (const p of particles) {
    let particleProgress;
    if (p.type === "petal") {
      particleProgress = petalProgress(p.petalIndex, 6);
    } else {
      const delay = p.type === "stem" ? 0.38 : 0.55;
      const local = Math.max(0, Math.min((progress - delay) / (1 - delay), 1));
      particleProgress = smoothProgress(local);
    }

    const wave = Math.sin(
      time * 0.0006 * p.speed + p.phase
    );

    // কণার অবস্থান ধীরে ধীরে পরিবর্তন
    const x =
      cx + p.startX * (1 - progress) +
      p.targetX * particleProgress;

    const y =
      cy + p.startY * (1 - progress) +
      p.targetY * particleProgress;

    // কণার হালকা নড়াচড়া
    const driftX =
      Math.cos(p.angle * 8 + time * 0.0003) *
      wave * 1.8;

    const driftY =
      Math.sin(p.angle * 8 + time * 0.0003) *
      wave * 1.8;

    ctx.globalAlpha = particleProgress;

    ctx.fillStyle = p.type === "petal"
      ? p.color > 0.5
        ? "rgba(255, 24, 18, 0.92)"
        : "rgba(205, 0, 20, 0.9)"
      : p.type === "leaf"
        ? "rgba(40, 255, 45, 0.92)"
        : "rgba(40, 225, 45, 0.9)";

    ctx.beginPath();

    ctx.arc(
      x + driftX,
      y + driftY,
      p.size,
      0,
      TAU
    );

    ctx.fill();
  }

  ctx.globalAlpha = 1;
}

// ফুলের আলোকিত বাইরের রেখা
function drawFlowerLines() {
  const cx = width / 2;
  const cy = height * 0.39;
  const radius = Math.min(width, height) * 0.23;

  ctx.save();

  ctx.translate(cx, cy);

  for (let layer = 0; layer < 3; layer++) {
    const layerRadius = radius * [1, 0.78, 0.55][layer];
    const petalWidth = layerRadius * [0.58, 0.62, 0.68][layer];

    for (let petal = 0; petal < 6; petal++) {
      const reveal = petalProgress(petal, 6);
      if (reveal <= 0) continue;

      ctx.save();
      ctx.rotate((petal / 6) * TAU + layer * 0.16);
      ctx.scale(reveal, reveal);
      ctx.globalAlpha = reveal * (layer === 0 ? 0.9 : 0.72);
      ctx.shadowBlur = 17;
      ctx.shadowColor = "#ff1e20";
      ctx.fillStyle = layer === 0
        ? "rgba(175, 0, 12, 0.16)"
        : layer === 1
          ? "rgba(230, 8, 18, 0.13)"
          : "rgba(255, 42, 38, 0.1)";
      ctx.strokeStyle = layer === 0
        ? "rgba(255, 50, 42, 0.86)"
        : "rgba(255, 90, 76, 0.68)";
      ctx.lineWidth = layer === 0 ? 1.35 : 0.9;

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(
        -petalWidth * 0.9, -layerRadius * 0.3,
        -petalWidth * 1.1, -layerRadius * 0.78,
        0, -layerRadius
      );
      ctx.bezierCurveTo(
        petalWidth * 1.1, -layerRadius * 0.78,
        petalWidth * 0.9, -layerRadius * 0.3,
        0, 0
      );
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  ctx.restore();

  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;

  const stemProgress = smoothProgress(Math.max(0, Math.min((progress - 0.38) / 0.62, 1)));
  if (stemProgress > 0) {
    const stemTop = cy + radius * 0.68;
    const stemBottom = height * 0.94;
    const stemEnd = stemTop + (stemBottom - stemTop) * stemProgress;

    ctx.save();
    ctx.globalAlpha = stemProgress;
    ctx.strokeStyle = "#21ef3b";
    ctx.lineWidth = Math.max(2, Math.min(width, height) * 0.006);
    ctx.shadowBlur = 12;
    ctx.shadowColor = "#16ff35";
    ctx.beginPath();
    ctx.moveTo(cx, stemTop);
    ctx.quadraticCurveTo(cx - 5, (stemTop + stemEnd) / 2, cx, stemEnd);
    ctx.stroke();

    const leafProgress = smoothProgress(Math.max(0, Math.min((progress - 0.57) / 0.43, 1)));
    if (leafProgress > 0) {
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(cx, cy + height * 0.28);
        ctx.scale(leafProgress, leafProgress);
        ctx.globalAlpha = leafProgress;
        ctx.fillStyle = "rgba(22, 185, 35, 0.14)";
        ctx.strokeStyle = "#38ff42";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(side * radius * 0.65, -height * 0.045, side * radius * 1.45, height * 0.06);
        ctx.quadraticCurveTo(side * radius * 0.62, height * 0.17, 0, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(side * radius * 0.62, height * 0.08, side * radius * 1.38, height * 0.06);
        ctx.stroke();
        ctx.restore();
      }
    }

    ctx.restore();
  }
}

// পাপড়ির ভেতরের আলোর রেখা
function drawPetalVeins() {
  const cx = width / 2;
  const cy = height * 0.39;

  ctx.save();

  ctx.translate(cx, cy);

  ctx.globalAlpha = 1;

  ctx.lineWidth = 0.7;
  ctx.strokeStyle = "rgba(255, 105, 78, 0.82)";

  for (let i = 0; i < 6; i++) {
    const reveal = petalProgress(i, 6);
    if (reveal <= 0) continue;
    ctx.globalAlpha = reveal * 0.65;

    const angle = (i / 6) * TAU;

    const point = flowerPoint(angle, 0);

    const x = point.x * reveal;
    const y = point.y * reveal;

    ctx.beginPath();

    ctx.moveTo(0, 0);

    ctx.quadraticCurveTo(
      x * 0.55 - Math.sin(angle) * 15,
      y * 0.55 + Math.cos(angle) * 15,
      x,
      y
    );

    ctx.stroke();
  }

  ctx.restore();

  ctx.globalAlpha = 1;
}

// মসৃণ অ্যানিমেশনের গাণিতিক হিসাব
function smoothProgress(t) {
  return t * t * (3 - 2 * t);
}

function petalProgress(petalIndex, petalCount) {
  const stagger = 0.7;
  const start = (petalIndex / petalCount) * stagger;
  const duration = 0.3;
  const local = Math.max(0, Math.min((progress - start) / duration, 1));

  return smoothProgress(local);
}

// মূল অ্যানিমেশন
function animate(time = performance.now()) {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    requestAnimationFrame(animate);
    return;
  }

  ctx.clearRect(0, 0, width, height);

  // অ্যানিমেশন শুরু হওয়ার পর সময় গণনা
  if (isBlooming && startTime !== null) {

    const elapsed = time - startTime;

    const rawProgress = Math.min(
      elapsed / BLOOM_DURATION,
      1
    );

    progress = smoothProgress(rawProgress);

    if (rawProgress >= 1) {
      progress = 1;

      isBlooming = false;
      isComplete = true;

      bloomButton.disabled = false;
      bloomButton.innerHTML = "REPLAY BLOOM ✦";
    }
  }

  drawStars(time);

  drawFlowerLines();

  drawParticles(time);

  drawPetalVeins();

  drawCore(time);

  requestAnimationFrame(animate);
}

// বাটনে ক্লিক করলে ফুল ফোটা শুরু
bloomButton.addEventListener("click", () => {

  if (isBlooming) return;

  if (isComplete) {
    progress = 0;
    isComplete = false;
    createParticles();
  }

  startTime = performance.now();

  isBlooming = true;

  bloomButton.disabled = true;

  bloomButton.innerHTML = "BLOOMING...";

  intro.classList.add("hidden");

  signature.classList.add("hidden");
});

// স্ক্রিনের আকার পরিবর্তন
window.addEventListener("resize", resizeCanvas);

// প্রথমে প্রস্তুত দৃশ্য দেখানো
resizeCanvas();
animate();
