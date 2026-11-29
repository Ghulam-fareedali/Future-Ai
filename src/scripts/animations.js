import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initAnimations() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Header scroll effect
  const header = document.querySelector('.site-header');
  if (header) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 40) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    }, { passive: true });
  }

  // 2. Interactive Agenda Accordions
  const agendaCards = document.querySelectorAll('.agenda-accordion-card, .agenda-card');
  agendaCards.forEach((card, index) => {
    // Open first module by default
    if (index === 0) {
      card.classList.add('expanded');
      const header = card.querySelector('.agenda-card-header');
      if (header) header.setAttribute('aria-expanded', 'true');
    } else {
      const header = card.querySelector('.agenda-card-header');
      if (header) header.setAttribute('aria-expanded', 'false');
    }

    const header = card.querySelector('.agenda-card-header') || card;
    const toggleCard = () => {
      const wasExpanded = card.classList.contains('expanded');
      
      // Accordion: close all
      agendaCards.forEach(c => {
        c.classList.remove('expanded');
        const h = c.querySelector('.agenda-card-header');
        if (h) h.setAttribute('aria-expanded', 'false');
      });

      // If it wasn't expanded, expand it
      if (!wasExpanded) {
        card.classList.add('expanded');
        if (header.setAttribute) header.setAttribute('aria-expanded', 'true');
      }
    };

    header.addEventListener('click', () => {
      toggleCard();
    });

    header.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleCard();
      }
    });
  });

  // 3. Robust Mobile Navigation Menu Drawer
  const mobileToggle = document.getElementById('mobile-menu-toggle') || document.querySelector('.mobile-menu-toggle');
  const navLinks = document.getElementById('nav-links') || document.querySelector('.nav-links');
  if (mobileToggle && navLinks) {
    const openIcon = mobileToggle.querySelector('.menu-open-icon');
    const closeIcon = mobileToggle.querySelector('.menu-close-icon');

    const openMenu = () => {
      navLinks.classList.add('is-open');
      mobileToggle.setAttribute('aria-expanded', 'true');
      if (openIcon && closeIcon) {
        openIcon.style.display = 'none';
        closeIcon.style.display = 'block';
      }
      document.body.style.overflow = 'hidden';
    };

    const closeMenu = () => {
      navLinks.classList.remove('is-open');
      mobileToggle.setAttribute('aria-expanded', 'false');
      if (openIcon && closeIcon) {
        openIcon.style.display = 'block';
        closeIcon.style.display = 'none';
      }
      document.body.style.overflow = '';
    };

    mobileToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      if (navLinks.classList.contains('is-open')) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    // Close when clicking any nav link
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        closeMenu();
      });
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
      if (navLinks.classList.contains('is-open') && !navLinks.contains(e.target) && !mobileToggle.contains(e.target)) {
        closeMenu();
      }
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navLinks.classList.contains('is-open')) {
        closeMenu();
      }
    });
  }

  // If user prefers reduced motion, skip GSAP complex motion
  if (prefersReducedMotion) {
    document.querySelectorAll('.reveal-on-scroll').forEach(el => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
    return;
  }

  // 4. Hero Section Entrance Animation
  const heroTL = gsap.timeline({ defaults: { ease: 'power3.out' } });

  if (document.querySelector('.hero-headline')) {
    heroTL
      .from('.hero-badge-wrap', { opacity: 0, y: -20, duration: 0.6 })
      .from('.hero-headline', { opacity: 0, y: 30, duration: 0.8 }, '-=0.3')
      .from('.hero-description', { opacity: 0, y: 20, duration: 0.6 }, '-=0.4')
      .from('.participant-proof', { opacity: 0, duration: 0.5 }, '-=0.2')
      .from('.workflow-canvas', { opacity: 0, x: 30, duration: 0.8 }, '-=0.5');
  }

  // 5. ScrollTrigger Reveals for Sections
  // Benefits Cards Stagger
  gsap.from('.benefit-card', {
    scrollTrigger: {
      trigger: '.benefits-grid',
      start: 'top 80%',
      toggleActions: 'play none none none'
    },
    opacity: 0,
    y: 40,
    stagger: 0.12,
    duration: 0.7,
    ease: 'power2.out'
  });

  // Future of Work - Research Cards Reveal
  if (document.querySelector('.research-card')) {
    gsap.from('.research-card', {
      scrollTrigger: {
        trigger: '.research-cards-grid',
        start: 'top 85%',
        toggleActions: 'play none none none'
      },
      opacity: 0,
      y: 35,
      stagger: 0.15,
      duration: 0.8,
      ease: 'power2.out'
    });
  }

  // AI-Related Jobs - News Article Cards Reveal
  if (document.querySelector('.article-card')) {
    gsap.from('.article-card', {
      scrollTrigger: {
        trigger: '.news-cards-grid',
        start: 'top 85%',
        toggleActions: 'play none none none'
      },
      opacity: 0,
      y: 35,
      stagger: 0.15,
      duration: 0.8,
      ease: 'power2.out'
    });
  }

  // Agenda Cards Reveal
  if (document.querySelector('.agenda-accordion-card, .agenda-card')) {
    gsap.from('.agenda-accordion-card, .agenda-card', {
      scrollTrigger: {
        trigger: '.agenda-cards-stack, .agenda-grid',
        start: 'top 85%',
        toggleActions: 'play none none none'
      },
      opacity: 0,
      y: 25,
      stagger: 0.08,
      duration: 0.5,
      ease: 'power2.out'
    });
  }

  // Instructor Section
  gsap.from('.instructor-portrait', {
    scrollTrigger: {
      trigger: '.instructor-card',
      start: 'top 75%',
      toggleActions: 'play none none none'
    },
    opacity: 0,
    x: -40,
    duration: 0.9,
    ease: 'power3.out'
  });

  gsap.from('.instructor-content', {
    scrollTrigger: {
      trigger: '.instructor-card',
      start: 'top 75%',
      toggleActions: 'play none none none'
    },
    opacity: 0,
    x: 40,
    duration: 0.9,
    ease: 'power3.out'
  }, '-=0.6');

  // Pricing Card Reveal & Glow Pulse
  gsap.from('.pricing-card', {
    scrollTrigger: {
      trigger: '.pricing-wrapper',
      start: 'top 80%',
      toggleActions: 'play none none none'
    },
    opacity: 0,
    scale: 0.95,
    y: 30,
    duration: 0.8,
    ease: 'power2.out'
  });

  // Final CTA Reveal
  gsap.from('.final-cta-box', {
    scrollTrigger: {
      trigger: '.final-cta-section',
      start: 'top 80%',
      toggleActions: 'play none none none'
    },
    opacity: 0,
    y: 40,
    duration: 0.8,
    ease: 'power2.out'
  });
}

