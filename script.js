
const canvas = document.getElementById("flowerCanvas");
const ctx = canvas.getContext("2d");
const bloomButton = document.getElementById("bloomButton");

let width;
let height;
let particles = [];
let progress = 0;
let targetProgress = 1;
let lastTime = 0;

const TAU = Math.PI * 2;

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  width = window.innerWidth;
  height = window.innerHeight;

  canvas.width = width * dpr;
  canvas.height = height * dpr;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  createParticles();
}

// ফুলের পাপড়ির গাণিতিক আকৃতি
function flowerPoint(angle, layer) {
  const petalCount = layer === 0 ? 6 : 12;
  const radius = Math.min(width, height) * 0.25;

  const wave = Math.cos(petalCount * angle);
  const petalShape = 0.55 + 0.45 * wave;

  const layerScale = [1, 0.76, 0.48][layer];

  const r = radius * petalShape * layerScale;

  return {
    x: Math.cos(angle) * r,
    y: Math.sin(angle) * r
  };
}

// ফুলের রেখা বরাবর কণা তৈরি
function createParticles() {
  particles = [];

  const total = 4200;

  for (let i = 0; i < total; i++) {
    const layer = Math.floor(Math.random() * 3);
    const angle = Math.random() * TAU;

    const point = flowerPoint(angle, layer);

    const spread = 1 + Math.random() * 0.12;

    particles.push({
      angle,
      layer,
      x: (Math.random() - 0.5) * width,
      y: (Math.random() - 0.5) * height,
      targetX: point.x * spread,
      targetY: point.y * spread,
      size: Math.random() * 1.5 + 0.35,
      speed: Math.random() * 0.8 + 0.2,
      phase: Math.random() * TAU,
      color: Math.random()
    });
  }
}

// ছোট ছোট পটভূমির তারা
function drawStars(time) {
  for (let i = 0; i < 100; i++) {
    const x = (i * 137.5) % width;
    const y = (i * 91.7) % height;

    const twinkle = 0.2 + Math.abs(Math.sin(time * 0.001 + i)) * 0.6;

    ctx.fillStyle = `rgba(110, 190, 255, ${twinkle})`;
    ctx.fillRect(x, y, 1, 1);
  }
}

// ফুলের কেন্দ্রের আলো
function drawCore(time) {
  const pulse = 1 + Math.sin(time * 0.003) * 0.15;

  const glow = ctx.createRadialGradient(
    width / 2, height / 2, 1,
    width / 2, height / 2, 65 * pulse
  );

  glow.addColorStop(0, "rgba(255,255,255,1)");
  glow.addColorStop(0.12, "rgba(80,220,255,0.9)");
  glow.addColorStop(0.4, "rgba(30,130,255,0.18)");
  glow.addColorStop(1, "rgba(20,70,255,0)");

  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(width / 2, height / 2, 65 * pulse, 0, TAU);
  ctx.fill();
}

// প্রতিটি কণা আঁকা
function drawParticles(time) {
  const cx = width / 2;
  const cy = height / 2;

  for (const p of particles) {
    const wave = Math.sin(time * 0.001 * p.speed + p.phase);

    const bloom = Math.max(0, Math.min(progress, 1));

    const x = cx + p.x * (1 - bloom) + p.targetX * bloom;
    const y = cy + p.y * (1 - bloom) + p.targetY * bloom;

    const driftX = Math.cos(p.angle * 8 + time * 0.0004) * wave * 1.5;
    const driftY = Math.sin(p.angle * 8 + time * 0.0004) * wave * 1.5;

    const blue = p.color > 0.5;

    ctx.fillStyle = blue
      ? "rgba(65,210,255,0.8)"
      : "rgba(155,110,255,0.8)";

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
}

// ফুলের উজ্জ্বল রেখা
function drawFlowerLines(time) {
  const cx = width / 2;
  const cy = height / 2;

  ctx.save();
  ctx.translate(cx, cy);

  for (let layer = 0; layer < 3; layer++) {
    const steps = 900;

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

    ctx.strokeStyle = layer === 0
      ? "rgba(80,225,255,0.8)"
      : "rgba(135,115,255,0.5)";

    ctx.lineWidth = layer === 0 ? 1.1 : 0.7;

    ctx.shadowBlur = 18;
    ctx.shadowColor = layer === 0 ? "#21cfff" : "#805cff";

    ctx.stroke();
  }

  ctx.restore();
}

// মূল অ্যানিমেশন
function animate(time = 0) {
  const delta = Math.min((time - lastTime) / 16.67 || 1, 2);
  lastTime = time;

  progress += (targetProgress - progress) * 0.025 * delta;

  ctx.clearRect(0, 0, width, height);

  drawStars(time);
  drawParticles(time);
  drawFlowerLines(time);
  drawCore(time);

  requestAnimationFrame(animate);
}

// আবার ফুল ফোটানো
bloomButton.addEventListener("click", () => {
  progress = 0;
  targetProgress = 1;

  createParticles();
});

window.addEventListener("resize", resizeCanvas);

resizeCanvas();
animate();
