/* global process */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

for (const envPath of [path.join(ROOT, '.env'), path.join(ROOT, '.env.local')]) {
  try {
    process.loadEnvFile?.(envPath);
  } catch {
    // Optional env files may not exist
  }
}
const DATA_DIR = path.join(ROOT, 'src', 'data', 'portfolio');
const SERVER_DATA_DIR = path.join(ROOT, 'server-data');

async function readJson(name) {
  const raw = await fs.readFile(path.join(DATA_DIR, name), 'utf8');
  return JSON.parse(raw);
}

function buildChunks({ profile, education, experience, projects, skills, achievements, contact }) {
  const chunks = [];

  chunks.push({
    id: 'profile-overview',
    category: 'profile',
    title: 'Shivam Sharma — Profile & Availability',
    content: `${profile.name} is a ${profile.academicYear} ${profile.degree} student at ${profile.institution} in ${profile.location}. ${profile.summary} Career goal: ${profile.careerGoal} Current status: ${profile.internshipAvailability}.`,
    keywords: ['shivam', 'sharma', 'who', 'about', 'bio', 'introduction', 'kolkata', 'internship', 'available', 'availability', 'student', 'year', 'goal', 'kaun', 'kaha', 'rehte', 'intro', 'summary', 'profile', 'recruiter', 'hire', 'hiring'],
    verifiedSource: 'profile.json & About Me section',
    sourceId: 'about',
    url: '#about',
  });

  chunks.push({
    id: 'education-tmsl',
    category: 'education',
    title: `Education — ${education.current.institution}`,
    content: `${education.current.degree} at ${education.current.institution}, ${education.current.location} (${education.current.startYear} – ${education.current.expectedGraduation}). ${education.current.description} Relevant coursework: ${education.current.relevantCoursework.join(', ')}. Prior education: ${education.prior.level} at ${education.prior.institution}, ${education.prior.location} (${education.prior.year}). Note: CGPA or semester marks are not listed on the portfolio.`,
    keywords: ['education', 'college', 'degree', 'btech', 'b.tech', 'techno main salt lake', 'tmsl', 'graduation', '2028', '2024', 'coursework', 'subjects', 'dsa', 'algorithms', 'os', 'dbms', 'school', 'cgpa', 'marks', 'padhai', 'study', 'studying', 'university'],
    verifiedSource: 'education.json & Experience & Education section',
    sourceId: 'experience',
    url: '#experience',
  });

  for (const exp of experience) {
    chunks.push({
      id: `experience-${exp.id}`,
      category: 'experience',
      title: `Work Experience — ${exp.organization}`,
      content: `Role: ${exp.role} at ${exp.organization} (organization based in ${exp.organizationLocation}) from ${exp.duration}. ${exp.description} Responsibilities: ${exp.responsibilities.join(' ')} Verified technologies used: ${exp.technologies.join(', ')}.`,
      keywords: ['experience', 'work', 'job', 'company', 'juntoz', 'responsibilities', 'client', 'clients', 'business', 'development', 'mumbai', 'april', '2025', 'kaam', 'role', 'agency', 'internship'],
      verifiedSource: 'experience.json & Experience section',
      sourceId: 'experience',
      url: '#experience',
    });
  }

  for (const ach of achievements) {
    chunks.push({
      id: `achievement-${ach.id}`,
      category: 'achievements',
      title: ach.title,
      content: `${ach.title} (${ach.organization}, ${ach.year} — ${ach.type}). ${ach.summary} Clarification: ${ach.notes} Programme details: ${ach.programmeInfoUrl}.`,
      keywords: ['aws', 'scholar', 'scholarship', 'udacity', 'nanodegree', '4500', '4,500', '100000', '100,000', 'award', 'achievement', 'recognition', '2026'],
      verifiedSource: 'achievements.json & AWS Scholars programme page',
      sourceId: 'aws-scholar',
      url: ach.programmeInfoUrl,
    });
  }

  for (const proj of projects) {
    chunks.push({
      id: `project-${proj.id}-overview`,
      category: 'projects',
      entityId: proj.id,
      title: `${proj.name} — ${proj.category}`,
      content: `${proj.name} (${proj.category}, status: ${proj.status}): ${proj.description} Problem solved: ${proj.problem} Shivam's contribution: ${proj.contribution} Key features: ${proj.features.join('; ')}. Technologies: ${proj.technologies.join(', ')}. GitHub: ${proj.githubUrl}${proj.liveUrl ? ` | Live Demo: ${proj.liveUrl}` : ''}.`,
      keywords: [
        'project', 'projects', 'portfolio', 'built', 'demo', 'live', 'github', 'repo', 'source',
        proj.id, proj.name.toLowerCase(),
        ...proj.technologies.map((t) => t.toLowerCase()),
      ],
      verifiedSource: `projects.json (${proj.name})`,
      sourceId: proj.hasCaseStudy ? 'upasthiti-case-study' : `project-${proj.id}`,
      url: proj.portfolioSectionAnchor,
    });

    if (proj.architecture) {
      chunks.push({
        id: `project-${proj.id}-architecture`,
        category: 'projects',
        entityId: proj.id,
        title: `${proj.name} — System Architecture & Engineering Details`,
        content: `System architecture for ${proj.name}: Frontend uses ${proj.architecture.frontend}. Backend gateway uses ${proj.architecture.backendGateway}. Database uses ${proj.architecture.database}. AI microservice uses ${proj.architecture.aiMicroservice}. Engineering challenges solved: ${proj.challenges.join(' ')} Verification summary: ${proj.verifiedTestingNotes}`,
        keywords: [
          proj.id, proj.name.toLowerCase(), 'architecture', 'system', 'design', 'rag', 'faiss', 'bm25', 'rrf',
          'fastapi', 'postgres', 'postgresql', 'prisma', 'gemini', 'jwt', 'rbac', 'challenge', 'tests', 'ai',
        ],
        verifiedSource: `${proj.name} Case Study`,
        sourceId: 'upasthiti-case-study',
        url: '#projects',
      });
    }
  }

  chunks.push({
    id: 'skills-applied',
    category: 'skills',
    title: 'Demonstrated Project Technologies & Technical Knowledge',
    content: `Technologies used in verified shipped projects: ${skills.verifiedProjectTechnologies.map((s) => `${s.name} (in ${s.projects.join(', ')})`).join('; ')}. Current technical languages & tooling studied/used across coursework and APIs: ${skills.currentTechnicalKnowledge.join(', ')}.`,
    keywords: ['skill', 'skills', 'tech', 'stack', 'technologies', 'languages', 'frontend', 'backend', 'database', 'tools', 'react', 'python', 'typescript', 'fastapi', 'postgresql', 'aata', 'coding', 'programming', 'frameworks'],
    verifiedSource: 'skills.json & Technical Stack section',
    sourceId: 'skills',
    url: '#skills',
  });

  chunks.push({
    id: 'skills-learning-focus',
    category: 'skills',
    title: 'Currently Learning & Areas of AI/ML Focus',
    content: `Areas Shivam is actively learning (coursework & experimentation, not claimed as production mastery): ${skills.currentlyLearning.map((s) => `${s.name} (${s.context})`).join('; ')}. Current Areas of Focus: ${skills.areasOfFocus.map((f) => `${f.title}: ${f.description} [${f.technologies.join(', ')}]`).join(' | ')}.`,
    keywords: ['learning', 'focus', 'aiml', 'ai/ml', 'ai', 'ml', 'machine learning', 'deep learning', 'computer vision', 'generative ai', 'rag', 'pytorch', 'tensorflow', 'opencv', 'langchain', 'transformers'],
    verifiedSource: 'skills.json & Areas of Focus section',
    sourceId: 'focus',
    url: '#ai-ml-expertise',
  });

  chunks.push({
    id: 'contact-details',
    category: 'contact',
    title: 'Contact, Resume & Social Profiles',
    content: `Public contact info for Shivam Sharma: Email ${contact.email}, GitHub ${contact.github}, LinkedIn ${contact.linkedin}, Portfolio website ${contact.portfolioUrl}. Resume PDF available at ${contact.resumeUrl}. Availability: ${contact.availability}.`,
    keywords: ['contact', 'reach', 'email', 'hire', 'github', 'linkedin', 'resume', 'cv', 'pdf', 'connect', 'message', 'social', 'sampark', 'mail', 'bhejo', 'download', 'link'],
    verifiedSource: 'contact.json & Contact section',
    sourceId: 'contact',
    url: '#contact',
  });

  chunks.push({
    id: 'recruiter-highlights',
    category: 'profile',
    title: 'Recruiter Highlights — Engineering & AI/ML Summary',
    content: `For recruiters evaluating ${profile.name}: ${profile.academicYear} B.Tech CSE (AI & ML) student (${education.current.institution}, graduating ${education.current.expectedGraduation}), working since April 2025 at Juntoz on real client websites (React, TypeScript, Tailwind CSS, Firebase, Vercel), creator of Upasthiti 3.0 (React + Express + PostgreSQL + FastAPI Hybrid RAG with 29/29 automated tests and 100% Recall@5 benchmark), and selected among the top 4,500 out of 100,000 learners globally as an AWS AI & ML Scholar 2026.`,
    keywords: ['recruiter', 'why hire', 'hire', 'strengths', 'fit', 'summary', 'highlights', 'shortlist', 'portfolio', 'overview', 'achievements', 'best project', 'strongest'],
    verifiedSource: 'Verified Portfolio Summary',
    sourceId: 'about',
    url: '#about',
  });

  return chunks;
}

