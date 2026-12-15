import knowledgeData from '../data/portfolio/knowledgeChunks.json' with { type: 'json' }

export const KNOWLEDGE_CHUNKS = knowledgeData.chunks || []

/* Strict allowlist mapping verified source IDs to internal anchors, modal triggers, or approved URLs */
export const VERIFIED_SOURCES = {
  about: {
    id: 'about',
    label: 'About Me',
    kind: 'internal',
    href: '#about',
  },
  experience: {
    id: 'experience',
    label: 'Experience & Education',
    kind: 'internal',
    href: '#experience',
  },
  focus: {
    id: 'focus',
    label: 'Areas of Focus',
    kind: 'internal',
    href: '#ai-ml-expertise',
  },
  projects: {
    id: 'projects',
    label: 'Featured Projects',
    kind: 'internal',
    href: '#projects',
  },
  'upasthiti-case-study': {
    id: 'upasthiti-case-study',
    label: 'Upasthiti Case Study',
    kind: 'case_study',
    projectId: 'upasthiti',
    href: '#projects',
  },
  'upasthiti-github': {
    id: 'upasthiti-github',
    label: 'Upasthiti GitHub',
    kind: 'external',
    href: 'https://github.com/shivamsharma0906/Upasthiti',
  },
  'upasthiti-demo': {
    id: 'upasthiti-demo',
    label: 'Upasthiti Live Demo',
    kind: 'external',
    href: 'https://upasthiti-gamma.vercel.app/',
  },
  'project-juntoz': {
    id: 'project-juntoz',
    label: 'Juntoz Project',
    kind: 'project',
    projectName: 'Juntoz',
    href: '#projects',
  },
  'juntoz-demo': {
    id: 'juntoz-demo',
    label: 'Juntoz Live Site',
    kind: 'external',
    href: 'https://juntoz-phi.vercel.app/',
  },
  'juntoz-github': {
    id: 'juntoz-github',
    label: 'Juntoz GitHub',
    kind: 'external',
    href: 'https://github.com/shivamsharma0906/Juntoz',
  },
  'project-navya': {
    id: 'project-navya',
    label: 'Navya Storefront',
    kind: 'project',
    projectName: 'Navya',
    href: '#projects',
  },
  'navya-demo': {
    id: 'navya-demo',
    label: 'Navya Live Demo',
    kind: 'external',
    href: 'https://navya-kohl.vercel.app/',
  },
  'navya-github': {
    id: 'navya-github',
    label: 'Navya GitHub',
    kind: 'external',
    href: 'https://github.com/shivamsharma0906/Navya',
  },
  'project-liftfit': {
    id: 'project-liftfit',
    label: 'Lift & Fit',
    kind: 'internal',
    href: '#projects',
  },
  'liftfit-demo': {
    id: 'liftfit-demo',
    label: 'Lift & Fit Demo',
    kind: 'external',
    href: 'https://liftandfit.vercel.app/',
  },
  'liftfit-github': {
    id: 'liftfit-github',
    label: 'Lift & Fit GitHub',
    kind: 'external',
    href: 'https://github.com/shivamsharma0906/Gym-website',
  },
  skills: {
    id: 'skills',
    label: 'Technical Skills',
    kind: 'internal',
    href: '#skills',
  },
  'aws-scholar': {
    id: 'aws-scholar',
    label: 'AWS Scholars Programme',
    kind: 'external',
    href: 'https://aws.amazon.com/about-aws/our-impact/scholars/',
  },
  github: {
    id: 'github',
    label: 'GitHub Profile',
    kind: 'external',
    href: 'https://github.com/shivamsharma0906',
  },
  linkedin: {
    id: 'linkedin',
    label: 'LinkedIn',
    kind: 'external',
    href: 'https://www.linkedin.com/in/shivam-sharma0906/',
  },
  resume: {
    id: 'resume',
    label: 'Resume PDF',
    kind: 'external',
    href: '/shivam_resume.pdf',
  },
  contact: {
    id: 'contact',
    label: 'Contact Section',
    kind: 'internal',
    href: '#contact',
  },
}

const STOPWORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'in', 'on', 'at', 'of', 'for', 'to', 'and', 'or',
  'with', 'by', 'from', 'does', 'do', 'did', 'has', 'have', 'had', 'can', 'could', 'would', 'will',
  'what', 'which', 'who', 'whom', 'where', 'when', 'why', 'how', 'tell', 'me', 'about', 'shivam',
  'sharma', 'his', 'he', 'him', 'its', 'it', 'that', 'this', 'those', 'these', 'more', 'please', 'any',
  'bhai', 'yaar', 'sir', 'bro', 'ji', 'please', 'pls', 'plz', 'kya', 'hai', 'hain', 'ho', 'ka', 'ke',
  'ki', 'ko', 'me', 'se', 'aur', 'par', 'bhi', 'ek', 'toh', 'to', 'pe',
])

