import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initStatCounters() {
  const statElements = document.querySelectorAll('[data-counter-target]');
  if (!statElements.length) return;

  statElements.forEach(el => {
    const target = parseFloat(el.getAttribute('data-counter-target')) || 0;
    const suffix = el.getAttribute('data-counter-suffix') || '';
    const prefix = el.getAttribute('data-counter-prefix') || '';
    const isDecimal = target % 1 !== 0;

    const counterObj = { val: 0 };

    gsap.to(counterObj, {
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        toggleActions: 'play none none none'
      },
      val: target,
      duration: 1.8,
      ease: 'power2.out',
      onUpdate: () => {
        const current = isDecimal ? counterObj.val.toFixed(1) : Math.floor(counterObj.val).toLocaleString();
        el.textContent = `${prefix}${current}${suffix}`;
      }
    });
  });
}

