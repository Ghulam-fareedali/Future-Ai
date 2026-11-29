import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initScrollPipeline() {
  const container = document.getElementById('pipeline-scroll-container');
  const pinSection = document.getElementById('pipeline-pin-section');
  if (!container || !pinSection) return;

  const ring1 = document.getElementById('pipeline-ring-1');
  const ring2 = document.getElementById('pipeline-ring-2');
  const scanLine = document.getElementById('pipeline-scan-line');
  const svgPath = document.getElementById('pipeline-svg-path');

  const card1 = document.getElementById('pipeline-card-1');
  const card2 = document.getElementById('pipeline-card-2');
  const card3 = document.getElementById('pipeline-card-3');

  const count1 = document.getElementById('pipeline-count-1');
  const count2 = document.getElementById('pipeline-count-2');
  const count3 = document.getElementById('pipeline-count-3');

  const stepPill1 = document.getElementById('pipeline-step-1');
  const stepPill2 = document.getElementById('pipeline-step-2');
  const stepPill3 = document.getElementById('pipeline-step-3');

  const progressText = document.getElementById('pipeline-progress-text');
  const progressBar = document.getElementById('pipeline-progress-bar');

  // Continuous ambient rotations for concentric vector rings
  if (ring1) {
    gsap.to(ring1, {
      rotation: 360,
      transformOrigin: 'center center',
      duration: 25,
      ease: 'none',
      repeat: -1
    });
  }

  if (ring2) {
    gsap.to(ring2, {
      rotation: -360,
      transformOrigin: 'center center',
      duration: 18,
      ease: 'none',
      repeat: -1
    });
  }

  // Continuous laser scan line
  if (scanLine) {
    gsap.to(scanLine, {
      y: 280,
      duration: 3,
      repeat: -1,
      yoyo: true,
      ease: 'power1.inOut'
    });
  }

  // Animated SVG path dashoffset setup
  let pathLength = 600;
  if (svgPath) {
    try {
      pathLength = svgPath.getTotalLength();
      gsap.set(svgPath, {
        strokeDasharray: pathLength,
        strokeDashoffset: pathLength
      });
    } catch (e) {
      // fallback
    }
  }

  // Scrubbed counter values
  const counterObj = { count1: 120, count2: 14, count3: 92.4 };

  // Helper to update active steps
  function setActiveStep(step) {
    [stepPill1, stepPill2, stepPill3].forEach((pill, idx) => {
      if (!pill) return;
      if (idx + 1 === step) {
        pill.classList.add('active');
      } else {
        pill.classList.remove('active');
      }
    });
  }

  // Master ScrollTrigger timeline that scrubs along scroll distance
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: container,
      start: 'top top',
      end: '+=1800',
      pin: pinSection,
      scrub: 0.8,
      anticipatePin: 1,
      onUpdate: (self) => {
        const progress = Math.round(self.progress * 100);
        if (progressText) progressText.innerText = `${progress}%`;
        if (progressBar) progressBar.style.width = `${progress}%`;

        if (self.progress < 0.35) {
          setActiveStep(1);
        } else if (self.progress < 0.7) {
          setActiveStep(2);
        } else {
          setActiveStep(3);
        }
      }
    }
  });

  // STAGE 1 -> STAGE 2
  tl.to(counterObj, {
    count1: 2840,
    count2: 4,
    count3: 99.98,
    duration: 1,
    onUpdate: () => {
      if (count1) count1.innerText = Math.round(counterObj.count1).toLocaleString();
      if (count2) count2.innerText = `${Math.round(counterObj.count2)}ms`;
      if (count3) count3.innerText = `${counterObj.count3.toFixed(2)}%`;
    }
  }, 0);

  if (svgPath) {
    tl.to(svgPath, {
      strokeDashoffset: 0,
      duration: 1,
      ease: 'none'
    }, 0);
  }

  // Card 1 exit, Card 2 enter
  if (card1) {
    tl.to(card1, {
      opacity: 0,
      scale: 0.9,
      y: -40,
      filter: 'blur(8px)',
      duration: 0.35
    }, 0.25);
  }

  if (card2) {
    tl.fromTo(card2, 
      { opacity: 0, scale: 0.9, y: 50, filter: 'blur(8px)', pointerEvents: 'none' },
      { opacity: 1, scale: 1, y: 0, filter: 'blur(0px)', pointerEvents: 'auto', duration: 0.35 },
      0.3
    );
  }

  // STAGE 2 -> STAGE 3
  if (card2) {
    tl.to(card2, {
      opacity: 0,
      scale: 0.9,
      y: -40,
      filter: 'blur(8px)',
      duration: 0.35
    }, 0.6);
  }

  if (card3) {
    tl.fromTo(card3, 
      { opacity: 0, scale: 0.9, y: 50, filter: 'blur(8px)', pointerEvents: 'none' },
      { opacity: 1, scale: 1, y: 0, filter: 'blur(0px)', pointerEvents: 'auto', duration: 0.35 },
      0.65
    );
  }
}

