/**
 * Future AI — Countdown Timer Engine
 * Ticks down toward midnight / next workshop deadline
 */

export function initCountdown() {
  const countdownElements = document.querySelectorAll('.countdown-box');
  if (!countdownElements.length) return;

  // Set target to tonight midnight or 6 hours from current load
  const now = new Date();
  const targetDate = new Date();
  targetDate.setHours(23, 59, 59, 999);
  
  // If already past 11:30 PM, set to 6 hours from now
  if (targetDate.getTime() - now.getTime() < 30 * 60 * 1000) {
    targetDate.setTime(now.getTime() + 6 * 60 * 60 * 1000);
  }

  function update() {
    const currentTime = new Date().getTime();
    const distance = targetDate.getTime() - currentTime;

    if (distance <= 0) {
      countdownElements.forEach(box => {
        const nums = box.querySelectorAll('.countdown-num');
        nums.forEach(n => n.textContent = '00');
      });
      return;
    }

    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    const pad = (n) => String(n).padStart(2, '0');

    countdownElements.forEach(box => {
      const hEl = box.querySelector('[data-unit="hours"]');
      const mEl = box.querySelector('[data-unit="minutes"]');
      const sEl = box.querySelector('[data-unit="seconds"]');

      if (hEl) hEl.textContent = pad(hours);
      if (mEl) mEl.textContent = pad(minutes);
      if (sEl) sEl.textContent = pad(seconds);
    });
  }

  update();
  setInterval(update, 1000);
}