/* Typos, shorthand, Hindi (Devanagari) & Romanized Hinglish -> canonical retrieval tokens */
const NORMALIZATION_REPLACEMENTS = [
  [/शिवम/g, 'shivam'],
  [/इंटर्नशिप/g, 'internship'],
  [/प्रोजेक्ट्स|प्रोजेक्ट/g, 'project'],
  [/रिज्यूमे|सीवी/g, 'resume'],
  [/कौशल|स्किल्स/g, 'skills'],
  [/संपर्क/g, 'contact'],
  [/शिक्षा|पढ़ाई|कॉलेज/g, 'education college'],
  [/कहाँ|कहां/g, 'location where'],
  [/उपलब्ध/g, 'available'],
  [/अनुभव|काम/g, 'experience work'],
  [/क्या/g, 'what'],
  [/कौन/g, 'who'],
  [/कैसे/g, 'how'],
  [/बताओ|बताइए|बोलो/g, 'tell'],
  [/\b(upasthi|upastiti|upasthithi|upasthitee|upsthti|upasthti|upasithi|upasithiti)\b/g, 'upasthiti'],
  [/\b(juntozz|juntoos|juntuz|juntox)\b/g, 'juntoz'],
  [/\b(navyaa|naviya|e-comerce|ecomerce)\b/g, 'navya'],
  [/\b(lift\s*&?\s*fit|liftfit|liftandfit)\b/g, 'liftfit'],
  [/\b(intership|internsip|intrnship|internshp)\b/g, 'internship'],
  [/\b(experince|exprience|experiance|expernce)\b/g, 'experience'],
  [/\b(projct|projcts|proejct|proejcts|prjct)\b/g, 'projects'],
  [/\b(skils|skilz|sklls|tek|technologes)\b/g, 'skills technologies'],
  [/\b(resum|rezume|resme|rsum|cv)\b/g, 'resume'],
  [/\b(educaton|edukation|edcation|colg|collge|clg)\b/g, 'education college'],
  [/\b(tmsl|techno\s*main)\b/g, 'techno main salt lake'],
  [/\b(pyhton|pythn|pyton)\b/g, 'python'],
  [/\b(javascrpt|javscript)\b/g, 'javascript'],
  [/\b(typescrpt|typscript)\b/g, 'typescript'],
  [/\b(recat|raect|reac)\b/g, 'react'],
  [/\b(fastpai|fastpi)\b/g, 'fastapi'],
  [/\b(postgress|postgre|postgrsql|psql)\b/g, 'postgresql'],
  [/\b(machin|machne|mchine)\b/g, 'machine'],
  [/\b(artifical|artifcial)\b/g, 'artificial'],
  [/\b(intligence|inteligence)\b/g, 'intelligence'],
  [/\b(scholor|scholrship|scholership)\b/g, 'scholar scholarship'],
  [/\b(githubb|githb|gtihub)\b/g, 'github'],
  [/\b(linkdin|linkedn|linkeidn)\b/g, 'linkedin'],
  [/\b(archtecture|architecure|arkitecture)\b/g, 'architecture'],
  [/\b(availablity|avalability|avaiable|avilable)\b/g, 'availability available'],
  [/\b(kaam|naukri|kaam\s+karta|kaam\s+karte)\b/g, 'work experience'],
  [/\b(padhai|padai|parhai|degree\s+kya)\b/g, 'education college degree'],
  [/\b(kaha\s+rehta|kaha\s+rehte|kaha\s+se|kahan\s+se|kidhar)\b/g, 'location kolkata'],
  [/\b(kya\s+banaya|banaya\s+hai|bnaya)\b/g, 'projects built'],
  [/\b(aata\s+hai|kya\s+aata|sikha\s+hai)\b/g, 'skills technologies'],
  [/\b(seekh\s+raha|seekh\s+rahe|sikh\s+raha)\b/g, 'currently learning focus'],
  [/\b(sampark|baat\s+kar|baat\s+kare|kaise\s+mile|kaise\s+contact)\b/g, 'contact email'],
  [/\b(dikhao|bhejo|do|de\s+do|chahiye)\b/g, 'show'],
  [/\b(batao|batayiye|bataiye|samjhao|bata)\b/g, 'explain'],
  [/\b(uska|uski|uske|usme|iska|iski|iske|isme|wo|woh|ye|yeh)\b/g, 'it its'],
]

const FUZZY_VOCAB = [
  'upasthiti', 'juntoz', 'navya', 'liftfit', 'internship', 'experience', 'education',
  'scholarship', 'projects', 'project', 'featured', 'features', 'architecture', 'postgresql',
  'typescript', 'javascript', 'fastapi', 'pytorch', 'tensorflow', 'langchain', 'computer',
  'learning', 'techno', 'kolkata', 'mumbai', 'resume', 'github', 'linkedin', 'contact',
  'database', 'frontend', 'backend', 'available', 'availability', 'developer', 'recruiter',
  'attendance', 'retrieval', 'hallucination', 'zustand', 'firebase', 'showcase', 'coursework',
]

const ENTITY_PATTERNS = [
  { id: 'upasthiti', pattern: /\b(upasthiti|attendance|qr|rag|faiss|bm25)\b/i },
  { id: 'juntoz', pattern: /\b(juntoz|agency|business development|clients?)\b/i },
  { id: 'navya', pattern: /\b(navya|e-?commerce|storefront|zustand|shopping cart)\b/i },
  { id: 'liftfit', pattern: /\b(lift\s*&?\s*fit|liftfit|gym|fitness)\b/i },
  { id: 'aws', pattern: /\b(aws|scholar|scholarship|udacity|nanodegree|4,?500|100,?000)\b/i },
  { id: 'education', pattern: /\b(education|degree|b\.?tech|college|techno main|salt lake|coursework|graduate|graduation|2028)\b/i },
]

const UNVERIFIED_TRAP_PATTERNS = [
  /\b(cgpa|gpa|sgpa|percentage|marks|grade|rank|backlogs?)\b/i,
  /\b(salary|ctc|stipend|compensation|package|pay|expected pay)\b/i,
  /\b(revenue|client count|how many clients|how many websites|kitne clients|conversion rate|team size)\b/i,
  /\b(phone number|mobile number|whatsapp number|home address|date of birth|birthday|age|password|secret|api key)\b/i,
]

