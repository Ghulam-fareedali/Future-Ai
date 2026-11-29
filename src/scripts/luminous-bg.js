/**
 * Future AI — Luminous Stream Dynamic Canvas Background
 * Extracted directly from Future AI Flagship / Relay Video Showcase:
 * - 26 Bundled Laser / Fiber-Optic Plasma Strands
 * - Grand Hero Hairpin Loop with intense apex bloom
 * - 18 Continuous Multi-Section Plasma Waves undulating on scroll
 * - 8 Diagonal Energetic Streams
 * - Micro-particles & stardust
 */

export function initLuminousBackground() {
  const canvas = document.getElementById('luminous-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let animationFrameId;
  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  let targetScrollY = window.scrollY;
  let smoothScrollY = window.scrollY;

  let mouseX = width * 0.5;
  let mouseY = height * 0.5;
  let targetMouseX = width * 0.5;
  let targetMouseY = height * 0.5;

  const handleResize = () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  };

  const handleScroll = () => {
    targetScrollY = window.scrollY;
  };

  const handleMouseMove = (e) => {
    targetMouseX = e.clientX;
    targetMouseY = e.clientY;
  };

  window.addEventListener('resize', handleResize);
  window.addEventListener('scroll', handleScroll, { passive: true });
  window.addEventListener('mousemove', handleMouseMove, { passive: true });

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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

  let time = 0;

  function render() {
    // Dynamic scroll velocity boost
    const scrollDelta = Math.abs(targetScrollY - smoothScrollY);
    const scrollSpeedBoost = Math.min(scrollDelta * 0.0018, 0.05);
    time += 0.012 + scrollSpeedBoost;

    // Smooth scroll interpolation (lerp)
    smoothScrollY += (targetScrollY - smoothScrollY) * 0.09;

    // Smooth mouse interpolation
    mouseX += (targetMouseX - mouseX) * 0.05;
    mouseY += (targetMouseY - mouseY) * 0.05;
    const mouseOffsetX = (mouseX - width * 0.5) * 0.08;
    const mouseOffsetY = (mouseY - height * 0.5) * 0.08;

    const docHeight = Math.max(
      document.documentElement.scrollHeight,
      document.body.scrollHeight,
      window.innerHeight * 4
    );
    const maxScroll = Math.max(docHeight - height, 1);
    const scrollRatio = Math.min(Math.max(smoothScrollY / maxScroll, 0), 1);

    // 1. OLED Pure Black Background
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, width, height);

    // 2. Wide Dynamic Volumetric Green Atmospheric Aura
    const auraY = height * (0.28 + 0.4 * Math.sin(time * 0.35 + scrollRatio * Math.PI));
    const auraX = width * (0.5 + 0.18 * Math.cos(time * 0.3));

    const bgRadial = ctx.createRadialGradient(
      auraX,
      auraY,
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

    // 3. HERO GRAND HAIRPIN LOOP (Matching Video Frames 1-6)
    const heroParallaxY = -smoothScrollY * 0.7;
    const heroOpacity = Math.max(0, 1 - smoothScrollY / 1400);

    if (heroOpacity > 0.01) {
      ctx.save();
      ctx.globalAlpha = heroOpacity;

      const apexX = width * 0.42 + Math.sin(time * 0.6) * 16 + mouseOffsetX;
      const apexY = height * 0.52 + heroParallaxY + Math.cos(time * 0.5) * 12 + mouseOffsetY;

      // Intense neon lime apex core bloom
      const apexBloom = ctx.createRadialGradient(apexX, apexY, 8, apexX, apexY, 240);
      apexBloom.addColorStop(0, 'rgba(235, 255, 120, 0.85)');
      apexBloom.addColorStop(0.18, 'rgba(184, 240, 16, 0.65)');
      apexBloom.addColorStop(0.45, 'rgba(0, 150, 0, 0.32)');
      apexBloom.addColorStop(0.8, 'rgba(0, 40, 0, 0.12)');
      apexBloom.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = apexBloom;
      ctx.beginPath();
      ctx.arc(apexX, apexY, 240, 0, Math.PI * 2);
      ctx.fill();

      // Bundled Laser / Fiber-Optic Plasma Strands (Adaptive on mobile)
      const strandCount = width < 768 ? 10 : 26;
      for (let i = 0; i < strandCount; i++) {
        const offsetRatio = (i - strandCount / 2) / (strandCount / 2); // -1 to 1
        const offsetY = offsetRatio * (width < 768 ? 30 : 50);
        const offsetX = offsetRatio * (width < 768 ? 20 : 32);

        ctx.beginPath();

        const isCore = Math.abs(offsetRatio) < 0.22;
        const isMid = Math.abs(offsetRatio) < 0.55;
        const strokeColor = isCore
          ? 'rgba(245, 255, 200, 0.95)'
          : isMid
            ? 'rgba(184, 240, 16, 0.75)'
            : 'rgba(50, 180, 20, 0.42)';

        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = isCore ? 3.0 : isMid ? 1.8 : 1.2;
        ctx.shadowColor = '#B8F010';
        ctx.shadowBlur = width < 768 ? (isCore ? 14 : 8) : (isCore ? 36 : 20);

        // Hairpin trajectory from top right, looping around apex, sweeping under right card
        const startX = width * 1.15 + offsetX;
        const startY = height * 0.04 + heroParallaxY + offsetY;

        const c1x = width * 0.78 + offsetX + Math.sin(time * 0.7 + i * 0.08) * 30;
        const c1y = height * 0.22 + heroParallaxY + offsetY;

        const loopX = apexX + offsetX * 0.7 + Math.sin(time * 0.85 + i * 0.1) * 18;
        const loopY = apexY + offsetY * 0.7 + Math.cos(time * 0.8 + i * 0.1) * 14;

        const c2x = width * 0.28 + offsetX + Math.cos(time * 0.6) * 26;
        const c2y = height * 0.78 + heroParallaxY + offsetY;

        const endX = width * 1.12 + offsetX;
        const endY = height * 0.96 + heroParallaxY + offsetY;

        ctx.moveTo(startX, startY);
        ctx.bezierCurveTo(c1x, c1y, loopX + 50, loopY - 70, loopX, loopY);
        ctx.bezierCurveTo(loopX - 50, loopY + 65, c2x, c2y, endX, endY);
        ctx.stroke();
      }

      ctx.restore();
    }

    // 4. CONTINUOUS MULTI-SECTION PLASMA CURRENTS (Matching Video Frames 7-17)
    ctx.save();
    const waveSets = 18;
    const scrollPhase = smoothScrollY * 0.0028;

    for (let w = 0; w < waveSets; w++) {
      const ratio = w / waveSets;
      const waveOffset = (w - waveSets / 2) * 22;

      ctx.beginPath();
      const alpha = 0.22 + 0.32 * Math.sin(ratio * Math.PI + time * 0.5);
      ctx.strokeStyle = `rgba(184, 240, 16, ${alpha})`;
      ctx.lineWidth = 1.6 + (1 - Math.abs(ratio - 0.5) * 2) * 1.4;
      ctx.shadowColor = '#B8F010';
      ctx.shadowBlur = 18;

      const startX = -80;
      const baseCenterY = height * (0.35 + 0.3 * Math.sin(time * 0.4 + scrollRatio * 2.5));
      const startY = baseCenterY + waveOffset;

      ctx.moveTo(startX, startY);

      const steps = 22;
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        const x = startX + t * (width + 160);
        const harmonic1 = Math.sin(t * 3.8 + time * 0.9 + w * 0.18 + scrollPhase) * 65;
        const harmonic2 = Math.cos(t * 2.2 - time * 0.65 + w * 0.12 - scrollPhase * 0.6) * 45;
        const y = startY + harmonic1 + harmonic2;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Secondary Diagonal Energetic Streams
    const diagonalCount = 8;
    for (let d = 0; d < diagonalCount; d++) {
      const dRatio = d / diagonalCount;
      ctx.beginPath();
      ctx.strokeStyle = `rgba(212, 255, 74, ${0.12 + 0.2 * Math.sin(time + dRatio * 3)})`;
      ctx.lineWidth = 1.2;
      ctx.shadowColor = '#B8F010';
      ctx.shadowBlur = 14;

      const startX = width * (0.1 + dRatio * 0.8) - 100;
      const startY = -60 + dRatio * 40;
      const endX = startX + width * 0.45;
      const endY = height + 100;

      const cp1x = startX + width * 0.2 + Math.sin(time * 0.8 + d) * 50;
      const cp1y = height * 0.35 + Math.cos(time * 0.7 + d) * 40;
      const cp2x = startX + width * 0.35 + Math.cos(time * 0.6 + d) * 50;
      const cp2y = height * 0.7 + Math.sin(time * 0.5 + d) * 40;

      ctx.moveTo(startX, startY);
      ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, endX, endY);
      ctx.stroke();
    }
    ctx.restore();

    // 5. FLOATING LUMINOUS STARDUST PARTICLES
    particles.forEach((p) => {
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

      ctx.save();
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(235, 255, 140, ${alpha})`;
      ctx.shadowColor = '#B8F010';
      ctx.shadowBlur = 12;
      ctx.fill();
      ctx.restore();
    });

    if (!prefersReducedMotion && isRunning) {
      animationFrameId = requestAnimationFrame(render);
    }
  }

  let isRunning = true;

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

  render();
}
