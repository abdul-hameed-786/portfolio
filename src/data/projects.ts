export type ProjectTier = 'flagship' | 'featured' | 'supporting';

export interface CitationNote {
  id: string;
  label: string;
  detail: string;
}

export interface ArchitectureStep {
  stage: string;
  detail: string;
}

export interface ProjectSpec {
  label: string;
  value: string;
}

export interface ProjectGalleryItem {
  src: string;
  alt: string;
  caption?: string;
}

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  tier: ProjectTier;
  category: string;
  summary: string;
  problem: string;
  highlights: string[];
  stack: string[];
  architectureFlow: ArchitectureStep[];
  keyDecisions: string[];
  citationNotes?: CitationNote[];
  previewModes?: {
    gameplay: {
      title: string;
      bullets: string[];
    };
    architecture: {
      title: string;
      bullets: string[];
    };
  };
  repoUrl?: string;
  liveUrl?: string;
  demoVideoUrl?: string;
  specs?: ProjectSpec[];
  gallery?: ProjectGalleryItem[];
  badge?: string;
}

export interface SkillGroup {
  group: string;
  items: string[];
}

export interface CertificationItem {
  title: string;
  issuer: string;
  date: string;
}

export interface EducationItem {
  degree: string;
  institution: string;
  period: string;
  location: string;
  detail?: string;
}

export interface TimelineItem {
  date: string;
  title: string;
  organization: string;
  description: string;
}

export const PROFILE = {
  name: 'Mohammed Abdul Hameed',
  initials: 'MAH',
  role: 'Full-Stack Developer · AI Systems · Interactive Web',
  seeking: 'Seeking a Full-Stack Developer Internship',
  location: 'Vizianagaram, Andhra Pradesh, India',
  email: 'abdulhameed.786.md@gmail.com',
  githubUrl: 'https://github.com/abdul-hameed-786',
  linkedinUrl: 'https://www.linkedin.com/in/mohammed-abdul-hameed-08a941323',
  resumeUrl: '/assets/aistudio/MOHAMMED_ABDUL_HAMEED_FlowCV_Resume_2026-12-22_e4ebf26b.pdf',
  objective:
    'Information Technology undergraduate at MVGRCE (CGPA 8.24) building responsive web applications, backend APIs, RAG/AI systems, and interactive 3D web experiences with React, TypeScript, Node.js, Express.js, and SQL.',
  spokenLanguages: ['English', 'Hindi', 'Telugu'],
  lastUpdated: 'Dec 2026',
} as const;

