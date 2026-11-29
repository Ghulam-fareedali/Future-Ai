import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initCyberneticHud() {
  const velocityBar = document.getElementById('hud-velocity-bar');
  const velocityText = document.getElementById('hud-velocity-text');
  if (!velocityBar || !velocityText) return;

  const heightTo = gsap.quickTo(velocityBar, 'height', { duration: 0.3, ease: 'power2.out' });
  const opacityTo = gsap.quickTo(velocityBar, 'opacity', { duration: 0.3, ease: 'power2.out' });

  ScrollTrigger.create({
    onUpdate: (self) => {
      const vel = Math.abs(self.getVelocity());
      const targetHeight = Math.min(100, Math.max(12, vel / 45));
      const targetOpacity = Math.min(1, Math.max(0.3, vel / 2500));

      heightTo(targetHeight);
      opacityTo(targetOpacity);

      if (vel > 1500) {
        velocityText.innerText = 'HIGH VELOCITY';
        velocityText.style.color = 'var(--color-primary)';
      } else if (vel > 200) {
        velocityText.innerText = 'STREAM ACTIVE';
        velocityText.style.color = 'var(--text-secondary)';
      } else {
        velocityText.innerText = 'STANDBY';
        velocityText.style.color = 'var(--text-faint)';
      }
    }
  });
}

