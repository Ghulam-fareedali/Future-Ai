/**
 * Future AI — Modal Interactions
 * Video player modal and quick actions
 */

export function initModals() {
  const videoModal = document.getElementById('video-modal');
  const videoTriggers = document.querySelectorAll('[data-open-modal="video-modal"]');
  const closeButtons = document.querySelectorAll('[data-close-modal]');

  function openModal(modal) {
    if (!modal) return;
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';

    // If it has an iframe with autoplay
    const iframe = modal.querySelector('iframe');
    if (iframe && iframe.dataset.src && !iframe.src) {
      iframe.src = iframe.dataset.src;
    }
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove('active');
    document.body.style.overflow = '';

    // Stop video playback when closed
    const iframe = modal.querySelector('iframe');
    if (iframe && iframe.src) {
      const src = iframe.src;
      iframe.src = '';
      iframe.src = src;
    }
  }

  videoTriggers.forEach(trigger => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      openModal(videoModal);
    });
  });

  closeButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const modal = e.target.closest('.modal-backdrop');
      closeModal(modal);
    });
  });

  // Close when clicking outside content
  document.querySelectorAll('.modal-backdrop').forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeModal(modal);
      }
    });
  });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const activeModal = document.querySelector('.modal-backdrop.active');
      if (activeModal) closeModal(activeModal);
    }
  });
}

