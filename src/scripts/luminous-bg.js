/**
 * Future AI — Luminous Stream Dynamic Canvas Background
 * - Main Hero Curved Neon-Green Hairpin Graphic: smooth one-time 1.8s ease-out
 *   entrance from the top on initial page load, then strictly stationary.
 * - Floating Luminous Stardust Particles: continuous subtle motion even after
 *   the main graphic finishes entering.
 */

export function initLuminousBackground() {
  const canvas = document.getElementById('luminous-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let animationFrameId = null;
  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  // Offscreen buffer holding the main curved neon-green graphic (prevents per-frame bezier/blur cost)
  const BLEED = 140;
  const graphicCanvas = document.createElement('canvas');
  const gCtx = graphicCanvas.getContext('2d');

  function buildMainGraphic() {
    graphicCanvas.width = width;
    graphicCanvas.height = height + BLEED * 2;
    if (!gCtx) return;

    gCtx.clearRect(0, 0, graphicCanvas.width, graphicCanvas.height);
    gCtx.save();
    gCtx.translate(0, BLEED);

    const apexX = width * 0.42;
    const apexY = height * 0.52;

    // Intense neon lime apex core bloom
    const apexBloom = gCtx.createRadialGradient(apexX, apexY, 8, apexX, apexY, 240);
    apexBloom.addColorStop(0, 'rgba(235, 255, 120, 0.85)');
    apexBloom.addColorStop(0.18, 'rgba(184, 240, 16, 0.65)');
    apexBloom.addColorStop(0.45, 'rgba(0, 150, 0, 0.32)');
    apexBloom.addColorStop(0.8, 'rgba(0, 40, 0, 0.12)');
    apexBloom.addColorStop(1, 'rgba(0, 0, 0, 0)');
    gCtx.fillStyle = apexBloom;
    gCtx.beginPath();
    gCtx.arc(apexX, apexY, 240, 0, Math.PI * 2);
    gCtx.fill();

    // Bundled Laser / Fiber-Optic Plasma Strands forming the main curved graphic
    const strandCount = width < 768 ? 10 : 26;
    for (let i = 0; i < strandCount; i++) {
      const offsetRatio = (i - strandCount / 2) / (strandCount / 2); // -1 to 1
      const offsetY = offsetRatio * (width < 768 ? 30 : 50);
      const offsetX = offsetRatio * (width < 768 ? 20 : 32);

      gCtx.beginPath();

      const isCore = Math.abs(offsetRatio) < 0.22;
      const isMid = Math.abs(offsetRatio) < 0.55;
      const strokeColor = isCore
        ? 'rgba(245, 255, 200, 0.95)'
        : isMid
          ? 'rgba(184, 240, 16, 0.75)'
          : 'rgba(50, 180, 20, 0.42)';

      gCtx.strokeStyle = strokeColor;
      gCtx.lineWidth = isCore ? 3.0 : isMid ? 1.8 : 1.2;
      gCtx.shadowColor = '#B8F010';
      gCtx.shadowBlur = width < 768 ? (isCore ? 14 : 8) : (isCore ? 36 : 20);

      // Hairpin trajectory from top right, looping around apex, sweeping under right card
      const startX = width * 1.15 + offsetX;
      const startY = height * 0.04 + offsetY;

      const c1x = width * 0.78 + offsetX;
      const c1y = height * 0.22 + offsetY;

      const loopX = apexX + offsetX * 0.7;
      const loopY = apexY + offsetY * 0.7;

      const c2x = width * 0.28 + offsetX;
      const c2y = height * 0.78 + offsetY;

      const endX = width * 1.12 + offsetX;
      const endY = height * 0.96 + offsetY;

      gCtx.moveTo(startX, startY);
      gCtx.bezierCurveTo(c1x, c1y, loopX + 50, loopY - 70, loopX, loopY);
      gCtx.bezierCurveTo(loopX - 50, loopY + 65, c2x, c2y, endX, endY);
      gCtx.stroke();
    }

    gCtx.restore();
  }

  buildMainGraphic();

  // Floating luminous micro-particles (stardust & embers)
  const isMobile = width < 768;
  const particleCount = prefersReducedMotion ? 15 : (isMobile ? 35 : 85);
  const particles = [];

  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 2.4 + 0.6,
      speedX: (Math.random() - 0.48) * 0.4,
      speedY: (Math.random() - 0.52) * 0.35,
      baseAlpha: Math.random() * 0.7 + 0.2,
      pulse: Math.random() * Math.PI * 2,
      pulseSpeed: 0.015 + Math.random() * 0.025
    });
  }

  // One-time entrance state for the main green graphic (plays strictly once on load)
  const ENTRANCE_DURATION_MS = 1800;
  let entranceStartedAt = null;
  let entranceCompleted = prefersReducedMotion;

  const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);

  const handleResize = () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    buildMainGraphic();
    if (prefersReducedMotion) {
      render(performance.now());
    }
  };

  window.addEventListener('resize', handleResize);

  let isRunning = !document.hidden;

  function render(now) {
    const timestamp = typeof now === 'number' ? now : performance.now();
    const scrollY = window.scrollY || window.pageYOffset || 0;

    // 1. OLED Pure Black Background
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, width, height);

    // 2. Subtle Volumetric Green Atmospheric Aura (static, balanced)
    const bgRadial = ctx.createRadialGradient(
      width * 0.46,
      height * 0.48,
      60,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.85
    );
    bgRadial.addColorStop(0, 'rgba(0, 60, 0, 0.42)');
    bgRadial.addColorStop(0.35, 'rgba(0, 30, 0, 0.22)');
    bgRadial.addColorStop(0.7, 'rgba(0, 12, 0, 0.10)');
    bgRadial.addColorStop(1, 'rgba(0, 0, 0, 1)');
    ctx.fillStyle = bgRadial;
    ctx.fillRect(0, 0, width, height);

    // 3. MAIN HERO CURVED NEON-GREEN GRAPHIC
    // Enters once from the top (1.8s ease-out), then stays strictly stationary
    let entranceOffsetY = 0;
    let entranceAlpha = 1;

    if (!entranceCompleted) {
      if (entranceStartedAt === null) {
        entranceStartedAt = timestamp;
      }
      const elapsed = Math.max(0, timestamp - entranceStartedAt);
      const rawProgress = Math.min(elapsed / ENTRANCE_DURATION_MS, 1);
      const easedProgress = easeOutQuart(rawProgress);

      entranceOffsetY = -(height + 80) * (1 - easedProgress);
      entranceAlpha = Math.min(1, rawProgress * 2.2);

      if (rawProgress >= 1) {
        entranceCompleted = true;
        entranceOffsetY = 0;
        entranceAlpha = 1;
      }
    }

    const heroParallaxY = -scrollY * 0.85;
    const heroScrollOpacity = Math.max(0, 1 - scrollY / 1200);
    const combinedAlpha = heroScrollOpacity * entranceAlpha;

    if (combinedAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = combinedAlpha;
      ctx.drawImage(graphicCanvas, 0, heroParallaxY + entranceOffsetY - BLEED);
      ctx.restore();
    }

    // 4. FLOATING LUMINOUS STARDUST PARTICLES (continuous independent motion)
    ctx.save();
    ctx.shadowColor = '#B8F010';
    ctx.shadowBlur = 12;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (!prefersReducedMotion) {
        p.x += p.speedX;
        p.y += p.speedY;
        p.pulse += p.pulseSpeed;

        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;
      }

      const alpha = p.baseAlpha * (0.55 + 0.45 * Math.sin(p.pulse));

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(235, 255, 140, ${alpha})`;
      ctx.fill();
    }
    ctx.restore();

    if (!prefersReducedMotion && isRunning) {
      animationFrameId = requestAnimationFrame(render);
    }
  }

  const startLoop = () => {
    if (!isRunning && !prefersReducedMotion) {
      isRunning = true;
      animationFrameId = requestAnimationFrame(render);
    }
  };

  const stopLoop = () => {
    isRunning = false;
    if (animationFrameId) {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
  };

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopLoop();
    } else {
      startLoop();
    }
  });

  if (prefersReducedMotion) {
    render(performance.now());
  } else if (isRunning) {
    animationFrameId = requestAnimationFrame(render);
  }
}