export const PROJECTS: ProjectItem[] = [
  {
    id: 'leafnote',
    index: '01',
    title: 'Leafnote',
    subtitle: 'Gemini-Powered RAG Study Assistant',
    tier: 'flagship',
    category: 'AI / RAG · Full-Stack',
    badge: 'Flagship Case Study',
    summary:
      'A grounded document QA and study workspace powered by Gemini with 3,072-dimensional embeddings, inline [S1]–[Sn] citation tracing, abstention safeguards, and a live retrieval and chunking playground.',
    problem:
      'Standard AI study chatbots frequently hallucinate facts without showing which part of a student’s notes supported an answer or offering visibility into why retrieval succeeded or failed.',
    highlights: [
      '3,072-dimensional embeddings paired with a local cosine similarity fallback',
      'Inline [S1]–[Sn] source citations backed by explicit abstention when context is insufficient',
      'Interactive retrieval and chunking playground for inspecting how splitting affects results',
    ],
    stack: ['React', 'TypeScript', 'Node.js', 'Express.js', 'MongoDB Atlas', 'Gemini API'],
    citationNotes: [
      {
        id: 'S1',
        label: '3,072-dim embeddings + fallback',
        detail:
          'Uses 3,072-dimensional embeddings for semantic search with a local cosine similarity fallback when cloud vector search is unavailable.',
      },
      {
        id: 'S2',
        label: 'Inline [S1]–[Sn] citations',
        detail:
          'Maps generated claims directly back to numbered source chunks so users can verify answers against original study notes.',
      },
      {
        id: 'S3',
        label: 'Abstention + playground',
        detail:
          'Refuses to fabricate answers when supporting context is missing and exposes retrieval/chunking controls for hands-on testing.',
      },
    ],
    architectureFlow: [
      { stage: 'Ingest', detail: 'Split uploaded study notes into inspectable chunks via playground settings.' },
      { stage: 'Embed', detail: 'Generate 3,072-dimensional vector representations with Gemini.' },
      { stage: 'Retrieve', detail: 'Query MongoDB Atlas Vector Search with local cosine similarity fallback.' },
      { stage: 'Ground', detail: 'Synthesize cited [S1]–[Sn] answers or trigger abstention on weak context.' },
    ],
    keyDecisions: [
      'Built a local cosine similarity fallback so retrieval stays testable outside hosted vector search.',
      'Exposed chunking and retrieval parameters inside the UI to treat RAG behavior as observable engineering rather than a black box.',
      'Prioritized abstention over confident guessing when source documents do not cover a question.',
    ],
    specs: [
      { label: 'Embeddings', value: '3,072-dim Gemini vectors' },
      { label: 'Fallback', value: 'Local cosine similarity' },
      { label: 'Grounding', value: 'Inline [S1]–[Sn] + abstention' },
      { label: 'Storage', value: 'MongoDB Atlas Vector Search' },
    ],
  },
  {
    id: 'mind-hack',
    index: '02',
    title: 'MIND HACK',
    subtitle: '3D Optical Circuit Puzzle & Multiplayer Duel Game',
    tier: 'flagship',
    category: '3D Web · Real-Time Multiplayer',
    badge: 'Flagship Case Study',
    summary:
      'A 3D optical circuit puzzle experience featuring a 6-sector offline campaign (LYRA, KAI-9, and the Warden), Practice Mode, real-time WebSocket duels, and cross-platform PWA, Capacitor, and TWA packaging.',
    problem:
      'Delivering a responsive 3D puzzle game that feels tactile on both desktop and mobile browsers while supporting offline solo play, real-time head-to-head duels, and installable app delivery.',
    highlights: [
      '6-sector offline campaign featuring characters LYRA, KAI-9, and the Warden plus Practice Mode',
      'Real-time WebSocket multiplayer duels separated cleanly from offline puzzle state',
      'Packaged for web and mobile using PWA, Capacitor, and Trusted Web Activity (TWA) templates',
    ],
    stack: ['React', 'TypeScript', 'WebGL / 3D', 'WebSockets', 'PWA', 'Capacitor / TWA'],
    previewModes: {
      gameplay: {
        title: 'Gameplay Preview',
        bullets: [
          '6-sector optical circuit campaign (LYRA, KAI-9, the Warden)',
          'Practice Mode for freeform puzzle mechanics',
          'Quantum Photonics visual palette designed for high-contrast clarity',
        ],
      },
      architecture: {
        title: 'Architecture & Delivery',
        bullets: [
          'Decoupled rule engine supporting offline campaign and live WebSocket duels',
          'Mobile-first viewport QA and Android signing pipeline preparation',
          'PWA manifest, Capacitor wrapper, and TWA Digital Asset Links setup',
        ],
      },
    },
    architectureFlow: [
      { stage: 'Core Rules', detail: 'Deterministic optical circuit validation shared across offline and duel modes.' },
      { stage: 'Render', detail: 'High-contrast 3D Quantum Photonics stage tuned for desktop and mobile viewports.' },
      { stage: 'Sync', detail: 'WebSocket layer driving low-friction head-to-head multiplayer duels.' },
      { stage: 'Package', detail: 'Unified web build wrapped for PWA installability, Capacitor, and TWA.' },
    ],
    keyDecisions: [
      'Kept campaign gameplay offline-capable so players do not require an active server for solo progression.',
      'Prepared mobile-native screenshots and signing configs early to avoid layout breakage on smaller screens.',
    ],
    specs: [
      { label: 'Campaign', value: '6 offline sectors + Practice Mode' },
      { label: 'Multiplayer', value: 'Real-time WebSocket duels' },
      { label: 'Packaging', value: 'PWA · Capacitor · TWA' },
      { label: 'Characters', value: 'LYRA · KAI-9 · the Warden' },
    ],
  },
  {
    id: 'netsage-ai',
    index: '03',
    title: 'NetSage AI',
    subtitle: 'Cisco Network Troubleshooting Platform',
    tier: 'featured',
    category: 'AI Diagnostics · Systems UI',
    summary:
      'Automated network configuration analysis and AI-assisted fault detection with interactive topology visualization, network-health analytics, CCNA practice labs, human-approved recommendations, and configuration rollback.',
    problem:
      'Diagnosing misconfigured Cisco topologies manually is error-prone, while blindly letting automation push config changes risks causing wider network outages.',
    highlights: [
      'Automated configuration analysis paired with AI-assisted fault detection',
      'Topology visualization, network-health analytics, and CCNA practice labs',
      'Human-approved remediation recommendations with built-in configuration rollback',
    ],
    stack: ['Network Automation', 'Topology Visualization', 'AI Fault Detection', 'Analytics'],
    architectureFlow: [
      { stage: 'Analyze', detail: 'Parse network configurations to surface syntax and logic faults automatically.' },
      { stage: 'Visualize', detail: 'Render live topology structure alongside health analytics.' },
      { stage: 'Review', detail: 'Present human-approved fix recommendations before any state change.' },
      { stage: 'Protect', detail: 'Maintain configuration rollback capability to reverse unsafe edits.' },
    ],
    keyDecisions: [
      'Kept a human-in-the-loop approval step before applying AI-generated configuration fixes.',
      'Paired fault diagnostics with CCNA practice labs so troubleshooting doubles as hands-on learning.',
    ],
    specs: [
      { label: 'Diagnostics', value: 'AI-assisted config analysis' },
      { label: 'Safety Gate', value: 'Human-approved remediation' },
      { label: 'Recovery', value: 'Built-in config rollback' },
      { label: 'Training', value: 'CCNA practice labs' },
    ],
  },
  {
    id: 'cityclean',
    index: '04',
    title: 'CityClean',
    subtitle: 'Full-Stack Civic Issue Reporting Platform',
    tier: 'featured',
    category: 'Full-Stack · Civic Tech',
    summary:
      'GPS-enabled civic reporting app for geotagged complaints, issue tracking, and community upvoting, paired with a municipal dashboard for complaint management and sanitation analytics.',
    problem:
      'Local sanitation complaints often lack precise location data, transparent status updates, and role-separated tools for municipal teams to prioritize recurring issues.',
    highlights: [
      'GPS-enabled geotagged complaints with issue tracking and citizen upvoting',
      'Municipal dashboard for complaint triage and sanitation analytics',
      'REST APIs secured with JWT authentication and role-based access control (RBAC)',
    ],
    stack: ['React 19', 'TypeScript', 'Tailwind CSS', 'Node.js', 'Express.js', 'SQLite', 'JWT'],
    architectureFlow: [
      { stage: 'Citizen UI', detail: 'React 19 + TypeScript client for geotagged reporting and upvoting.' },
      { stage: 'Auth & RBAC', detail: 'JWT-protected Express.js REST APIs separating citizen and municipal roles.' },
      { stage: 'Storage', detail: 'Relational SQLite schema storing complaints, locations, votes, and statuses.' },
      { stage: 'Dashboard', detail: 'Municipal management view surfacing triage queues and sanitation analytics.' },
    ],
    keyDecisions: [
      'Enforced role-based access control on backend REST endpoints rather than only hiding UI actions.',
      'Added citizen upvoting to help municipal operators prioritize high-impact sanitation hotspots.',
    ],
    specs: [
      { label: 'Access Control', value: 'JWT auth + backend RBAC' },
      { label: 'Roles', value: 'Citizen & Municipal views' },
      { label: 'Reporting', value: 'GPS geotagged + upvoting' },
      { label: 'Database', value: 'Relational SQLite schema' },
    ],
  },
  {
    id: 'ctrl-alt-defeat',
    index: '05',
    title: 'Family Message Checker',
    subtitle: 'Team Ctrl_Alt_Defeat · SANKALP 2.0 Hackathon 2027',
    tier: 'supporting',
    category: 'Hackathon · Safety',
    summary:
      'Round 1 hackathon concept and presentation led by Mohammed Abdul Hameed (Team Ctrl_Alt_Defeat) at MVGRCE, focused on helping families verify suspicious messages clearly.',
    problem:
      'Forwarded messages and scams spread quickly through family chat groups, where non-technical users need plain, low-friction verification cues.',
    highlights: [
      'Team Leader for Ctrl_Alt_Defeat in MVGRCE SANKALP 2.0 Hackathon 2027',
      'Submitted Round 1 presentation addressing accessible message checking for families',
    ],
    stack: ['Hackathon Lead', 'Product Architecture', 'Safety UX'],
    architectureFlow: [
      { stage: 'Input', detail: 'User pastes or forwards a suspicious message for review.' },
      { stage: 'Evaluate', detail: 'Check indicators to flag potential scam or misinformation signals.' },
      { stage: 'Explain', detail: 'Return plain-language guidance built for everyday family readers.' },
    ],
    keyDecisions: [
      'Prioritized clarity and simplicity for non-technical family members over dense security jargon.',
    ],
    specs: [
      { label: 'Event', value: 'SANKALP 2.0 Hackathon 2027' },
      { label: 'Role', value: 'Team Leader (Ctrl_Alt_Defeat)' },
      { label: 'Stage', value: 'Round 1 submission & pitch' },
    ],
  },
  {
    id: 'folio',
    index: '06',
    title: 'Folio',
    subtitle: 'Personal Portfolio Website & Live Editor',
    tier: 'supporting',
    category: 'Frontend Tooling',
    summary:
      'Responsive portfolio builder featuring a live editor, customizable templates, project filters, case-study pages, résumé preview/download, browser-based persistence, and JSON export.',
    problem:
      'Updating a developer portfolio manually across files slows down iteration whenever new projects, résumés, or case studies are added.',
    highlights: [
      'Live editor with customizable templates, project filters, and case-study views',
      'Built-in résumé preview/download, browser-based saving, and portable JSON export',
    ],
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Vite'],
    architectureFlow: [
      { stage: 'Edit', detail: 'Update portfolio fields and switch templates interactively in-browser.' },
      { stage: 'Filter', detail: 'Organize project cards and drill into dedicated case-study pages.' },
      { stage: 'Persist', detail: 'Save drafts locally in the browser and export clean JSON backups.' },
    ],
    keyDecisions: [
      'Added JSON export alongside browser storage so content stays portable without requiring a database.',
    ],
    specs: [
      { label: 'Editing', value: 'Live in-browser editor' },
      { label: 'Persistence', value: 'Browser storage + JSON export' },
      { label: 'Views', value: 'Filters, case studies & résumé' },
    ],
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    group: 'Languages',
    items: ['JavaScript', 'TypeScript', 'C', 'C++', 'Python'],
  },
  {
    group: 'Frontend',
    items: ['HTML5', 'CSS3', 'React.js', 'Tailwind CSS', 'Vite'],
  },
  {
    group: 'Backend & APIs',
    items: ['Node.js', 'Express.js', 'REST APIs'],
  },
  {
    group: 'Databases & Retrieval',
    items: ['SQLite', 'SQL', 'MongoDB Atlas Vector Search'],
  },
  {
    group: 'Tools, Auth & Data Viz',
    items: ['Git', 'GitHub', 'JWT', 'bcryptjs', 'Multer', 'Recharts'],
  },
  {
    group: 'CS Fundamentals & Soft Skills',
    items: ['Data Structures & Algorithms', 'OOP', 'Problem-solving', 'Teamwork', 'Communication'],
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  {
    title: 'Structured Cabling for AI Factories',
    issuer: 'NVIDIA',
    date: 'Dec 2026',
  },
  {
    title: 'Generative AI Foundation',
    issuer: 'AWS Academy',
    date: 'Oct–Nov 2026',
  },
  {
    title: 'UI/UX Design',
    issuer: 'Cursa',
    date: 'Oct 2026',
  },
  {
    title: 'Data Analytics',
    issuer: 'Cisco Networking Academy',
    date: 'Jun–Jul 2026',
  },
  {
    title: 'Introduction to Quantum Computing',
    issuer: 'Wiser',
    date: 'Aug 2025–May 2026',
  },
  {
    title: 'DSA for DeepTech',
    issuer: 'Brain O Vision',
    date: 'May 2026',
  },
];

export const EDUCATION: EducationItem[] = [
  {
    degree: 'B.Tech. in Information Technology',
    institution: 'Maharaj Vijayaram Gajapathi Raj College of Engineering (MVGRCE)',
    period: 'Aug 2024 – Present (Expected Apr 2028)',
    location: 'Vizianagaram, Andhra Pradesh',
    detail: 'CGPA: 8.24',
  },
  {
    degree: 'Intermediate (MPC)',
    institution: 'Apex Junior College',
    period: '2022 – 2024',
    location: 'Vizianagaram',
  },
  {
    degree: 'SSC',
    institution: 'Sri Aditya EM School',
    period: '2022',
    location: 'Vizianagaram',
  },
];

export const TIMELINE: TimelineItem[] = [
  {
    date: '2026',
    title: 'Team Leader — Ctrl_Alt_Defeat (SANKALP 2.0 Hackathon 2027)',
    organization: 'MVGRCE',
    description:
      'Submitted the Round 1 presentation for a family message checker focused on clear, accessible verification.',
  },
  {
    date: '2026',
    title: 'NVIDIA, AWS Academy & Cisco Certifications',
    organization: 'Structured Cabling · GenAI · Data Analytics · UI/UX · DSA',
    description:
      'Completed six technical certifications across AI infrastructure, generative AI, analytics, UI/UX design, quantum computing, and DSA.',
  },
  {
    date: '2024 – 2028',
    title: 'B.Tech. in Information Technology (CGPA: 8.24)',
    organization: 'Maharaj Vijayaram Gajapathi Raj College of Engineering',
    description:
      'Focused on full-stack web engineering, data structures, OOP, SQL/NoSQL systems, and AI-integrated applications.',
  },
];