/* Verified foundational CS, AI/ML & Web Dev concepts tied cleanly to Shivam's stack */
const TECHNICAL_CONCEPTS = [
  {
    id: 'rag',
    pattern: /\b(rag|retrieval[- ]augmented|hybrid retrieval|faiss|bm25|rrf|vector search|embeddings?)\b/i,
    title: 'Retrieval-Augmented Generation (RAG) & Hybrid Search',
    short:
      'RAG retrieves verified documents before generating an answer so the LLM stays grounded in real data rather than guessing. In Upasthiti, Shivam paired FAISS dense vector search (`MiniLM` CPU embeddings) with BM25 lexical matching fused via Reciprocal Rank Fusion (RRF), plus an abstention gate when retrieval evidence is weak.',
    detail:
      'Retrieval-Augmented Generation (RAG) separates knowledge storage from language synthesis:\n' +
      '- **Indexing & Retrieval:** Documents are split into chunks, embedded into vectors (`FAISS`), and indexed lexically (`BM25`). Hybrid RRF merges semantic understanding with exact keyword precision.\n' +
      '- **Grounding & Verification:** Only top retrieved chunks are passed into the prompt so answers cite real sources.\n' +
      '- **How Shivam Applies It:** Upasthiti uses a FastAPI Hybrid RAG microservice (`IndexFlatIP` + `BM25Okapi` + RRF) and routes attendance calculations to deterministic Python tools so Gemini never guesses numbers.',
    sources: ['upasthiti-case-study', 'upasthiti-github'],
  },
  {
    id: 'jwt-rbac',
    pattern: /\b(jwt|rbac|role[- ]based|authentication|authorization|auth token)\b/i,
    title: 'JWT & Role-Based Access Control (RBAC)',
    short:
      'JWT (JSON Web Token) proves who the user is via a cryptographically signed token, while RBAC restricts endpoints and data to roles like student, faculty, or admin. In Upasthiti, the Express gateway validates every JWT instead of trusting client-supplied user IDs.',
    detail:
      'JWT handles stateless authentication and RBAC enforces per-role permissions:\n' +
      '- **JWT:** Signed server-side so tampered tokens are rejected cleanly.\n' +
      '- **RBAC Boundary:** Middleware inspects the verified role claim before querying PostgreSQL.\n' +
      '- **In Shivam’s Work:** Upasthiti enforces JWT + bcryptjs RBAC in Express (`X-AI-Service-Secret` between gateway and FastAPI), while Navya uses Firebase Auth for storefront sessions.',
    sources: ['upasthiti-case-study', 'project-navya'],
  },
  {
    id: 'react-zustand',
    pattern: /\b(react|hooks?|state management|zustand|virtual dom|next\.?js|frontend)\b/i,
    title: 'React & State Management',
    short:
      'React builds composable UI components from declarative state (`useState`, `useEffect`), while libraries like Zustand handle shared global state like shopping carts without heavy boilerplate. Shivam uses React 18/19 across all four portfolio projects and Zustand for persistent cart/wishlist state in Navya.',
    detail:
      'Modern React apps split UI and state intentionally:\n' +
      '- **Component & Server State:** Hooks and TanStack Query manage local views and cached API fetching (used across Upasthiti’s role dashboards).\n' +
      '- **Global Client State:** Zustand provides minimal store slices with local persistence (used for Navya’s cart drawer and multi-step checkout).\n' +
      '- **Routing & Motion:** Next.js/React Router handle navigation alongside Framer Motion transitions.',
    sources: ['projects', 'skills'],
  },
  {
    id: 'fastapi-express',
    pattern: /\b(fastapi|express|rest api|backend|microservice|node\.?js)\b/i,
    title: 'FastAPI, Express & Backend API Architecture',
    short:
      'Express is a fast Node.js HTTP/middleware framework ideal for auth gateways and API orchestration, while Python FastAPI offers async endpoints with Pydantic validation tailored for ML and data services. Upasthiti uses an Express gateway for RBAC and rate limiting alongside a FastAPI microservice for Hybrid RAG.',
    detail:
      'Pairing Express and FastAPI matches each runtime to its strengths:\n' +
      '- **Express (Node.js):** Handles JWT auth, sliding-window rate limiting, PII scrubbing, and Prisma/PostgreSQL queries.\n' +
      '- **FastAPI (Python):** Runs CPU vector retrieval (`FAISS`), `BM25`, deterministic attendance math, and Gemini streaming.\n' +
      '- **Service Boundary:** Services communicate across an authenticated internal boundary.',
    sources: ['upasthiti-case-study', 'skills'],
  },
  {
    id: 'sql-db',
    pattern: /\b(postgresql|postgres|prisma|sql|nosql|mongodb|database|orm)\b/i,
    title: 'SQL Databases, PostgreSQL & Prisma ORM',
    short:
      'PostgreSQL is a relational SQL database suited for structured, consistent records like student attendance and schedules, whereas NoSQL (MongoDB/Firebase) stores flexible JSON-like documents. Upasthiti persists institutional records in PostgreSQL via Prisma ORM for type-safe queries.',
    detail:
      'Relational vs Document Databases:\n' +
      '- **PostgreSQL + Prisma ORM:** Enforces foreign keys, ACID transactions, and typed schemas (used in Upasthiti for users, sessions, and audit logs).\n' +
      '- **Firebase / MongoDB:** Flexible document storage used in rapid web apps and auth flows (Firebase used in Navya and client work).',
    sources: ['upasthiti-case-study', 'skills'],
  },
  {
    id: 'ml-dl-cv',
    pattern: /\b(machine learning|deep learning|overfitting|underfitting|neural network|pytorch|tensorflow|opencv|computer vision|scikit[- ]learn|ml|dl|nlp)\b/i,
    title: 'Machine Learning, Deep Learning & Computer Vision',
    short:
      'Machine Learning learns predictive patterns from structured features (using tools like Pandas and Scikit-learn), Deep Learning trains multi-layer neural networks (PyTorch/TensorFlow), and Computer Vision interprets visual inputs (OpenCV). Shivam is studying these in B.Tech CSE (AI & ML) alongside hands-on experimentation.',
    detail:
      'Key AI/ML Pillars Shivam is exploring:\n' +
      '- **Classical ML (`Python`, `Pandas`, `Scikit-learn`):** Data cleaning, feature engineering, preventing overfitting via validation splits, and evaluation metrics.\n' +
      '- **Deep Learning (`PyTorch`, `TensorFlow`, `NumPy`):** Neural network layers, loss optimization, and autograd training loops.\n' +
      '- **Computer Vision & GenAI (`OpenCV`, `LangChain`, `RAG`):** Image processing/OCR concepts alongside grounded LLM retrieval.',
    sources: ['focus', 'skills'],
  },
]

