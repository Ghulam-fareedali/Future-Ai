import gsap from 'gsap';

/**
 * Future AI — GSAP Magnetic Buttons
 * Magnetic cursor pull with quickTo and elastic return
 */

export function initMagneticButtons() {
  const buttons = document.querySelectorAll('.btn-primary, .btn-secondary, .play-button-pulsing');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return;

  buttons.forEach(btn => {
    // QuickTo for high-performance 60fps tracking
    const xTo = gsap.quickTo(btn, 'x', { duration: 0.6, ease: 'power3.out' });
    const yTo = gsap.quickTo(btn, 'y', { duration: 0.6, ease: 'power3.out' });

    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const distanceX = e.clientX - centerX;
      const distanceY = e.clientY - centerY;

      xTo(distanceX * 0.28);
      yTo(distanceY * 0.28);
    });

    btn.addEventListener('mouseleave', () => {
      gsap.to(btn, {
        x: 0,
        y: 0,
        duration: 0.6,
        ease: 'elastic.out(1, 0.4)',
        overwrite: 'auto'
      });
    });
  });
}