async function generateEmbeddingsIfAvailable(chunks) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    console.log('[build:knowledge] GEMINI_API_KEY not configured — skipped Gemini embedding generation (lexical/hybrid fallback active).');
    return null;
  }

  const embeddingModel = process.env.GEMINI_EMBEDDING_MODEL || 'gemini-embedding-001';
  const { GoogleGenAI } = await import('@google/genai');
  const ai = new GoogleGenAI({ apiKey });

  console.log(`[build:knowledge] Generating embeddings via ${embeddingModel} for ${chunks.length} chunks...`);
  const vectors = {};

  for (const chunk of chunks) {
    const textToEmbed = `${chunk.title}\nCategory: ${chunk.category}\n${chunk.content}`;
    const result = await ai.models.embedContent({
      model: embeddingModel,
      contents: textToEmbed,
    });
    const values = result?.embeddings?.[0]?.values;
    if (Array.isArray(values) && values.length > 0) {
      // L2-normalize once at build time so cosine similarity is a fast dot product
      let norm = 0;
      for (const v of values) norm += v * v;
      const inv = norm > 0 ? 1 / Math.sqrt(norm) : 1;
      vectors[chunk.id] = values.map((v) => Number((v * inv).toFixed(6)));
    }
  }

  return {
    model: embeddingModel,
    generatedAt: new Date().toISOString(),
    dimension: Object.values(vectors)[0]?.length || 0,
    vectors,
  };
}

