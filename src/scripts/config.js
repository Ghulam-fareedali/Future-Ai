/**
 * Future AI Workshop — Central Content & Configuration
 * All workshop metadata, dates, pricing, agenda modules, and testimonials
 * can be edited here without touching markup.
 */

export const WORKSHOP_CONFIG = {
  brand: {
    name: "Future AI",
    tagline: "Asia's Premier AI Skills & Venture Training Academy",
    badge: "Don't Get Left Behind in the AI Era",
    logoText: "FUTURE<span class='text-primary'>.AI</span>",
    contactEmail: "admissions@futureai.education",
    whatsappNumber: "+92 308 8791910",
    supportDesk: "24/7 Priority WhatsApp Support"
  },
  
  session: {
    title: "Don't Just Learn AI. Build With AI. Grow With Future AI.",
    subtitle: "Learn ChatGPT, AI agents, automation, and practical software skills through guided training. Discover our white-label software opportunity and learn how to offer AI-powered business solutions under your own brand.",
    date: "Saturday, November 28, 2026",
    time: "7:00 PM PKT / 7:30 PM IST / 2:00 PM GMT",
    duration: "2 Hours Live & Interactive",
    seatsTotal: 100,
    seatsRemaining: 10,
    liveIndicator: "Live Batch Closing Soon"
  },

  pricing: {
    currency: "PKR",
    originalPrice: "2,999",
    discountedPrice: "49",
    discountPercentage: "98% OFF",
    bonusValue: "PKR 18,500",
    guaranteeText: "100% Satisfaction Guarantee — Zero Risk",
    registerUrl: "/programs/ai-workshop/register"
  },

  upsell: {
    enabled: true,
    title: "Future AI — 7-Day AI Foundation & Business Software Bundle",
    price: 4699,
    priceFormatted: "+ PKR 4,699",
    description: "Accelerate beyond the 2-hour masterclass. Get 7-day guided execution, workflow templates, plus our complete White-Label AI Business Software to launch and sell AI solutions under your own brand.",
    items: [
      "7-Day Guided AI Foundation Program",
      "Ready-to-Deploy AI Business Software",
      "White-Label Client Reseller Rights (100% Profits)",
      "AI Agents, N8N & Automation Pipelines",
      "Prompt Engineering & Vibe Coding",
      "Client Pitch Decks & Proposal Templates",
      "2 Additional Live Mentorship Sessions",
      "VIP Private Community & Software Support"
    ],
    checkboxLabel: "Yes, I want to add the 7-Day Program + Business Software (+ PKR 4,699)."
  },

  bankDetails: {
    bankName: "Meezan Bank Limited",
    accountTitle: "Future AI Labs (Pvt) Ltd",
    accountNumber: "0214 0108 9765 21",
    iban: "PK78MEZN0002140108976521",
    raastId: "03088791910",
    branch: "DHA Corporate Branch, Lahore",
    instructions: "Transfer the exact payable amount via your mobile banking app, ATM, or Raast. Save the transfer receipt screenshot and upload it below."
  },

  bonuses: [
    {
      title: "1,000+ Production-Ready AI Prompts Vault",
      value: "PKR 6,500",
      description: "Tested prompt library for marketing, coding, business strategy, and content creation."
    },
    {
      title: "5x No-Code AI Agent Automation Blueprints",
      value: "PKR 7,000",
      description: "Plug-and-play Make & Zapier templates to automate lead capture and client outreach."
    },
    {
      title: "Vibe Coding Starter Pack & Next.js AI Template",
      value: "PKR 5,000",
      description: "Instant boilerplates to ship AI web applications in less than 30 minutes."
    }
  ],

  stats: [
    {
      figure: "30 Crore+",
      label: "Job Roles Disrupted Globally",
      source: "Goldman Sachs AI Report",
      color: "var(--color-destructive)"
    },
    {
      figure: "40 Crore+",
      label: "Professionals Requiring AI Reskilling",
      source: "McKinsey Global Institute",
      color: "var(--color-accent-orange)"
    },
    {
      figure: "3.5x",
      label: "Higher Earnings for AI-Enabled Talent",
      source: "PwC Workforce Intelligence 2026",
      color: "var(--color-primary)"
    }
  ],

  benefits: [
    {
      icon: "clock",
      title: "Save 2-3 Hours Every Day",
      description: "Automate reports, high-stakes emails, pitch decks, and research briefs in minutes instead of exhausting hours."
    },
    {
      icon: "trending-up",
      title: "Get Ahead At Work",
      description: "Become the indispensable AI-augmented powerhouse in your company who delivers 5x faster with flawless quality."
    },
    {
      icon: "dollar-sign",
      title: "Create A 2nd Income",
      description: "Monetize AI skills through high-ticket freelancing, workflow consulting, client automations, and digital micro-agencies."
    },
    {
      icon: "zap",
      title: "Stop Feeling Left Behind",
      description: "Move past generic ChatGPT queries to professional tools: reasoning models, multimodal analysis, and automated workflows."
    },
    {
      icon: "code",
      title: "Build Websites & Apps",
      description: "Master 'Vibe Coding' — build full-stack web applications, tools, and SaaS prototypes without writing traditional syntax."
    },
    {
      icon: "bot",
      title: "Deploy Autonomous AI Agents",
      description: "Build self-executing AI agents that scrape data, handle customer support, and execute operations while you sleep."
    }
  ],

  agendaModules: [
    {
      number: "01",
      title: "AI Fundamentals & Reasoning Models",
      duration: "30 Mins",
      description: "Demystify modern LLM architectures. Learn chain-of-thought prompting, context window management, and zero-shot reasoning with GPT-4o, Claude 3.5 Sonnet, and Gemini 1.5 Pro.",
      outcomes: [
        "Master prompt engineering frameworks (CRISPE, Chain of Thought)",
        "Eliminate AI hallucinations with structured system instructions",
        "Build a personal automated research assistant"
      ],
      tag: "Foundation"
    },
    {
      number: "02",
      title: "AI Agents & Autonomous Workflows",
      duration: "30 Mins",
      description: "Step into the multi-agent era. Build autonomous task agents that plan, browse the web, use tools, and execute workflows without manual intervention.",
      outcomes: [
        "Understand Agentic Workflows vs Single Prompts",
        "Build a lead-generation & auto-enrichment AI agent",
        "Connect AI agents to WhatsApp, Gmail, and CRM systems"
      ],
      tag: "Automation"
    },
    {
      number: "03",
      title: "AI Content & Media Generation Mastery",
      duration: "30 Mins",
      description: "Create studio-grade visual and audio assets in minutes. From photorealistic Midjourney & Flux compositions to ElevenLabs voice clones and dynamic video clips.",
      outcomes: [
        "Generate commercial-grade marketing graphics and hero visuals",
        "Clone your voice for automated video voiceovers and podcasts",
        "Produce viral video scripts and dynamic short-form clips"
      ],
      tag: "Creative"
    },
    {
      number: "04",
      title: "Vibe Coding & Building AI Apps Without Code",
      duration: "30 Mins",
      description: "Turn ideas into live software. Learn how to direct AI coding engines to write, debug, and deploy complete interactive web applications from plain English prompts.",
      outcomes: [
        "Understand the 'Vibe Coding' methodology used by top founders",
        "Build a functional micro-SaaS application live during the session",
        "Deploy your live web application to the internet in 60 seconds"
      ],
      tag: "Builder"
    }
  ],

  instructor: {
    name: "Fareed Ali",
    role: "Lead AI Instructor & Founder",
    bio: "Passionate about practical AI, intelligent automation, and modern software development. Helping students, professionals, and entrepreneurs understand modern AI technologies and apply them to real-world challenges through practical, hands-on learning.",
    credentials: [
      "Building Practical AI & Business Automation Solutions",
      "Hands-On AI Education & Workflow Engineering",
      "Specialized in Autonomous Agents, LLM Integrations & N8N Automation"
    ],
    socials: {}
  },

  feedbackMockups: [
    {
      id: 1,
      image: "/images/feedback/feedback-1.jpg",
      alt: "Sample WhatsApp feedback mockup preview 1"
    },
    {
      id: 2,
      image: "/images/feedback/feedback-2.jpg",
      alt: "Sample WhatsApp feedback mockup preview 2"
    },
    {
      id: 3,
      image: "/images/feedback/feedback-3.jpg",
      alt: "Sample WhatsApp feedback mockup preview 3"
    },
    {
      id: 4,
      image: "/images/feedback/feedback-4.jpg",
      alt: "Sample WhatsApp feedback mockup preview 4"
    },
    {
      id: 5,
      image: "/images/feedback/feedback-5.jpg",
      alt: "Sample WhatsApp feedback mockup preview 5"
    },
    {
      id: 6,
      image: "/images/feedback/feedback-6.jpg",
      alt: "Sample WhatsApp feedback mockup preview 6"
    }
  ],

  socialProofLogos: [
    { name: "TechCrunch", label: "TechCrunch" },
    { name: "ProductHunt", label: "Product Hunt" },
    { name: "Y Combinator", label: "YC Alumni Network" },
    { name: "Wired", label: "WIRED" },
    { name: "Forbes Tech", label: "Forbes Tech Council" },
    { name: "Bloomberg", label: "Bloomberg Technology" }
  ]
};

