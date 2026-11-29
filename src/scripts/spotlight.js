/**
 * Future AI — Spotlight Flashlight & 3D Tilt Cards
 * Replicates the mouse-following spotlight glow and perspective physics
 */

export function initSpotlightCards() {
  const cards = document.querySelectorAll('.card-dark, .pricing-card');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  cards.forEach(card => {
    // Inject spotlight overlays if not present
    let overlay = card.querySelector('.spotlight-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'spotlight-overlay';
      card.appendChild(overlay);
    }

    let border = card.querySelector('.spotlight-border');
    if (!border) {
      border = document.createElement('div');
      border.className = 'spotlight-border';
      card.appendChild(border);
    }

    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      overlay.style.opacity = '1';
      overlay.style.background = `radial-gradient(500px circle at ${x}px ${y}px, rgba(188, 239, 18, 0.12), transparent 45%)`;

      border.style.opacity = '1';
      border.style.border = '1px solid rgba(188, 239, 18, 0.4)';
      border.style.maskImage = `radial-gradient(320px circle at ${x}px ${y}px, black 20%, transparent 80%)`;
      border.style.webkitMaskImage = `radial-gradient(320px circle at ${x}px ${y}px, black 20%, transparent 80%)`;

      // 3D Tilt
      if (!prefersReducedMotion) {
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = -((y - centerY) / centerY) * 4;
        const rotateY = ((x - centerX) / centerX) * 4;

        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-3px)`;
      }
    });

    card.addEventListener('mouseleave', () => {
      overlay.style.opacity = '0';
      border.style.opacity = '0';
      card.style.transform = '';
    });
  });
}

