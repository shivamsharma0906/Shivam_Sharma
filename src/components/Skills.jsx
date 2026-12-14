import { useState, useEffect, useMemo } from 'react'
import { motion as Motion, AnimatePresence } from 'framer-motion'
import { ArrowUpRight, Sparkles, X, Link2 } from 'lucide-react'
import './Skills.css'

/* ─── Verified Project References (mirrors Projects.jsx) ───────────────── */
const VERIFIED_PROJECTS = {
  ecommerce: {
    id: 'ecommerce',
    title: 'E-Commerce Website',
    demo: 'https://e-commerce-website-taupe-mu.vercel.app/',
    github: 'https://github.com/shivamsharma0906/e-commerce-website',
  },
  juntoz: {
    id: 'juntoz',
    title: 'Juntoz',
    demo: 'https://juntoz-phi.vercel.app/',
    github: 'https://github.com/shivamsharma0906/Juntoz',
  },
  upasthiti: {
    id: 'upasthiti',
    title: 'Upasthiti',
    demo: 'https://upasthiti-gamma.vercel.app/',
    github: 'https://github.com/shivamsharma0906/Upasthiti',
  },
  liftfit: {
    id: 'liftfit',
    title: 'Lift & Fit',
    demo: 'https://liftandfit.vercel.app/',
    github: 'https://github.com/shivamsharma0906/Gym-website',
  },
}

