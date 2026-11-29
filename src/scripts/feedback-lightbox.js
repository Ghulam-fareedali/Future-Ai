/**
 * Future AI — Feedback Gallery & Accessible Lightbox
 * Handles click-to-expand preview, keyboard navigation, touch swiping, and clean modal lifecycle.
 */

export function initFeedbackGallery() {
  const cards = document.querySelectorAll('.feedback-card');
  const lightbox = document.getElementById('feedback-lightbox');
  if (!cards.length || !lightbox) return;

  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const closeBtn = document.getElementById('lightbox-close-btn');
  const prevBtn = document.getElementById('lightbox-prev-btn');
  const nextBtn = document.getElementById('lightbox-next-btn');
  const backdrop = lightbox.querySelector('.lightbox-backdrop');

  // Extract all items from rendered cards
  const items = Array.from(cards).map((card, idx) => {
    const img = card.querySelector('img');
    return {
      src: img ? img.getAttribute('src') : '',
      alt: img ? img.getAttribute('alt') : `Sample Feedback Mockup ${idx + 1}`,
      caption: card.getAttribute('data-caption') || 'Illustrative Workshop Feedback Preview'
    };
  });

  let currentIndex = 0;
  let isOpen = false;

  function showImage(index) {
    if (index < 0) index = items.length - 1;
    if (index >= items.length) index = 0;
    currentIndex = index;

    const item = items[currentIndex];
    if (lightboxImg) {
      lightboxImg.src = item.src;
      lightboxImg.alt = item.alt;
    }
    if (lightboxCaption) {
      lightboxCaption.innerHTML = `<span>Preview ${currentIndex + 1} of ${items.length}</span> • <span style="opacity: 0.75;">${item.caption}</span>`;
    }
  }

  function openLightbox(index) {
    showImage(index);
    lightbox.removeAttribute('hidden');
    // Force a small reflow before adding active class for CSS transition
    void lightbox.offsetWidth;
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
    isOpen = true;
    if (closeBtn) closeBtn.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove('active');
    setTimeout(() => {
      if (!isOpen) {
        lightbox.setAttribute('hidden', '');
      }
    }, 250);
    document.body.style.overflow = '';
    isOpen = false;
  }

  function nextImage() {
    showImage(currentIndex + 1);
  }

  function prevImage() {
    showImage(currentIndex - 1);
  }

  // Card click & accessibility Enter/Space keys
  cards.forEach((card, idx) => {
    card.addEventListener('click', () => openLightbox(idx));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(idx);
      }
    });
  });

  // Modal controls
  if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
  if (backdrop) backdrop.addEventListener('click', closeLightbox);
  if (nextBtn) nextBtn.addEventListener('click', nextImage);
  if (prevBtn) prevBtn.addEventListener('click', prevImage);

  // Global Keyboard Navigation
  document.addEventListener('keydown', (e) => {
    if (!isOpen) return;
    if (e.key === 'Escape') {
      closeLightbox();
    } else if (e.key === 'ArrowRight') {
      nextImage();
    } else if (e.key === 'ArrowLeft') {
      prevImage();
    }
  });

  // Mobile Touch Swipe Navigation
  let touchStartX = 0;
  let touchEndX = 0;

  lightbox.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  lightbox.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
  }, { passive: true });

  function handleSwipe() {
    const swipeThreshold = 50;
    if (touchEndX < touchStartX - swipeThreshold) {
      nextImage();
    }
    if (touchEndX > touchStartX + swipeThreshold) {
      prevImage();
    }
  }
}