function boundedEditDistance(a, b, maxDist = 2) {
  if (Math.abs(a.length - b.length) > maxDist) return maxDist + 1
  const dp = Array.from({ length: a.length + 1 }, (_, i) => i)
  for (let j = 1; j <= b.length; j++) {
    let prev = dp[0]
    dp[0] = j
    let rowMin = dp[0]
    for (let i = 1; i <= a.length; i++) {
      const cur = dp[i]
      if (a[i - 1] === b[j - 1]) {
        dp[i] = prev
      } else {
        dp[i] = 1 + Math.min(prev, dp[i - 1], dp[i])
      }
      prev = cur
      if (dp[i] < rowMin) rowMin = dp[i]
    }
    if (rowMin > maxDist) return maxDist + 1
  }
  return dp[a.length]
}

export function detectLanguagePreference(text) {
  const s = String(text || '')
  if (/[\u0900-\u097F]/.test(s)) return 'hindi'
  if (/\b(kaise|kya|kaun|kaha|kahan|kidhar|hai|hain|batao|batayiye|samjhao|iska|iski|iske|isme|uska|uski|usme|bhejo|dikhao|padhai|kaam|namaste|namaskar|shukriya|dhanyawad|bhai|yaar|aata|seekh|karta|karte|chahiye|mera|tum|aap)\b/i.test(s)) {
    return 'hinglish'
  }
  return 'english'
}

export function wantsDetailedExplanation(text) {
  return /\b(detail|details|detailed|deep dive|in depth|explain thoroughly|step by step|architecture|how does .* work|everything about|breakdown|vistar|detail me|poora samjhao)\b/i.test(String(text || ''))
}

export function normalizeQuery(text) {
  let s = String(text || '').toLowerCase().trim()
  for (const [rx, rep] of NORMALIZATION_REPLACEMENTS) {
    s = s.replace(rx, ` ${rep} `)
  }
  s = s.replace(/\s+/g, ' ').trim()

  // Correct remaining unknown typos (>= 5 chars) against core domain vocabulary
  const words = s.split(' ')
  const fixed = words.map((raw) => {
    const clean = raw.replace(/[^a-z0-9]/g, '')
    if (clean.length < 5 || FUZZY_VOCAB.includes(clean)) return raw
    let best = null
    let bestDist = 3
    for (const target of FUZZY_VOCAB) {
      const d = boundedEditDistance(clean, target, 2)
      if (d < bestDist) {
        bestDist = d
        best = target
      }
    }
    return best || raw
  })
  return fixed.join(' ').trim()
}

