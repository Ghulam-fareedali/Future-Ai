/**
 * Future AI — Premium Infinite Marquee Controller
 * Coordinates seamless GPU infinite scrolling, desktop hover pause, and interactive arrow navigation.
 */

export function initMarquee() {
  const track = document.querySelector('.ecosystem-marquee-track') || document.querySelector('.marquee-track');
  const prevBtn = document.getElementById('marquee-prev');
  const nextBtn = document.getElementById('marquee-next');
  const container = document.querySelector('.ecosystem-marquee-card') || document.querySelector('.marquee-card');

  if (!track) return;

  // Interactive Arrow Navigation
  let isNudging = false;

  function nudge(direction) {
    if (isNudging) return;
    isNudging = true;

    // Get current computed transform matrix
    const style = window.getComputedStyle(track);
    const matrix = new WebKitCSSMatrix(style.transform);
    const currentX = matrix.m41;
    const halfWidth = track.scrollWidth / 2;
    const step = 260; // Approximate width of one brand card

    let targetX = currentX + (direction * step);

    track.style.animationPlayState = 'paused';
    track.style.transition = 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)';
    track.style.transform = `translate3d(${targetX}px, 0, 0)`;

    setTimeout(() => {
      track.style.transition = '';
      track.style.animationPlayState = 'running';
      isNudging = false;
    }, 450);
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', (e) => {
      e.preventDefault();
      nudge(1); // Nudge backward
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', (e) => {
      e.preventDefault();
      nudge(-1); // Nudge forward
    });
  }

  // Touch Swipe for Mobile
  let touchStartX = 0;
  let touchEndX = 0;

  if (container) {
    container.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    container.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      const diff = touchEndX - touchStartX;
      if (Math.abs(diff) > 40) {
        nudge(diff > 0 ? 1 : -1);
      }
    }, { passive: true });
  }
}
