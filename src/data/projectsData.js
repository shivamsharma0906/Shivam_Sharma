/* ═══════════════════════════════════════════════════════════════════════
   Verified Portfolio Projects Data & Upasthiti Case Study Architecture
   Every link, dependency, feature, and benchmark mirrors repository sources.
   ═══════════════════════════════════════════════════════════════════════ */

export const PROJECTS_DATA = [
  {
    id: 'upasthiti',
    index: '01',
    name: 'Upasthiti',
    category: 'Full-Stack AI Academic Platform',
    flagship: true,
    featured: true,
    developmentStatus: 'Active Development (v3.0)',
    accent: '#00F0FF',
    description:
      'Institutional attendance and academic operations platform built with React, Express, PostgreSQL, and a FastAPI microservice delivering rotating QR sessions, role-based portals, deterministic attendance analytics, and hybrid RAG academic assistance.',
    problem:
      'Educational institutions juggle manual attendance registers, fragmented student timetables, and generic AI tools that hallucinate attendance math or expose sensitive academic records.',
    contribution:
      'Architected and built the React + TypeScript role portals, Express JWT/RBAC gateway, Prisma PostgreSQL schema, FastAPI Hybrid RAG microservice, and automated verification suite.',
    features: [
      'Cryptographically rotating QR sessions with JWT and role-based portal access',
      'Student, faculty, and admin workspaces persisted on PostgreSQL via Prisma ORM',
      'Hybrid RAG (FAISS CPU embeddings + BM25 RRF) returning chunk-level citations',
      'Google Gemini synthesis decoupled from deterministic attendance calculations',
    ],
    technologies: ['React', 'TypeScript', 'Express', 'FastAPI', 'PostgreSQL', 'Gemini API'],
    screenshot: {
      src: '/screenshots/upasthiti/dashboard.webp',
      srcSet:
        '/screenshots/upasthiti/dashboard-480w.webp 480w, /screenshots/upasthiti/dashboard-768w.webp 768w, /screenshots/upasthiti/dashboard.webp 1600w',
      alt: 'Upasthiti student dashboard displaying 81.3% attendance rate, QR check-in, class schedule, and compliance alerts',
      width: 1600,
      height: 900,
      caption: 'Student Dashboard & Attendance Overview',
    },
    additionalScreenshots: [
      {
        src: '/screenshots/upasthiti/attendance.webp',
        alt: 'Upasthiti course-by-course attendance breakdown and audit records',
        width: 1200,
        height: 675,
        caption: 'Attendance Log & Subject Breakdown',
      },
      {
        src: '/screenshots/upasthiti/analytics.webp',
        alt: 'Upasthiti academic performance assessment table and cumulative GPA summary',
        width: 1200,
        height: 675,
        caption: 'Academic Performance & CGPA Metrics',
      },
      {
        src: '/screenshots/upasthiti/ai-assistant.webp',
        alt: 'Upasthiti AI copilot interface with hybrid RAG prompt cards and citation workspace',
        width: 1200,
        height: 675,
        caption: 'Upasthiti AI — Hybrid RAG Copilot',
      },
      {
        src: '/screenshots/upasthiti-portal.webp',
        alt: 'Upasthiti 3.0 portal sign-in page highlighting live QR verification and strict routines',
        width: 1280,
        height: 720,
        caption: 'Portal Sign-In & Role Entry',
      },
    ],
    mobileScreenshot: {
      src: '/screenshots/upasthiti/mobile.webp',
      alt: 'Upasthiti mobile student dashboard with quick QR attendance action and bottom navigation',
      width: 780,
      height: 1688,
      caption: 'Mobile Student Dashboard (390×844)',
    },
    githubUrl: 'https://github.com/shivamsharma0906/Upasthiti',
    liveUrl: 'https://upasthiti-gamma.vercel.app/',
    caseStudy: {
      overview:
        'Upasthiti 3.0 is a multi-role academic operations platform serving students, faculty, and administrators. It pairs cryptographically rotating QR attendance sessions and conflict-free schedule matching with Upasthiti AI, a source-grounded academic copilot built behind a zero-trust API boundary.',
      problemStatement:
        'Classroom attendance systems often rely on error-prone manual logs while standalone LLM chatbots hallucinate attendance thresholds, invent timetable schedules, and lack strict institutional isolation.',
      contribution:
        'Designed and implemented the end-to-end monorepo: React 18 TypeScript dashboards, Express REST & AI proxy gateway with sliding-window rate limits, Prisma PostgreSQL schema with atomic JSON fallback, and the Python FastAPI retrieval/math microservice.',
      groupedStack: [
        {
          group: 'Frontend',
          items: ['React 18', 'TypeScript', 'Vite', 'Tailwind CSS', 'shadcn/ui', 'TanStack Query', 'Recharts', 'html5-qrcode'],
        },
        {
          group: 'Backend',
          items: ['Node.js', 'Express gateway', 'JWT + bcryptjs', 'Python FastAPI', 'Uvicorn', 'Pydantic'],
        },
        {
          group: 'Database',
          items: ['PostgreSQL 15+', 'Prisma ORM (@prisma/client)', 'Atomic Mutex JSON Fallback'],
        },
        {
          group: 'AI and Machine Learning',
          items: [
            'FAISS (IndexFlatIP cosine retrieval)',
            'sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2 (CPU)',
            'rank-bm25 (BM25Okapi + RRF fusion)',
            'Deterministic Python Attendance Math Engine',
            'scikit-learn, NumPy, Pandas',
          ],
        },
        {
          group: 'External Services',
          items: ['Google Gemini API (gemini-3.1-flash-lite via google-genai SDK)'],
        },
        {
          group: 'Deployment & QA',
          items: ['Vercel (Frontend)', 'Vitest + Supertest', 'Pytest', 'Playwright / Chromium checks'],
        },
      ],
      challenges: [
        {
          challenge: 'Preventing LLM hallucinations on exact attendance percentages and missable class counts.',
          solution:
            'Removed numerical reasoning from Gemini completely; routed attendance fractions, division-by-zero checks, and target calculations through deterministic Python tools verified by unit tests.',
        },
        {
          challenge: 'Supporting Hinglish and multilingual academic queries without GPU dependencies or dropped keywords.',
          solution:
            'Combined CPU-friendly multilingual MiniLM dense embeddings in FAISS with BM25Okapi lexical scoring fused via Reciprocal Rank Fusion (RRF), plus an abstention gate when retrieval evidence is weak.',
        },
        {
          challenge: 'Maintaining strict institutional data isolation across client, Express gateway, and FastAPI AI service.',
          solution:
            'Disabled browser-trusted user IDs; Express validates JWTs, applies PII scrubbing, and forwards authenticated actor headers signed with shared X-AI-Service-Secret.',
        },
      ],
      keyFeatures: [
        'Live QR check-in verification with rotating expiring session tokens and duplicate scan locks',
        'Department- and semester-scoped student, faculty, and administrator dashboards',
        'Hybrid RAG document Q&A supporting PDF, DOCX, TXT, and Markdown uploads with clickable citations',
        'Interactive practice quiz generator and deterministic conflict-free study planner',
      ],
      results: [
        {
          metric: '100% Recall@5',
          detail: 'Achieved across 65 benchmark retrieval queries using BM25 and Hybrid RRF over the sample evaluation corpus (42.87ms avg latency).',
        },
        {
          metric: '29 / 29 Automated Tests',
          detail: 'Verified 21/21 Vitest + Supertest JS/TS specs and 8/8 Pytest FastAPI AI service specs passing cleanly.',
        },
        {
          metric: '1,083 Synthetic Profiles',
          detail: 'Validated schema integrity across 8,567 sessions and 210,575 synthetic attendance records in evaluation fixtures.',
        },
      ],
    },
  },
  {
    id: 'juntoz',
    index: '02',
    name: 'Juntoz',
    category: 'Digital Marketing Agency Website',
    flagship: false,
    featured: true,
    developmentStatus: 'Deployed Production Site',
    accent: '#7957FF',
    description:
      'Agency website built with React, Vite, Tailwind CSS, and Framer Motion to structure marketing service funnels, specialty pages, case studies, and interactive client consultation flows.',
    problem:
      'Service-led marketing agencies need clear multi-service positioning and direct consultation entry points that remain navigable across desktop and mobile.',
    contribution:
      'Built responsive React frontend views, routing structure across specialty/case-study pages, form schemas with Zod, and interactive funnel transitions.',
    features: [
      'Structured multi-page React Router architecture for services, industries, and case studies',
      'Interactive consultation and onboarding enquiry flows backed by Zod schema validation',
      'Choreographed UI sections built with Framer Motion, GSAP, and Smooth Scroll (Lenis)',
    ],
    technologies: ['React', 'Vite', 'Tailwind CSS', 'Framer Motion', 'GSAP'],
    screenshot: {
      src: '/screenshots/juntoz/homepage.webp',
      srcSet:
        '/screenshots/juntoz/homepage-480w.webp 480w, /screenshots/juntoz/homepage-768w.webp 768w, /screenshots/juntoz/homepage.webp 1600w',
      alt: 'Juntoz digital marketing agency homepage featuring full-funnel system graphic and client KPIs',
      width: 1600,
      height: 900,
      caption: 'Full-Funnel Agency Hero & KPIs',
    },
    additionalScreenshots: [
      {
        src: '/screenshots/juntoz/services.webp',
        alt: 'Juntoz strategic marketing capabilities and service pillars overview',
        width: 1200,
        height: 675,
        caption: 'Core Marketing Services & Pillars',
      },
      {
        src: '/screenshots/juntoz/portfolio.webp',
        alt: 'Juntoz client case studies filter grid and verified ROI outcomes',
        width: 1200,
        height: 675,
        caption: 'Client Case Studies & Work Showcase',
      },
    ],
    mobileScreenshot: {
      src: '/screenshots/juntoz/mobile.webp',
      alt: 'Juntoz responsive mobile homepage layout with full-funnel graphic',
      width: 780,
      height: 1688,
      caption: 'Mobile Agency Experience (390×844)',
    },
    githubUrl: 'https://github.com/shivamsharma0906/Juntoz',
    liveUrl: 'https://juntoz-phi.vercel.app/',
    caseStudy: null,
  },
  {
    id: 'navya',
    index: '03',
    name: 'Navya',
    category: 'E-Commerce Web Application',
    flagship: false,
    featured: true,
    developmentStatus: 'Deployed Web Storefront',
    accent: '#38BDF8',
    description:
      'Client-side audio and electronics storefront developed with React, Zustand, and Firebase Auth featuring category filters, smart search, persistent carts, 3D product viewers, and simulated checkout.',
    problem:
      'Small online catalogs often lack responsive state synchronization between product filtering, multi-view detail pages, persistent carts, and authenticated sessions.',
    contribution:
      'Built React storefront pages, centralized Zustand cart/wishlist stores, Firebase authentication context, interactive 3D viewer integration, and multi-step simulated checkout.',
    features: [
      'Product browsing, category filtering, collections, and instant search navigation',
      'Zustand-powered shopping cart drawer, persisted state, and simulated multi-step checkout flow',
      'Firebase authentication integration and interactive Three.js product inspection views',
    ],
    technologies: ['React', 'Zustand', 'Firebase', 'Tailwind CSS', 'Three.js'],
    screenshot: {
      src: '/screenshots/navya/homepage.webp',
      srcSet:
        '/screenshots/navya/homepage-480w.webp 480w, /screenshots/navya/homepage-768w.webp 768w, /screenshots/navya/homepage.webp 1600w',
      alt: 'Navya e-commerce homepage spotlighting featured headphones hero campaign and navigation bar',
      width: 1600,
      height: 900,
      caption: 'Storefront Hero & Featured Electronics',
    },
    additionalScreenshots: [
      {
        src: '/screenshots/navya/products.webp',
        alt: 'Navya multi-category product listing grid with pricing, discounts, and quick add to cart',
        width: 1200,
        height: 675,
        caption: 'Product Listing & Category Catalog',
      },
      {
        src: '/screenshots/navya/product-details.webp',
        alt: 'Navya product details page featuring 360-degree visualizer badge, variants, and specs',
        width: 1200,
        height: 675,
        caption: 'Product Details & 3D Spin View',
      },
      {
        src: '/screenshots/navya/cart.webp',
        alt: 'Navya slide-over cart drawer displaying live item quantity controls and total summary',
        width: 1200,
        height: 675,
        caption: 'Slide-Over Cart Drawer with Live Total',
      },
    ],
    mobileScreenshot: {
      src: '/screenshots/navya/mobile.webp',
      alt: 'Navya mobile e-commerce storefront with bottom action dock and cart counter',
      width: 780,
      height: 1688,
      caption: 'Mobile Storefront View (390×844)',
    },
    githubUrl: 'https://github.com/shivamsharma0906/Navya',
    liveUrl: 'https://navya-kohl.vercel.app/',
    caseStudy: null,
  },
  {
    id: 'liftfit',
    index: '04',
    name: 'Lift & Fit',
    category: 'Fitness Web Application',
    flagship: false,
    featured: false,
    developmentStatus: 'Deployed Client Interface',
    accent: '#00F5A0',
    description:
      'Fitness brand web application written in TypeScript and React featuring structured training programs, trainer showcases, membership pricing cards, workout metrics charts, and Framer Motion transitions.',
    problem:
      'Independent fitness studios need interactive program discovery and clear trainer/pricing breakdowns without cluttered multi-page navigation.',
    contribution:
      'Developed modular TypeScript sections for training programs, diet plans, trainer cards, membership tiers, and Recharts visual workout progress views.',
    features: [
      'Modular sections covering workout programs, trainer profiles, and membership pricing tiers',
      'Interactive 3D-tilted cards and Recharts-based workout/diet visualization components',
    ],
    technologies: ['React', 'TypeScript', 'Vite', 'Framer Motion', 'Recharts'],
    screenshot: {
      src: '/screenshots/liftfit/homepage.webp',
      srcSet:
        '/screenshots/liftfit/homepage-480w.webp 480w, /screenshots/liftfit/homepage-768w.webp 768w, /screenshots/liftfit/homepage.webp 1600w',
      alt: 'Lift & Fit fitness studio homepage hero featuring bold typography and membership stats',
      width: 1600,
      height: 900,
      caption: 'Studio Hero & Metrics Overview',
    },
    additionalScreenshots: [
      {
        src: '/screenshots/liftfit/programs.webp',
        alt: 'Lift & Fit training programs grid covering strength training, HIIT cardio, and yoga',
        width: 1200,
        height: 675,
        caption: 'Training Programs Overview',
      },
      {
        src: '/screenshots/liftfit/membership.webp',
        alt: 'Lift & Fit membership pricing tiers comparing Starter, Pro, and Elite plans',
        width: 1200,
        height: 675,
        caption: 'Membership Tiers & Pricing Plans',
      },
    ],
    mobileScreenshot: {
      src: '/screenshots/liftfit/mobile.webp',
      alt: 'Lift & Fit mobile fitness studio landing page layout',
      width: 780,
      height: 1688,
      caption: 'Mobile Studio Experience (390×844)',
    },
    githubUrl: 'https://github.com/shivamsharma0906/Gym-website',
    liveUrl: 'https://liftandfit.vercel.app/',
    caseStudy: null,
  },
]