export function tokenize(text) {
  const normalized = normalizeQuery(text)
  return normalized
    .replace(/[^a-z0-9+.#/\s-]/g, ' ')
    .split(/\s+/)
    .map((t) => t.replace(/^[.-]+|[.-]+$/g, ''))
    .filter((t) => t.length >= 2 && !STOPWORDS.has(t))
}

export function detectActiveEntity(query, history = []) {
  const normalized = normalizeQuery(query)

  // Avoid pinning a single entity when asking to compare or list all projects
  if (/\b(all(\s+\w+)?\s+projects?|featured\s+projects?|every\s+project|compare|both|sabhi|saare)\b/i.test(normalized) ||
      /\b(all(\s+\w+)?\s+projects?|featured\s+projects?)\b/i.test(query)) {
    return null
  }

  for (const e of ENTITY_PATTERNS) {
    if (e.pattern.test(query) || e.pattern.test(normalized)) return e.id
  }

  const wordCount = normalized.split(/\s+/).filter(Boolean).length
  const followUpCue =
    /\b(it|its|that|this|there|he|his|they|their|tech|stack|technologies|demo|link|github|repo|architecture|features?|more|details?|challenges?|database|backend|frontend|tests?|testing|deploy|deployed|live|source|explain|why|how|also|same)\b/i.test(normalized) ||
    (wordCount <= 4 && !/^(hi|hey|hello|namaste|thanks|thank you|bye)$/i.test(normalized))

  if (!followUpCue || !Array.isArray(history) || history.length === 0) return null

  for (let i = history.length - 1; i >= 0; i--) {
    const turn = history[i]
    const text = typeof turn?.text === 'string' ? turn.text : ''
    const normTurn = normalizeQuery(text)
    for (const e of ENTITY_PATTERNS) {
      if (e.pattern.test(text) || e.pattern.test(normTurn)) return e.id
    }
  }
  return null
}

function getProjectSourceIds(entityId) {
  if (entityId === 'upasthiti') return ['upasthiti-case-study', 'upasthiti-github', 'upasthiti-demo']
  if (entityId === 'juntoz') return ['project-juntoz', 'juntoz-github', 'juntoz-demo']
  if (entityId === 'navya') return ['project-navya', 'navya-github', 'navya-demo']
  if (entityId === 'liftfit') return ['project-liftfit', 'liftfit-github', 'liftfit-demo']
  return []
}

/* Zero-API local fast path for greetings, casual conversation, and direct links */
export function resolveInstantAction(query, history = []) {
  const raw = String(query || '').trim()
  if (!raw) return null

  const lang = detectLanguagePreference(raw)
  const q = raw.toLowerCase()
  const norm = normalizeQuery(raw)

  // 1. Greetings & casual openers
  if (/^(hi+|hey+|helo+|hello+|hlo+|yo+|sup|wsup|namaste|namaskar|good\s+(morning|afternoon|evening)|kaise\s+ho|kya\s+haal(\s+hai)?|how\s+are\s+you|how's\s+it\s+going)[!.?\s]*$/i.test(q)) {
    const text =
      lang === 'hinglish' || lang === 'hindi'
        ? "Namaste! Main Shivam AI hoon — Shivam Sharma ka portfolio assistant. Aap unke projects (jaise Upasthiti), Juntoz experience, skills, AWS scholarship, ya resume ke baare mein kuch bhi pooch sakte hain."
        : "Hey! I'm Shivam AI, Shivam Sharma's portfolio assistant. Feel free to ask about his projects (like Upasthiti), work experience at Juntoz, technical stack, AWS scholarship, or resume."
    return {
      text,
      sourceIds: ['projects', 'resume', 'contact'],
      followUps: buildContextualFollowUps(null, ['projects', 'resume', 'contact']),
      mode: 'local-fast',
    }
  }

  // 2. Identity & capabilities questions about the assistant
  if (/^(who\s+are\s+you|what\s+are\s+you|what\s+is\s+your\s+name|are\s+you\s+(an?\s+)?(ai|bot|human|shivam)|what\s+can\s+you\s+do|help|menu|commands?|tum\s+kaun\s+ho|aap\s+kaun\s+ho|kaun\s+ho\s+tum)[?!.\s]*$/i.test(q)) {
    const text =
      lang === 'hinglish' || lang === 'hindi'
        ? "Main Shivam AI hoon, ek AI portfolio assistant jo Shivam Sharma ke verified projects (Upasthiti, Juntoz, Navya, Lift & Fit), Juntoz work experience, B.Tech CSE (AI & ML), AWS scholarship aur technical stack ke baare mein sawalon ke jawab deta hai."
        : "I'm Shivam AI, Shivam Sharma's portfolio assistant. Ask me about his verified projects (Upasthiti, Juntoz, Navya, Lift & Fit), work experience at Juntoz, B.Tech CSE (AI & ML) education, AWS scholarship, or technical stack — or ask for his resume or contact links."
    return {
      text,
      sourceIds: ['about', 'projects', 'skills', 'resume'],
      followUps: buildContextualFollowUps(null, ['about', 'projects']),
      mode: 'local-fast',
    }
  }

  // 3. Thanks & polite closings
  if (/^(thanks|thank\s*you|thx|ty|tysm|shukriya|dhanyawad|dhanyavaad|bye+|goodbye|see\s+you|ok\s*thanks?|cool\s*thanks?|got\s+it|nice|awesome|great|thik\s+hai|badhiya|sahi\s+hai)[!.?\s]*$/i.test(q)) {
    const isBye = /\b(bye|goodbye|see\s+you)\b/i.test(q)
    const text = isBye
      ? "Goodbye! Feel free to reach out to Shivam anytime at shivam17sharma2004@gmail.com."
      : lang === 'hinglish' || lang === 'hindi'
        ? "Aapka swagat hai! Agar Shivam ke projects, resume ya internship availability ke baare mein aur jaanna ho toh pooch sakte hain."
        : "You're welcome! Let me know if you'd like to explore Shivam's projects, download his resume, or get in touch."
    return {
      text,
      sourceIds: isBye ? ['contact'] : [],
      followUps: buildContextualFollowUps(null, ['projects', 'contact']),
      mode: 'local-fast',
    }
  }

  // 4. Direct Resume / CV link requests
  if (/^(open|show|view|download|get|give|send)?\s*(me\s+)?(his\s+|shivam.?s\s+)?(resume|cv)(\s+pdf|\s+link)?(\s+show)?[?!.\s]*$/i.test(norm) ||
      /^(resume|cv)\s+(link|pdf|download)[?!.\s]*$/i.test(norm)) {
    const text =
      lang === 'hinglish' || lang === 'hindi'
        ? "Aap niche diye gaye button se Shivam ka verified Resume PDF dekh ya download kar sakte hain."
        : "You can view or download Shivam's verified Resume PDF using the link below."
    return {
      text,
      sourceIds: ['resume', 'about'],
      followUps: buildContextualFollowUps(null, ['resume', 'about']),
      directAction: VERIFIED_SOURCES.resume,
      mode: 'local-action',
    }
  }

  // 5. Direct GitHub / LinkedIn profile links (respect active project follow-ups like "github link")
  const explicitPersonalProfile = /\b(shivam|profile|account)\b/i.test(norm)
  const activeContextEntity = explicitPersonalProfile ? null : detectActiveEntity(raw, history)

  if (/^(open|show|view|go\s+to|give|send)?\s*(his\s+|shivam.?s\s+)?github(\s+profile|\s+link|\s+url)?(\s+show)?[?!.\s]*$/i.test(norm) &&
      !activeContextEntity) {
    return {
      text: "Here is Shivam's GitHub profile: github.com/shivamsharma0906.",
      sourceIds: ['github', 'projects'],
      followUps: buildContextualFollowUps(null, ['github', 'projects']),
      directAction: VERIFIED_SOURCES.github,
      mode: 'local-action',
    }
  }

  if (/^(open|show|view|go\s+to|give|send)?\s*(his\s+|shivam.?s\s+)?linkedin(\s+profile|\s+link|\s+url)?(\s+show)?[?!.\s]*$/i.test(norm)) {
    return {
      text: "Here is Shivam's LinkedIn profile: linkedin.com/in/shivam-sharma0906.",
      sourceIds: ['linkedin', 'contact'],
      followUps: buildContextualFollowUps(null, ['linkedin', 'contact']),
      directAction: VERIFIED_SOURCES.linkedin,
      mode: 'local-action',
    }
  }

  // 6. Direct Contact / Email requests
  if (/^(open|show|go\s+to|how\s+to)?\s*(contact(\s+shivam)?|email(\s+address|\s+id)?|reach\s+out|contact\s+details?)[?!.\s]*$/i.test(norm) ||
      /\b(what('?s|\s+is)\s+(his|shivam'?s)\s+email|email\s+id|email\s+address|how\s+(can|do|to)\s+.*(contact|reach|email))\b/i.test(norm)) {
    const text =
      lang === 'hinglish' || lang === 'hindi'
        ? "Aap Shivam ko shivam17sharma2004@gmail.com par email kar sakte hain, ya LinkedIn, GitHub aur Contact section se connect kar sakte hain."
        : "You can reach Shivam at shivam17sharma2004@gmail.com, or connect via LinkedIn, GitHub, and the Contact section below."
    return {
      text,
      sourceIds: ['contact', 'linkedin', 'github'],
      followUps: buildContextualFollowUps(null, ['contact']),
      directAction: VERIFIED_SOURCES.contact,
      mode: 'local-action',
    }
  }

  // 7. Project navigation & direct project demo/GitHub link requests (including follow-ups)
  if (/^(go\s+to|navigate\s+to|jump\s+to|scroll\s+to|open|show|explore)\s+(featured\s+)?projects[?!.\s]*$/i.test(norm)) {
    return {
      text: 'Navigating to Featured Projects — showcasing Upasthiti (flagship AI academic platform), Juntoz, Navya, and Lift & Fit.',
      sourceIds: ['projects', 'upasthiti-case-study'],
      followUps: buildContextualFollowUps('upasthiti', ['projects']),
      directAction: VERIFIED_SOURCES.projects,
      mode: 'local-action',
    }
  }

  const asksSpecificLink = /\b(link|links|url|live\s+demo|demo\s+link|github\s+link|repo\s+link|source\s+code|deployed\s+link|show\s+(demo|github))\b/i.test(norm)
  if (asksSpecificLink && norm.split(/\s+/).length <= 8) {
    const entity = detectActiveEntity(raw, history)
    if (entity && ['upasthiti', 'juntoz', 'navya', 'liftfit'].includes(entity)) {
      const srcIds = getProjectSourceIds(entity)
      const labelMap = { upasthiti: 'Upasthiti', juntoz: 'Juntoz', navya: 'Navya', liftfit: 'Lift & Fit' }
      return {
        text: `Here are the verified links for **${labelMap[entity]}** (source code & live deployment):`,
        sourceIds: srcIds,
        followUps: buildContextualFollowUps(entity, srcIds),
        mode: 'local-action',
      }
    }
  }

  return null
}

function buildContextualFollowUps(activeEntity, sourceIds) {
  if (activeEntity === 'upasthiti') {
    return [
      { label: 'View Case Study', kind: 'source', source: VERIFIED_SOURCES['upasthiti-case-study'] },
      { label: 'Open GitHub', kind: 'source', source: VERIFIED_SOURCES['upasthiti-github'] },
      { label: 'View Live Demo', kind: 'source', source: VERIFIED_SOURCES['upasthiti-demo'] },
      { label: 'Explore Architecture', kind: 'prompt', prompt: 'Explain the system architecture and challenges of Upasthiti in detail.' },
    ]
  }
  if (activeEntity === 'juntoz') {
    return [
      { label: 'View Juntoz Project', kind: 'source', source: VERIFIED_SOURCES['project-juntoz'] },
      { label: 'Open GitHub', kind: 'source', source: VERIFIED_SOURCES['juntoz-github'] },
      { label: 'View Live Demo', kind: 'source', source: VERIFIED_SOURCES['juntoz-demo'] },
    ]
  }
  if (activeEntity === 'navya') {
    return [
      { label: 'Open GitHub', kind: 'source', source: VERIFIED_SOURCES['navya-github'] },
      { label: 'View Live Demo', kind: 'source', source: VERIFIED_SOURCES['navya-demo'] },
      { label: 'Ask about Upasthiti', kind: 'prompt', prompt: 'Tell me about Upasthiti.' },
    ]
  }
  if (activeEntity === 'liftfit') {
    return [
      { label: 'Open GitHub', kind: 'source', source: VERIFIED_SOURCES['liftfit-github'] },
      { label: 'View Live Demo', kind: 'source', source: VERIFIED_SOURCES['liftfit-demo'] },
    ]
  }
  if (activeEntity === 'aws') {
    return [
      { label: 'AWS Scholars Info', kind: 'source', source: VERIFIED_SOURCES['aws-scholar'] },
      { label: 'Ask about AI/ML Focus', kind: 'prompt', prompt: 'What AI and ML areas is Shivam studying?' },
    ]
  }
  if (sourceIds.includes('experience')) {
    return [
      { label: 'View Experience', kind: 'source', source: VERIFIED_SOURCES.experience },
      { label: 'Ask about Upasthiti', kind: 'prompt', prompt: 'Tell me about Upasthiti.' },
    ]
  }
  return [
    { label: 'Explore Projects', kind: 'source', source: VERIFIED_SOURCES.projects },
    { label: 'Download Resume', kind: 'source', source: VERIFIED_SOURCES.resume },
    { label: 'Contact Shivam', kind: 'source', source: VERIFIED_SOURCES.contact },
  ]
}

function dotProduct(a, b) {
  if (!a || !b || a.length !== b.length) return 0
  let s = 0
  for (let i = 0; i < a.length; i++) s += a[i] * b[i]
  return s
}

export function matchTechnicalConcept(query) {
  const norm = normalizeQuery(query)
  for (const c of TECHNICAL_CONCEPTS) {
    if (c.pattern.test(query) || c.pattern.test(norm)) return c
  }
  return null
}

export function retrieveRelevantChunks(query, history = [], queryEmbedding = null, embeddingsMap = null) {
  const q = String(query || '').trim()
  const norm = normalizeQuery(q)
  const qLower = norm.toLowerCase()
  const qTokens = tokenize(q)
  const activeEntity = detectActiveEntity(q, history)
  const isUnverifiedTrap = UNVERIFIED_TRAP_PATTERNS.some((rx) => rx.test(q) || rx.test(norm))
  const techConcept = matchTechnicalConcept(q)

  const scored = KNOWLEDGE_CHUNKS.map((chunk) => {
    let lexical = 0
    const titleLower = chunk.title.toLowerCase()
    const contentLower = chunk.content.toLowerCase()
    const kwSet = new Set(chunk.keywords || [])

    for (const token of qTokens) {
      if (kwSet.has(token)) lexical += 3.0
      else if ([...kwSet].some((k) => k.includes(token) || token.includes(k))) lexical += 1.6
      if (titleLower.includes(token)) lexical += 2.2
      if (contentLower.includes(token)) lexical += 0.9
    }

    // Exact phrase & entity boosts
    if (chunk.entityId && qLower.includes(chunk.entityId)) lexical += 6.5
    if (activeEntity && chunk.entityId === activeEntity) lexical += 5.5
    if (activeEntity === 'aws' && chunk.category === 'achievements') lexical += 11.0
    if (activeEntity === 'education' && chunk.category === 'education') lexical += 6.5

    // Broad topic boosts
    const hasSpecificTech = /\b(python|react|pytorch|tensorflow|opencv|langchain|computer vision|deep learning|machine learning|generative ai|rag|fastapi|postgresql|firebase|docker|sql|typescript|javascript)\b/i.test(qLower)
    const asksWorkRole =
      /\b(work experience|job|role|responsibilit|client|mumbai|april|2025|join|based)\b/i.test(qLower) ||
      (/\b(experience|work)\b/i.test(qLower) && !hasSpecificTech)
    if (asksWorkRole && chunk.category === 'experience') {
      lexical += 14.0
    } else if (asksWorkRole && !/\b(project|website|site|features|case study|portfolio)\b/i.test(qLower) && chunk.category === 'projects') {
      lexical -= 4.0
    }
    if (/\b(project|projects|built|portfolio|work showcase)\b/i.test(qLower) && !asksWorkRole && chunk.category === 'projects') {
      lexical += 2.8
    }
    if (/\b(skill|skills|stack|tech|technologies|learning|focus|pytorch|tensorflow|opencv|langchain|backend|frontend)\b/i.test(qLower) && chunk.category === 'skills') {
      lexical += 7.0
    }
    if (/\b(ai\/ml|ai and ml|machine learning|deep learning)\b/i.test(qLower) && activeEntity !== 'aws' && chunk.category === 'skills') {
      lexical += 4.5
    }
    if (/\b(contact|email|reach|hire|github|linkedin|resume|cv)\b/i.test(qLower) && chunk.category === 'contact') {
      lexical += 3.8
    }
    if (/\b(who is|introduce|intro|about shivam|background|summary|recruiter|shortlist|location|kolkata)\b/i.test(qLower) && chunk.category === 'profile') {
      lexical += 4.8
    }

    let cosine = 0
    if (queryEmbedding && embeddingsMap && embeddingsMap[chunk.id]) {
      cosine = Math.max(0, dotProduct(queryEmbedding, embeddingsMap[chunk.id]))
    }

    const totalScore = lexical + cosine * 10
    return { chunk, score: totalScore, lexical, cosine }
  }).sort((a, b) => b.score - a.score)

  const threshold = 2.0
  const selected = scored.filter((item) => item.score >= threshold).slice(0, 4).map((s) => s.chunk)
  const topScore = scored[0]?.score || 0

  const sourceIds = Array.from(new Set([
    ...selected.map((c) => c.sourceId).filter(Boolean),
    ...getProjectSourceIds(activeEntity),
  ]))
  const sources = sourceIds.map((id) => VERIFIED_SOURCES[id]).filter(Boolean).slice(0, 4)

  return {
    chunks: selected,
    topScore,
    activeEntity,
    techConcept,
    isUnverifiedTrap,
    isOutOfScopeOrMissing: selected.length === 0 && !techConcept,
    sources,
    followUpSuggestions: buildContextualFollowUps(activeEntity, sourceIds),
  }
}

/* Structured verified offline/fallback generator (explicitly labelled in UI as offline backup) */
export function buildFallbackResponse(query, history = []) {
  const instant = resolveInstantAction(query, history)
  if (instant) {
    return {
      text: instant.text,
      sources: instant.sourceIds.map((id) => VERIFIED_SOURCES[id]).filter(Boolean),
      followUpSuggestions: instant.followUps || buildContextualFollowUps(null, instant.sourceIds),
      isInstantAction: true,
    }
  }

  const lang = detectLanguagePreference(query)
  const detailed = wantsDetailedExplanation(query)
  const norm = normalizeQuery(query)
  const retrieval = retrieveRelevantChunks(query, history)

  if (retrieval.isUnverifiedTrap) {
    const text =
      lang === 'hinglish' || lang === 'hindi'
        ? "Mere paas us metric ya private detail (jaise CGPA, salary, client count, ya personal contact number) ki verified information nahi hai. Aap directly Shivam se shivam17sharma2004@gmail.com par pooch sakte hain."
        : "I don't have verified information about that metric or private detail (such as CGPA, compensation, client counts, or private personal info). You can contact Shivam directly at shivam17sharma2004@gmail.com for more details."
    return {
      text,
      sources: [VERIFIED_SOURCES.contact, VERIFIED_SOURCES.resume],
      followUpSuggestions: buildContextualFollowUps(null, ['contact']),
      isFallback: true,
    }
  }

  // Handle conceptual programming / AI-ML / web dev questions cleanly even offline
  const asksConceptual =
    /\b(what is|what are|explain|difference between|how does|why use|define|kya hota|samjhao)\b/i.test(norm) &&
    !/\b(shivam|his|he|upasthiti|juntoz|navya|liftfit|aws|techno)\b/i.test(query)
  if (asksConceptual && retrieval.techConcept) {
    const c = retrieval.techConcept
    return {
      text: detailed ? c.detail : c.short,
      sources: c.sources.map((id) => VERIFIED_SOURCES[id]).filter(Boolean),
      followUpSuggestions: buildContextualFollowUps(null, c.sources),
      isFallback: true,
    }
  }

  if (retrieval.isOutOfScopeOrMissing) {
    const text =
      lang === 'hinglish' || lang === 'hindi'
        ? "Mere paas is topic ki verified portfolio information abhi nahi hai. Aap Shivam ke projects (Upasthiti, Juntoz, Navya, Lift & Fit), Juntoz work experience, B.Tech CSE (AI & ML), AWS scholarship, ya technical skills ke baare mein pooch sakte hain."
        : "I don't have verified portfolio information about that yet. Ask me about Shivam's projects (like Upasthiti, Juntoz, Navya, or Lift & Fit), his Juntoz work experience, B.Tech CSE (AI & ML) education, AWS scholarship, or technical stack — or contact him directly."
    return {
      text,
      sources: [VERIFIED_SOURCES.projects, VERIFIED_SOURCES.contact],
      followUpSuggestions: buildContextualFollowUps(null, ['projects', 'contact']),
      isFallback: true,
    }
  }

  const { chunks, activeEntity, sources, followUpSuggestions } = retrieval
  if (chunks.length === 0 && retrieval.techConcept) {
    const c = retrieval.techConcept
    return {
      text: detailed ? c.detail : c.short,
      sources: c.sources.map((id) => VERIFIED_SOURCES[id]).filter(Boolean),
      followUpSuggestions,
      isFallback: true,
    }
  }

  const primary = chunks[0]

  // Build concise structured bullet points when asking to list featured projects
  const asksToListProjects =
    /\b(what|which|list|show|explore|tell me about)\s+(are\s+|some\s+of\s+)?(all\s+|the\s+|his\s+|shivam.?s\s+|featured\s+)*projects\b/i.test(norm) ||
    /^(projects|featured projects)$/i.test(norm)
  if (asksToListProjects && !activeEntity) {
    return {
      text:
        "Shivam has built four featured projects listed on his portfolio:\n" +
        "- **Upasthiti** — Full-stack AI academic & QR attendance platform (React, TypeScript, Express, FastAPI, PostgreSQL, Gemini Hybrid RAG).\n" +
        "- **Juntoz** — Digital marketing agency website with structured service funnels and Zod-validated enquiry flows (React, Vite, Tailwind CSS, Framer Motion).\n" +
        "- **Navya** — Electronics & lifestyle e-commerce storefront with Zustand cart state and Three.js product views.\n" +
        "- **Lift & Fit** — Fitness studio site built in TypeScript and React with Recharts workout visuals and pricing tiers.",
      sources: [VERIFIED_SOURCES.projects, VERIFIED_SOURCES['upasthiti-case-study'], VERIFIED_SOURCES['upasthiti-github']],
      followUpSuggestions: buildContextualFollowUps('upasthiti', ['projects']),
      isFallback: true,
    }
  }

  // Answer follow-ups about demo/live/github links explicitly even offline
  if (activeEntity && /\b(demo|live|link|github|repo|website|url|source)\b/i.test(norm)) {
    const projSources = getProjectSourceIds(activeEntity).map((id) => VERIFIED_SOURCES[id]).filter(Boolean)
    if (projSources.length > 0) {
      return {
        text: `${primary.content}`,
        sources: projSources,
        followUpSuggestions,
        isFallback: true,
      }
    }
  }

  const secondChunk = chunks[1]
  const complementaryTopic =
    Boolean(secondChunk) &&
    secondChunk.id !== primary.id &&
    (detailed ||
      (secondChunk.category === primary.category && !primary.entityId) ||
      /\b(and|also|both|learning|experience|education)\b/i.test(query))

  const formatStructuredContent = (rawText) => {
    let formatted = String(rawText || '').trim()
    const markers = [
      'Problem solved:',
      "Shivam's contribution:",
      'Key features:',
      'Technologies:',
      'Verification summary:',
      'Engineering challenges solved:',
      'Responsibilities:',
      'Verified technologies used:',
      'Current Areas of Focus:',
    ]
    for (const marker of markers) {
      formatted = formatted.replace(new RegExp(`\\s*${marker.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'g'), `\n\n- **${marker}**`)
    }
    return formatted.replace(/\n{3,}/g, '\n\n').trim()
  }

  const primaryFormatted = formatStructuredContent(primary.content)
  const secondary = complementaryTopic ? `\n\n${formatStructuredContent(secondChunk.content)}` : ''

  const hinglishPrefix =
    lang === 'hinglish' || lang === 'hindi'
      ? 'Yahan Shivam ke baare mein verified jaankari hai:\n\n'
      : ''

  return {
    text: `${hinglishPrefix}${primaryFormatted}${secondary}`,
    sources,
    followUpSuggestions,
    isFallback: true,
  }
}