/* ─── Accurate Vector Technology Icons (theme-adaptive via CSS vars) ───── */
function TechLogo({ id }) {
  const common = {
    viewBox: '0 0 24 24',
    fill: 'none',
    xmlns: 'http://www.w3.org/2000/svg',
    'aria-hidden': true,
    className: 'sk-tech-svg',
  }

  switch (id) {
    case 'python':
      return (
        <svg {...common}>
          <path d="M12 2.5C8.6 2.5 8.8 4.4 8.8 4.4V6.8H12.2V7.6H7.2C7.2 7.6 4.5 7.3 4.5 11.4C4.5 15.5 6.8 15.2 6.8 15.2H8.4V13.2C8.4 13.2 8.3 10.6 11 10.6H14.2C14.2 10.6 16.2 10.7 16.2 8.7V4.7C16.2 4.7 16.5 2.5 12 2.5ZM10.3 4.2C10.8 4.2 11.1 4.6 11.1 5C11.1 5.5 10.8 5.8 10.3 5.8C9.8 5.8 9.5 5.5 9.5 5C9.5 4.6 9.8 4.2 10.3 4.2Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M12 21.5C15.4 21.5 15.2 19.6 15.2 19.6V17.2H11.8V16.4H16.8C16.8 16.4 19.5 16.7 19.5 12.6C19.5 8.5 17.2 8.8 17.2 8.8H15.6V10.8C15.6 10.8 15.7 13.4 13 13.4H9.8C9.8 13.4 7.8 13.3 7.8 15.3V19.3C7.8 19.3 7.5 21.5 12 21.5ZM13.7 19.8C13.2 19.8 12.9 19.4 12.9 19C12.9 18.5 13.2 18.2 13.7 18.2C14.2 18.2 14.5 18.5 14.5 19C14.5 19.4 14.2 19.8 13.7 19.8Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      )
    case 'cpp':
      return (
        <svg {...common}>
          <path d="M12 2.5L20 7.1V16.9L12 21.5L4 16.9V7.1L12 2.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M10.8 9.6A2.8 2.8 0 1 0 10.8 14.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M13 12H16M14.5 10.5V13.5M17 12H19.4M18.2 10.8V13.2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      )
    case 'c':
      return (
        <svg {...common}>
          <path d="M12 2.5L20 7.1V16.9L12 21.5L4 16.9V7.1L12 2.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M14.6 9.3A3.5 3.5 0 1 0 14.6 14.7" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      )
    case 'javascript':
      return (
        <svg {...common}>
          <rect x="3" y="3" width="18" height="18" rx="2.5" stroke="currentColor" strokeWidth="1.6" />
          <path d="M10.5 10.5V15.5C10.5 16.5 9.8 17.2 8.7 17.2C7.9 17.2 7.4 16.9 7 16.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M17.2 11.4C16.7 10.7 15.9 10.4 15 10.4C13.9 10.4 13.2 11 13.2 11.9C13.2 12.9 14.1 13.3 15.2 13.7C16.5 14.1 17.3 14.6 17.3 15.7C17.3 16.7 16.4 17.3 15.1 17.3C14 17.3 13.2 16.9 12.7 16.1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      )
    case 'typescript':
      return (
        <svg {...common}>
          <rect x="3" y="3" width="18" height="18" rx="2.5" stroke="currentColor" strokeWidth="1.6" />
          <path d="M6.8 10.8H11.6M9.2 10.8V17.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M17.4 11.7C16.9 11 16.1 10.7 15.2 10.7C14.1 10.7 13.4 11.3 13.4 12.2C13.4 13.1 14.3 13.5 15.4 13.9C16.7 14.3 17.5 14.8 17.5 15.8C17.5 16.7 16.6 17.3 15.3 17.3C14.2 17.3 13.4 16.9 12.9 16.1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      )
    case 'sql':
      return (
        <svg {...common}>
          <ellipse cx="12" cy="6" rx="7" ry="2.8" stroke="currentColor" strokeWidth="1.6" />
          <path d="M5 6V12C5 13.5 8.1 14.8 12 14.8C15.9 14.8 19 13.5 19 12V6" stroke="currentColor" strokeWidth="1.6" />
          <path d="M5 12V18C5 19.5 8.1 20.8 12 20.8C15.9 20.8 19 19.5 19 18V12" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      )
    case 'react':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="1.9" fill="currentColor" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="currentColor" strokeWidth="1.4" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)" stroke="currentColor" strokeWidth="1.4" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(120 12 12)" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      )
    case 'nextjs':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9.2" stroke="currentColor" strokeWidth="1.6" />
          <path d="M8.8 16.2V7.8L17.4 18.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M15.2 7.8V12.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      )
    case 'css3':
      return (
        <svg {...common}>
          <path d="M4.5 3.5H19.5L18.1 18.2L12 20.5L5.9 18.2L4.5 3.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M8.2 8H15.8L15.4 11.4H9.4M15.2 14.8L12 15.8L8.8 14.8L8.6 13.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'tailwind':
      return (
        <svg {...common}>
          <path d="M12 6.5C9.3 6.5 7.6 7.8 7 10.5C8 9.2 9.1 8.7 10.4 9C11.2 9.2 11.7 9.8 12.3 10.4C13.3 11.4 14.4 12.5 16.8 12.5C19.5 12.5 21.2 11.2 21.8 8.5C20.8 9.8 19.7 10.3 18.4 10C17.6 9.8 17.1 9.2 16.5 8.6C15.5 7.6 14.4 6.5 12 6.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M7 12.5C4.3 12.5 2.6 13.8 2 16.5C3 15.2 4.1 14.7 5.4 15C6.2 15.2 6.7 15.8 7.3 16.4C8.3 17.4 9.4 18.5 11.8 18.5C14.5 18.5 16.2 17.2 16.8 14.5C15.8 15.8 14.7 16.3 13.4 16C12.6 15.8 12.1 15.2 11.5 14.6C10.5 13.6 9.4 12.5 7 12.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      )
    case 'framer':
      return (
        <svg {...common}>
          <path d="M5.5 3.5H18.5V9.5H12L5.5 3.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M5.5 9.5H12L18.5 15.5H5.5V9.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M5.5 15.5H12V21L5.5 15.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      )
    case 'nodejs':
      return (
        <svg {...common}>
          <path d="M12 2.4L20.3 7.2V16.8L12 21.6L3.7 16.8V7.2L12 2.4Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M9.2 15.4V8.8L14.8 15.2V8.6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'fastapi':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9.2" stroke="currentColor" strokeWidth="1.6" />
          <path d="M12.8 6.5L8.2 13H12L11.2 17.5L15.8 11H12L12.8 6.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      )
    case 'postgresql':
      return (
        <svg {...common}>
          <path d="M7.5 9.2C7.5 6.4 9.5 4.4 12.2 4.4C15.1 4.4 17.5 6.3 17.5 9.5C17.5 12.2 16 14.5 16 14.5C16 14.5 18 15.3 18 17.4C18 18.8 16.9 19.6 15.6 19.6C14.1 19.6 13.7 18.1 13.7 16.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M10.5 13.8V18.8M7.5 9.2C6 9.5 5 11.1 5.4 13.4C5.8 15.4 7.5 16.2 9 15.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="10.8" cy="8.5" r="0.9" fill="currentColor" />
        </svg>
      )
    case 'firebase':
      return (
        <svg {...common}>
          <path d="M6.2 17.5L8.4 4.2L12.5 11.4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M6.2 17.5L13.8 7.5L17.8 17.5L12 20.6L6.2 17.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      )
    case 'mongodb':
      return (
        <svg {...common}>
          <path d="M12 2.8C12 2.8 17.2 7.4 17.2 13.2C17.2 17.2 14.5 19.6 12 20.8C9.5 19.6 6.8 17.2 6.8 13.2C6.8 7.4 12 2.8 12 2.8Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M12 8.2V21.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      )
    case 'numpy':
      return (
        <svg {...common}>
          <path d="M12 3L20 7.5V16.5L12 21L4 16.5V7.5L12 3Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M4 7.5L12 12L20 7.5M12 12V21" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M8 14.5V9.8L12 14.2V9.8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'pandas':
      return (
        <svg {...common}>
          <rect x="6" y="4" width="2.6" height="11" rx="1" stroke="currentColor" strokeWidth="1.5" />
          <rect x="10.7" y="9" width="2.6" height="11" rx="1" stroke="currentColor" strokeWidth="1.5" />
          <rect x="15.4" y="4" width="2.6" height="11" rx="1" stroke="currentColor" strokeWidth="1.5" />
          <rect x="6" y="17.5" width="2.6" height="2.6" rx="0.8" fill="currentColor" />
          <rect x="15.4" y="17.5" width="2.6" height="2.6" rx="0.8" fill="currentColor" />
        </svg>
      )
    case 'scikit':
      return (
        <svg {...common}>
          <circle cx="9.2" cy="14.2" r="4.8" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="15.5" cy="9.2" r="4.2" stroke="currentColor" strokeWidth="1.5" />
          <path d="M7.4 14.2L11 14.2M15.5 7.4V11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      )
    case 'gemini-rag':
      return (
        <svg {...common}>
          <path d="M12 3C12 8 8 12 3 12C8 12 12 16 12 21C12 16 16 12 21 12C16 12 12 8 12 3Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="12" cy="12" r="1.4" fill="currentColor" />
        </svg>
      )
    case 'git':
      return (
        <svg {...common}>
          <rect x="4.9" y="4.9" width="14.2" height="14.2" rx="2" transform="rotate(45 12 12)" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="12" cy="8.8" r="1.4" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="12" cy="15.4" r="1.4" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="15.3" cy="12" r="1.4" stroke="currentColor" strokeWidth="1.4" />
          <path d="M12 10.2V14M13 9.7L14.4 11.1" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      )
    case 'github':
      return (
        <svg {...common}>
          <path d="M9 19C4.7 20.4 4.7 16.6 3 16M15 21V17.6C15.1 16.5 14.8 15.6 14 15C16.8 14.7 19.7 13.6 19.7 8.8C19.7 7.5 19.2 6.3 18.3 5.4C18.7 4.4 18.7 3.2 18.2 2.2C18.2 2.2 17.1 1.9 14.5 3.6C12.9 3.2 11.1 3.2 9.5 3.6C6.9 1.9 5.8 2.2 5.8 2.2C5.3 3.2 5.3 4.4 5.7 5.4C4.8 6.3 4.3 7.5 4.3 8.8C4.3 13.6 7.2 14.7 10 15C9.3 15.6 9 16.4 9 17.6V21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'docker':
      return (
        <svg {...common}>
          <path d="M3 13.5H20.5C20.5 17.2 17.2 19.5 12.2 19.5C7 19.5 3 17.2 3 13.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M6.5 10.5H9V13H6.5V10.5ZM9.8 10.5H12.3V13H9.8V10.5ZM13.1 10.5H15.6V13H13.1V10.5ZM9.8 7.5H12.3V10H9.8V7.5ZM13.1 7.5H15.6V10H13.1V7.5Z" stroke="currentColor" strokeWidth="1.35" strokeLinejoin="round" />
        </svg>
      )
    case 'linux':
      return (
        <svg {...common}>
          <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" stroke="currentColor" strokeWidth="1.6" />
          <path d="M7.5 9.5L10.5 12L7.5 14.5M12.2 14.5H16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'postman':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
          <path d="M8.5 14.8L15.6 8.2M12.6 8.2H15.6V11.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="9.2" cy="14.2" r="1.4" fill="currentColor" />
        </svg>
      )
    case 'vercel':
      return (
        <svg {...common}>
          <path d="M12 4L20.5 19H3.5L12 4Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
      )
    case 'pytorch':
      return (
        <svg {...common}>
          <path d="M15.8 7.6A6.5 6.5 0 1 1 7.6 7.8L12 3.5V7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="15.8" cy="5.8" r="1.2" fill="currentColor" />
        </svg>
      )
    case 'tensorflow':
      return (
        <svg {...common}>
          <path d="M12 3L19.5 7.3V11.4L15 8.8V11.8L17.4 13.2V16.6L15 15.2V19.6L12 21.3L4.5 17V7.3L12 3Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M12 3V21.3M4.5 7.3L12 11.6L19.5 7.3" stroke="currentColor" strokeWidth="1.35" strokeLinejoin="round" />
        </svg>
      )
    case 'opencv':
      return (
        <svg {...common}>
          <path d="M14.7 8A3.6 3.6 0 1 0 9.3 8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M10.1 14.8A3.6 3.6 0 1 0 6.5 11.6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M17.5 11.6A3.6 3.6 0 1 0 13.9 14.8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      )
    case 'langchain':
      return (
        <svg {...common}>
          <path d="M9.5 13.5L14.5 8.5M7.2 11.2L5.5 12.9A3.2 3.2 0 0 0 10 17.4L11.7 15.7M16.8 12.8L18.5 11.1A3.2 3.2 0 0 0 14 6.6L12.3 8.3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      )
    case 'transformers':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="9" cy="10.2" r="1.2" fill="currentColor" />
          <circle cx="15" cy="10.2" r="1.2" fill="currentColor" />
          <path d="M8.5 14.2C9.4 15.6 10.6 16.2 12 16.2C13.4 16.2 14.6 15.6 15.5 14.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      )
    case 'aws':
    default:
      return (
        <svg {...common}>
          <path d="M5.5 12.5L7.4 7L9.3 12.5M6.1 10.8H8.7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M11 7L12.2 12.5L13.5 8.4L14.8 12.5L16 7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M19.5 8.2C18.8 7.5 17.5 7.5 17.3 8.4C17.1 9.5 19.6 9.5 19.5 10.9C19.4 12 18.1 12.3 17.1 11.7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M5 16.2C9.2 19.2 14.8 19.2 19.2 15.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M17.4 14.8L19.8 15.5L18.8 17.9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
  }
}

/* ─── Verified Skills Data Structure ───────────────────────────────────── */
const SKILL_CATEGORIES = [
  {
    id: 'languages',
    title: 'Programming Languages',
    sceneKey: 'languages',
    learningGroup: false,
    items: [
      {
        id: 'python',
        name: 'Python',
        category: 'languages',
        brandColor: '#3776AB',
        lightBrandColor: '#2563EB',
        description: 'Primary language for machine learning experimentation, data preprocessing, FastAPI backends, and automation workflows.',
        learningStatus: 'applied',
        relatedProjectIds: ['upasthiti'],
        connectedIds: ['fastapi', 'numpy', 'pandas', 'scikit', 'pytorch'],
      },
      {
        id: 'typescript',
        name: 'TypeScript',
        category: 'languages',
        brandColor: '#3178C6',
        lightBrandColor: '#1D4ED8',
        description: 'Type-safe frontend engineering for maintainable component APIs and responsive client web development.',
        learningStatus: 'applied',
        relatedProjectIds: [],
        connectedIds: ['react', 'nextjs', 'javascript', 'tailwind'],
      },
      {
        id: 'javascript',
        name: 'JavaScript',
        category: 'languages',
        brandColor: '#F7DF1E',
        lightBrandColor: '#B45309',
        description: 'Interactive browser logic, React component state, async API integration, and full-stack Node.js runtime code.',
        learningStatus: 'applied',
        relatedProjectIds: ['ecommerce', 'juntoz', 'upasthiti', 'liftfit'],
        connectedIds: ['react', 'nodejs', 'typescript', 'css3'],
      },
      {
        id: 'cpp',
        name: 'C++',
        category: 'languages',
        brandColor: '#00599C',
        lightBrandColor: '#0369A1',
        description: 'Data structures, algorithmic problem solving, and foundational memory/performance-aware coursework.',
        learningStatus: 'applied',
        relatedProjectIds: [],
        connectedIds: ['c', 'python'],
      },
      {
        id: 'c',
        name: 'C',
        category: 'languages',
        brandColor: '#5C9BD5',
        lightBrandColor: '#0284C7',
        description: 'Core imperative programming, pointers, memory fundamentals, and foundational computer science studies.',
        learningStatus: 'applied',
        relatedProjectIds: [],
        connectedIds: ['cpp', 'linux'],
      },
      {
        id: 'sql',
        name: 'SQL',
        category: 'languages',
        brandColor: '#38BDF8',
        lightBrandColor: '#0284C7',
        description: 'Relational data modeling, indexed queries, and deterministic attendance/analytics persistence in PostgreSQL.',
        learningStatus: 'applied',
        relatedProjectIds: ['upasthiti'],
        connectedIds: ['postgresql', 'fastapi', 'nodejs'],
      },
    ],
  },
  {
    id: 'frontend',
    title: 'Frontend Development',
    sceneKey: 'fullstack',
    learningGroup: false,
    items: [
      {
        id: 'react',
        name: 'React',
        category: 'frontend',
        brandColor: '#61DAFB',
        lightBrandColor: '#0284C7',
        description: 'Component-based frontend development, custom hooks, and interactive multi-role web applications.',
        learningStatus: 'applied',
        relatedProjectIds: ['upasthiti', 'juntoz', 'ecommerce', 'liftfit'],
        connectedIds: ['javascript', 'typescript', 'nextjs', 'tailwind', 'framer'],
      },
      {
        id: 'nextjs',
        name: 'Next.js',
        category: 'frontend',
        brandColor: '#F5F7FF',
        lightBrandColor: '#070910',
        description: 'Modern React application routing, structured page rendering, and responsive web portfolio architecture.',
        learningStatus: 'applied',
        relatedProjectIds: ['juntoz'],
        connectedIds: ['react', 'typescript', 'tailwind', 'vercel'],
      },
      {
        id: 'tailwind',
        name: 'Tailwind CSS',
        category: 'frontend',
        brandColor: '#38BDF8',
        lightBrandColor: '#0284C7',
        description: 'Utility-first responsive layouts, design token consistency, and rapid interface styling across viewports.',
        learningStatus: 'applied',
        relatedProjectIds: ['juntoz', 'liftfit'],
        connectedIds: ['react', 'nextjs', 'css3'],
      },
      {
        id: 'css3',
        name: 'CSS3',
        category: 'frontend',
        brandColor: '#2965F1',
        lightBrandColor: '#1D4ED8',
        description: 'Custom design systems, CSS Grid/Flexbox layouts, fluid clamp typography, and dark/light theme variables.',
        learningStatus: 'applied',
        relatedProjectIds: ['ecommerce'],
        connectedIds: ['tailwind', 'react', 'javascript'],
      },
      {
        id: 'framer',
        name: 'Framer Motion',
        category: 'frontend',
        brandColor: '#BB4B96',
        lightBrandColor: '#9D174D',
        description: 'Accessible viewport reveals, smooth shared layout transitions, and reduced-motion aware UI animations.',
        learningStatus: 'applied',
        relatedProjectIds: ['juntoz', 'liftfit'],
        connectedIds: ['react', 'nextjs'],
      },
    ],
  },
  {
    id: 'backend',
    title: 'Backend & Databases',
    sceneKey: 'fullstack',
    learningGroup: false,
    items: [
      {
        id: 'nodejs',
        name: 'Node.js',
        category: 'backend',
        brandColor: '#5FA04E',
        lightBrandColor: '#15803D',
        description: 'Backend APIs, real-time application logic, authentication integration, and server-side JavaScript services.',
        learningStatus: 'applied',
        relatedProjectIds: ['upasthiti'],
        connectedIds: ['javascript', 'react', 'postgresql', 'mongodb', 'firebase'],
      },
      {
        id: 'fastapi',
        name: 'FastAPI',
        category: 'backend',
        brandColor: '#009688',
        lightBrandColor: '#0F766E',
        description: 'High-throughput Python REST endpoints powering Upasthiti’s hybrid RAG copilot and structured analytics services.',
        learningStatus: 'applied',
        relatedProjectIds: ['upasthiti'],
        connectedIds: ['python', 'postgresql', 'gemini-rag', 'postman'],
      },
      {
        id: 'postgresql',
        name: 'PostgreSQL',
        category: 'backend',
        brandColor: '#336791',
        lightBrandColor: '#1E40AF',
        description: 'Structured relational persistence for student, faculty, session, and attendance audit records.',
        learningStatus: 'applied',
        relatedProjectIds: ['upasthiti'],
        connectedIds: ['sql', 'fastapi', 'nodejs'],
      },
      {
        id: 'firebase',
        name: 'Firebase',
        category: 'backend',
        brandColor: '#FFCA28',
        lightBrandColor: '#B45309',
        description: 'Realtime cloud database workflows and authentication integration for responsive web applications.',
        learningStatus: 'applied',
        relatedProjectIds: [],
        connectedIds: ['react', 'nodejs', 'typescript'],
      },
      {
        id: 'mongodb',
        name: 'MongoDB',
        category: 'backend',
        brandColor: '#47A248',
        lightBrandColor: '#15803D',
        description: 'Document-oriented NoSQL schema modeling and flexible application data storage.',
        learningStatus: 'applied',
        relatedProjectIds: [],
        connectedIds: ['nodejs', 'postgresql'],
      },
    ],
  },
  {
    id: 'aiml',
    title: 'AI & Data Science',
    sceneKey: 'aiml',
    learningGroup: false,
    items: [
      {
        id: 'numpy',
        name: 'NumPy',
        category: 'aiml',
        brandColor: '#4DABCF',
        lightBrandColor: '#0369A1',
        description: 'Vectorized numerical arrays, linear algebra primitives, and tensor preprocessing for ML workflows.',
        learningStatus: 'applied',
        relatedProjectIds: [],
        connectedIds: ['python', 'pandas', 'scikit', 'pytorch'],
      },
      {
        id: 'pandas',
        name: 'Pandas',
        category: 'aiml',
        brandColor: '#E70488',
        lightBrandColor: '#BE185D',
        description: 'Tabular data cleaning, feature engineering, exploratory analysis, and dataset preparation.',
        learningStatus: 'applied',
        relatedProjectIds: [],
        connectedIds: ['python', 'numpy', 'scikit'],
      },
      {
        id: 'scikit',
        name: 'Scikit-learn',
        category: 'aiml',
        brandColor: '#F7931E',
        lightBrandColor: '#C2410C',
        description: 'Supervised classification/regression pipelines, preprocessing transformers, and model evaluation metrics.',
        learningStatus: 'applied',
        relatedProjectIds: [],
        connectedIds: ['python', 'numpy', 'pandas'],
      },
      {
        id: 'gemini-rag',
        name: 'Gemini & RAG',
        category: 'aiml',
        brandColor: '#00F0FF',
        lightBrandColor: '#0284C7',
        description: 'Source-grounded LLM generation paired with FAISS-BM25 hybrid retrieval in Upasthiti’s academic copilot.',
        learningStatus: 'applied',
        relatedProjectIds: ['upasthiti'],
        connectedIds: ['fastapi', 'python', 'langchain'],
      },
    ],
  },
  {
    id: 'tools',
    title: 'Developer Tools',
    sceneKey: 'cloud',
    learningGroup: false,
    items: [
      {
        id: 'git',
        name: 'Git',
        category: 'tools',
        brandColor: '#F05032',
        lightBrandColor: '#C2410C',
        description: 'Branching workflows, commit history management, and collaborative source versioning.',
        learningStatus: 'applied',
        relatedProjectIds: ['upasthiti', 'juntoz', 'ecommerce', 'liftfit'],
        connectedIds: ['github', 'vercel'],
      },
      {
        id: 'github',
        name: 'GitHub',
        category: 'tools',
        brandColor: '#F5F7FF',
        lightBrandColor: '#070910',
        description: 'Open-source repository hosting, pull-request reviews, and automated frontend deployments.',
        learningStatus: 'applied',
        relatedProjectIds: ['upasthiti', 'juntoz', 'ecommerce', 'liftfit'],
        connectedIds: ['git', 'vercel'],
      },
      {
        id: 'docker',
        name: 'Docker',
        category: 'tools',
        brandColor: '#2496ED',
        lightBrandColor: '#0369A1',
        description: 'Reproducible containerized development environments for Python and Node.js services.',
        learningStatus: 'applied',
        relatedProjectIds: [],
        connectedIds: ['linux', 'fastapi', 'nodejs'],
      },
      {
        id: 'linux',
        name: 'Linux / Bash',
        category: 'tools',
        brandColor: '#FCC624',
        lightBrandColor: '#B45309',
        description: 'CLI navigation, environment setup, shell scripting, and process management.',
        learningStatus: 'applied',
        relatedProjectIds: [],
        connectedIds: ['docker', 'git', 'c'],
      },
      {
        id: 'postman',
        name: 'Postman',
        category: 'tools',
        brandColor: '#FF6C37',
        lightBrandColor: '#C2410C',
        description: 'API endpoint inspection, request payload verification, and auth header testing.',
        learningStatus: 'applied',
        relatedProjectIds: [],
        connectedIds: ['fastapi', 'nodejs'],
      },
      {
        id: 'vercel',
        name: 'Vercel',
        category: 'tools',
        brandColor: '#F5F7FF',
        lightBrandColor: '#070910',
        description: 'Continuous frontend deployment, preview builds, and production web hosting.',
        learningStatus: 'applied',
        relatedProjectIds: ['ecommerce', 'juntoz', 'upasthiti', 'liftfit'],
        connectedIds: ['react', 'nextjs', 'github'],
      },
    ],
  },
  {
    id: 'learning',
    title: 'Currently Learning',
    sceneKey: 'aiml',
    learningGroup: true,
    items: [
      {
        id: 'pytorch',
        name: 'PyTorch',
        category: 'learning',
        brandColor: '#EE4C2C',
        lightBrandColor: '#C2410C',
        description: 'Actively learning neural network architectures, autograd training loops, and custom experimentation.',
        learningStatus: 'learning',
        relatedProjectIds: [],
        connectedIds: ['python', 'numpy', 'tensorflow'],
      },
      {
        id: 'tensorflow',
        name: 'TensorFlow',
        category: 'learning',
        brandColor: '#FF6F00',
        lightBrandColor: '#C2410C',
        description: 'Exploring deep learning model graphs, training techniques, and optimization through coursework.',
        learningStatus: 'learning',
        relatedProjectIds: [],
        connectedIds: ['python', 'pytorch'],
      },
      {
        id: 'opencv',
        name: 'OpenCV',
        category: 'learning',
        brandColor: '#5C3EE8',
        lightBrandColor: '#4338CA',
        description: 'Practicing image processing pipelines, filtering, detection basics, and OCR fundamentals.',
        learningStatus: 'learning',
        relatedProjectIds: [],
        connectedIds: ['python', 'numpy', 'pytorch'],
      },
      {
        id: 'langchain',
        name: 'LangChain',
        category: 'learning',
        brandColor: '#1C8D73',
        lightBrandColor: '#0F766E',
        description: 'Experimenting with LLM prompt chaining, document loaders, and retrieval-augmented patterns.',
        learningStatus: 'learning',
        relatedProjectIds: [],
        connectedIds: ['python', 'gemini-rag', 'transformers'],
      },
      {
        id: 'transformers',
        name: 'Transformers',
        category: 'learning',
        brandColor: '#FFD21E',
        lightBrandColor: '#B45309',
        description: 'Studying pretrained encoder/decoder NLP architectures and HuggingFace workflows.',
        learningStatus: 'learning',
        relatedProjectIds: [],
        connectedIds: ['pytorch', 'langchain'],
      },
      {
        id: 'aws',
        name: 'AWS',
        category: 'learning',
        brandColor: '#FF9900',
        lightBrandColor: '#B45309',
        description: 'Exploring cloud AI & ML foundations through the AWS AI & ML Scholars 2026 scholarship program.',
        learningStatus: 'learning',
        relatedProjectIds: [],
        connectedIds: ['python', 'docker'],
      },
    ],
  },
]

const ALL_SKILLS = SKILL_CATEGORIES.flatMap((c) => c.items)

function DetailCard({ skill, onClose, compact = false }) {
  if (!skill) return null
  const isLearning = skill.learningStatus === 'learning'
  const projects = (skill.relatedProjectIds || [])
    .map((pid) => VERIFIED_PROJECTS[pid])
    .filter(Boolean)

  const connectedNames = (skill.connectedIds || [])
    .map((cid) => ALL_SKILLS.find((s) => s.id === cid)?.name)
    .filter(Boolean)
    .slice(0, 4)

  return (
    <Motion.div
      className={`sk-detail-panel${compact ? ' is-inline' : ''}`}
      style={{
        '--tech-brand': skill.brandColor,
        '--tech-brand-light': skill.lightBrandColor || skill.brandColor,
      }}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      role="region"
      aria-label={`${skill.name} details`}
    >
      <div className="sk-detail-main">
        <div className="sk-detail-icon">
          <TechLogo id={skill.id} />
        </div>
        <div className="sk-detail-copy">
          <div className="sk-detail-head">
            <h3 className="sk-detail-name">{skill.name}</h3>
            {isLearning && (
              <span className="sk-detail-learning-badge">
                <Sparkles size={11} aria-hidden="true" />
                Currently Learning
              </span>
            )}
          </div>
          <p className="sk-detail-desc">{skill.description}</p>
        </div>
      </div>

      <div className="sk-detail-meta">
        {projects.length > 0 && (
          <div className="sk-detail-group">
            <span className="sk-detail-label">Used in</span>
            <div className="sk-detail-links">
              {projects.map((p) => (
                <a
                  key={p.id}
                  href={p.demo || p.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sk-proj-pill"
                  aria-label={`Open ${p.title} project`}
                >
                  <span>{p.title}</span>
                  <ArrowUpRight size={12} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        )}

        {connectedNames.length > 0 && (
          <div className="sk-detail-group">
            <span className="sk-detail-label">
              <Link2 size={11} aria-hidden="true" />
              Paired with
            </span>
            <div className="sk-detail-peers">
              {connectedNames.map((n) => (
                <span key={n} className="sk-peer-pill">{n}</span>
              ))}
            </div>
          </div>
        )}
      </div>

      <button
        type="button"
        className="sk-detail-close"
        onClick={onClose}
        aria-label={`Close ${skill.name} details`}
      >
        <X size={15} aria-hidden="true" />
      </button>
    </Motion.div>
  )
}

export default function Skills() {
  const [selectedId, setSelectedId] = useState(null)
  const [hoveredId, setHoveredId] = useState(null)
  const [isMobileLayout, setIsMobileLayout] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  )

  useEffect(() => {
    const onResize = () => setIsMobileLayout(window.innerWidth < 768)
    window.addEventListener('resize', onResize, { passive: true })
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && selectedId) {
        setSelectedId(null)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [selectedId])

  const selectedSkill = useMemo(
    () => ALL_SKILLS.find((s) => s.id === selectedId) || null,
    [selectedId]
  )

  const focusId = hoveredId || selectedId
  const focusSkill = useMemo(
    () => ALL_SKILLS.find((s) => s.id === focusId) || null,
    [focusId]
  )
  const connectedSet = useMemo(
    () => new Set(focusSkill?.connectedIds || []),
    [focusSkill]
  )

  const handleSelect = (tech, cat) => {
    const next = selectedId === tech.id ? null : tech.id
    setSelectedId(next)
    window.dispatchEvent(
      new CustomEvent('skillcategorychange', {
        detail: { category: next ? cat.sceneKey : 'all' },
      })
    )
  }

  const handleCategoryEnter = (cat) => {
    window.dispatchEvent(
      new CustomEvent('skillcategorychange', { detail: { category: cat.sceneKey } })
    )
  }

  return (
    <section id="skills">
      <div className="skills-container">
        <Motion.div
          className="skills-header"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="sk-header-main">
            <h2 className="sk-title">
              Technical <span className="sk-title-accent">Stack.</span>
            </h2>
            <p className="sk-subtitle">
              Languages, frameworks and tools I use to build applications and explore machine learning.
            </p>
          </div>
          <p className="sk-hint">
            Select a technology to inspect project links and related stack connections.
          </p>
        </Motion.div>

        {/* Desktop & Tablet Persistent Detail Inspector Dock */}
        {!isMobileLayout && (
          <div className="sk-inspector-slot">
            <AnimatePresence mode="wait">
              {selectedSkill ? (
                <DetailCard
                  key={selectedSkill.id}
                  skill={selectedSkill}
                  onClose={() => setSelectedId(null)}
                />
              ) : (
                <Motion.div
                  key="placeholder"
                  className="sk-inspector-idle"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <span className="sk-idle-dot" aria-hidden="true" />
                  <span>
                    {focusSkill
                      ? `${focusSkill.name} — ${focusSkill.description}`
                      : 'Click any technology below to inspect practical usage and verified project links.'}
                  </span>
                </Motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Balanced 2-Column Category Showcase */}
        <div className="sk-categories-grid">
          {SKILL_CATEGORIES.map((cat, catIdx) => {
            const hasActiveInCat = Boolean(
              selectedSkill && cat.items.some((i) => i.id === selectedSkill.id)
            )
            const hasRelatedInCat = Boolean(
              focusSkill &&
                cat.items.some((i) => i.id === focusSkill.id || connectedSet.has(i.id))
            )

            return (
              <Motion.div
                key={cat.id}
                className={`sk-category${cat.learningGroup ? ' is-learning' : ''}${
                  hasActiveInCat || hasRelatedInCat ? ' has-connection' : ''
                }`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{
                  duration: 0.5,
                  delay: catIdx * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                onMouseEnter={() => handleCategoryEnter(cat)}
              >
                {/* Decorative circuit trace */}
                <svg className="sk-cat-circuit" viewBox="0 0 180 18" fill="none" aria-hidden="true">
                  <path
                    d="M0 9 H118 L128 3 H180"
                    stroke="currentColor"
                    strokeWidth="1"
                    strokeOpacity="0.35"
                  />
                  <circle cx="128" cy="3" r="2" fill="currentColor" fillOpacity="0.65" />
                </svg>

                <div className="sk-cat-head">
                  <h3 className="sk-cat-title">{cat.title}</h3>
                  {cat.learningGroup && (
                    <span className="sk-learning-label">Active Exploration</span>
                  )}
                </div>

                <div className="sk-tech-grid">
                  {cat.items.map((tech, idx) => {
                    const isSelected = selectedId === tech.id
                    const isHovered = hoveredId === tech.id
                    const isRelated = Boolean(focusId && !isSelected && !isHovered && connectedSet.has(tech.id))

                    return (
                      <Motion.button
                        key={tech.id}
                        type="button"
                        className={`sk-tech-btn${isSelected ? ' is-selected' : ''}${
                          isHovered ? ' is-hovered' : ''
                        }${isRelated ? ' is-related' : ''}${
                          tech.learningStatus === 'learning' ? ' is-learning-node' : ''
                        }`}
                        style={{
                          '--tech-brand': tech.brandColor,
                          '--tech-brand-light': tech.lightBrandColor || tech.brandColor,
                        }}
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.1 }}
                        transition={{
                          duration: 0.38,
                          delay: Math.min(idx * 0.045, 0.25),
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        onClick={() => handleSelect(tech, cat)}
                        onMouseEnter={() => setHoveredId(tech.id)}
                        onMouseLeave={() => setHoveredId(null)}
                        onFocus={() => setHoveredId(tech.id)}
                        onBlur={() => setHoveredId(null)}
                        aria-pressed={isSelected}
                      >
                        <span className="sk-node-rail" aria-hidden="true" />
                        <span className="sk-tech-icon-box">
                          <TechLogo id={tech.id} />
                        </span>
                        <span className="sk-tech-name">{tech.name}</span>
                        {tech.learningStatus === 'learning' && (
                          <span className="sk-learning-dot" aria-label="Currently learning" />
                        )}
                      </Motion.button>
                    )
                  })}
                </div>

                {/* Mobile Inline Expandable Detail Panel (no page jump) */}
                {isMobileLayout && (
                  <AnimatePresence initial={false}>
                    {hasActiveInCat && (
                      <DetailCard
                        key={selectedSkill.id}
                        skill={selectedSkill}
                        onClose={() => setSelectedId(null)}
                        compact
                      />
                    )}
                  </AnimatePresence>
                )}
              </Motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
