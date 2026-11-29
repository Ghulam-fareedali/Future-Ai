import {
  createIcons,
  Cpu,
  ArrowRight,
  ArrowLeft,
  Menu,
  Calendar,
  Clock,
  Video,
  Play,
  Sparkles,
  Terminal,
  Globe,
  ShieldCheck,
  TrendingUp,
  DollarSign,
  Zap,
  CodeXml,
  Bot,
  CheckCircle2,
  ChevronDown,
  Star,
  Linkedin,
  Twitter,
  Youtube,
  Github,
  Mail,
  MessageCircle,
  MapPin,
  X,
  Gift,
  User,
  Check,
  CalendarPlus,
  MousePointer,
  Plus,
  RotateCcw,
  Activity,
  Layers,
  Briefcase,
  Compass,
  ShieldAlert,
  BarChart3,
  ExternalLink,
  Newspaper,
  ArrowUpRight,
  Info,
  Phone
} from 'lucide';

import { initCountdown } from './countdown.js';
import { initTestimonialCarousel } from './carousel.js';
import { initFeedbackGallery } from './feedback-lightbox.js';
import { initMarquee } from './marquee.js';
import { initModals } from './modal.js';
import { initAnimations } from './animations.js';
import { initLuminousBackground } from './luminous-bg.js';
import { initSpotlightCards } from './spotlight.js';
import { initMagneticButtons } from './magnetic.js';
import { initStatCounters } from './counter.js';
import { initWorkflowCanvas } from './workflow-canvas.js';
import { initCyberneticHud } from './hud.js';
import { initScrollPipeline } from './scroll-pipeline.js';

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize exact Lucide Icons
  createIcons({
    icons: {
      Cpu,
      ArrowRight,
      ArrowLeft,
      Menu,
      Calendar,
      Clock,
      Video,
      Play,
      Sparkles,
      Terminal,
      Globe,
      ShieldCheck,
      TrendingUp,
      DollarSign,
      Zap,
      CodeXml,
      Bot,
      CheckCircle2,
      ChevronDown,
      Star,
      Linkedin,
      Twitter,
      Youtube,
      Github,
      Mail,
      MessageCircle,
      MapPin,
      X,
      Gift,
      User,
      Check,
      CalendarPlus,
      MousePointer,
      Plus,
      RotateCcw,
      Activity,
      Layers,
      Briefcase,
      Compass,
      ShieldAlert,
      BarChart3,
      ExternalLink,
      Newspaper,
      ArrowUpRight,
      Info,
      Phone
    }
  });

  // 2. Initialize Luminous Background Canvas
  initLuminousBackground();

  // 3. Initialize Fixed Cockpit Cybernetic HUD
  initCyberneticHud();

  // 4. Initialize GSAP Pinned Scroll Pipeline
  initScrollPipeline();

  // 5. Initialize Interactive Spotlight Flashlight & 3D Tilt Cards
  initSpotlightCards();

  // 5. Initialize GSAP Magnetic Buttons
  initMagneticButtons();

  // 6. Initialize GSAP Scroll Counters
  initStatCounters();

  // 7. Initialize Interactive Showcase & Workflow Canvas
  initWorkflowCanvas();

  // 8. Initialize Countdown Timers
  initCountdown();

  // 9. Initialize Interactive Carousel, Feedback Lightbox & Marquee
  initTestimonialCarousel();
  initFeedbackGallery();
  initMarquee();

  // 10. Initialize Video & Quick Action Modals
  initModals();

  // 11. Initialize GSAP Entrance & ScrollTrigger Animations
  initAnimations();
});