async function main() {
  const [profile, education, experience, projects, skills, achievements, contact] = await Promise.all([
    readJson('profile.json'),
    readJson('education.json'),
    readJson('experience.json'),
    readJson('projects.json'),
    readJson('skills.json'),
    readJson('achievements.json'),
    readJson('contact.json'),
  ]);

  const chunks = buildChunks({ profile, education, experience, projects, skills, achievements, contact });
  const chunksOutPath = path.join(DATA_DIR, 'knowledgeChunks.json');
  await fs.writeFile(
    chunksOutPath,
    JSON.stringify({ version: '1.0', generatedAt: new Date().toISOString(), chunks }, null, 2)
  );
  console.log(`[build:knowledge] Wrote ${chunks.length} verified chunks -> ${path.relative(ROOT, chunksOutPath)}`);

  const embedded = await generateEmbeddingsIfAvailable(chunks);
  if (embedded) {
    await fs.mkdir(SERVER_DATA_DIR, { recursive: true });
    const embPath = path.join(SERVER_DATA_DIR, 'knowledgeEmbeddings.json');
    await fs.writeFile(embPath, JSON.stringify(embedded));
    console.log(`[build:knowledge] Wrote ${Object.keys(embedded.vectors).length} embeddings (${embedded.dimension}d) -> ${path.relative(ROOT, embPath)}`);
  }
}

main().catch((err) => {
  console.error('[build:knowledge] Failed:', err);
  process.exit(1);
});
