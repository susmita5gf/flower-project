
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
const PARTICLE_COUNT = 1800;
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
  const petalCount = layer === 0 ? 6 : 12;

  const radius = Math.min(width, height) * 0.27;

  const wave = Math.cos(petalCount * angle);

  const petalShape = 0.58 + 0.42 * wave;

  const layerScale = [1, 0.76, 0.48][layer];

  const r = radius * petalShape * layerScale;

  return {
    x: Math.cos(angle) * r,
    y: Math.sin(angle) * r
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
    const layer = Math.floor(Math.random() * 3);

    const angle = Math.random() * TAU;

    const point = flowerPoint(angle, layer);

    // পাপড়ির ভেতরেও কণা থাকবে
    const distance = Math.sqrt(Math.random());

    const spread = 0.94 + Math.random() * 0.12;

    particles.push({
      startX: (Math.random() - 0.5) * 16,
      startY: (Math.random() - 0.5) * 16,

      targetX: point.x * distance * spread,
      targetY: point.y * distance * spread,

      angle,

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

    ctx.fillStyle = `rgba(130, 195, 255, ${twinkle})`;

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

  const radius = 48 * (0.25 + progress * 0.75) * pulse;

  const glow = ctx.createRadialGradient(
    width / 2,
    height / 2,
    1,
    width / 2,
    height / 2,
    radius
  );

  glow.addColorStop(0, "rgba(255,255,255,1)");
  glow.addColorStop(0.15, "rgba(90,220,255,0.9)");
  glow.addColorStop(0.45, "rgba(40,130,255,0.25)");
  glow.addColorStop(1, "rgba(20,70,255,0)");

  ctx.fillStyle = glow;

  ctx.beginPath();

  ctx.arc(
    width / 2,
    height / 2,
    radius,
    0,
    TAU
  );

  ctx.fill();
}

// কণাগুলো আঁকা
function drawParticles(time) {
  const cx = width / 2;
  const cy = height / 2;

  for (const p of particles) {

    const wave = Math.sin(
      time * 0.0006 * p.speed + p.phase
    );

    // কণার অবস্থান ধীরে ধীরে পরিবর্তন
    const x =
      cx + p.startX * (1 - progress) +
      p.targetX * progress;

    const y =
      cy + p.startY * (1 - progress) +
      p.targetY * progress;

    // কণার হালকা নড়াচড়া
    const driftX =
      Math.cos(p.angle * 8 + time * 0.0003) *
      wave * 1.8;

    const driftY =
      Math.sin(p.angle * 8 + time * 0.0003) *
      wave * 1.8;

    ctx.globalAlpha = progress;

    ctx.fillStyle =
      p.color > 0.5
        ? "rgba(65, 210, 255, 0.9)"
        : "rgba(165, 115, 255, 0.9)";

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
  const cy = height / 2;

  ctx.save();

  ctx.translate(cx, cy);

  for (let layer = 0; layer < 3; layer++) {

    const steps = 600;

    ctx.beginPath();

    for (let i = 0; i <= steps; i++) {

      const angle = (i / steps) * TAU;

      const point = flowerPoint(angle, layer);

      const x = point.x * progress;
      const y = point.y * progress;

      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }

    ctx.closePath();

    ctx.globalAlpha = progress;

    ctx.strokeStyle =
      layer === 0
        ? "rgba(90, 225, 255, 0.85)"
        : "rgba(150, 115, 255, 0.55)";

    ctx.lineWidth =
      layer === 0 ? 1.2 : 0.8;

    ctx.shadowBlur = 16;

    ctx.shadowColor =
      layer === 0 ? "#21cfff" : "#805cff";

    ctx.stroke();
  }

  ctx.restore();

  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
}

// পাপড়ির ভেতরের আলোর রেখা
function drawPetalVeins() {
  const cx = width / 2;
  const cy = height / 2;

  ctx.save();

  ctx.translate(cx, cy);

  ctx.globalAlpha = progress * 0.65;

  ctx.lineWidth = 0.7;
  ctx.strokeStyle = "rgba(120, 205, 255, 0.75)";

  for (let i = 0; i < 6; i++) {

    const angle = (i / 6) * TAU;

    const point = flowerPoint(angle, 0);

    const x = point.x * progress;
    const y = point.y * progress;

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

// মূল অ্যানিমেশন
function animate(time) {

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

  drawParticles(time);

  drawFlowerLines();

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
