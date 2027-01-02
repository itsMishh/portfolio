export const profile = {
  name: 'Misha Punj',
  eyebrow: 'Software Developer · Oakville, ON (Toronto area)',
  location: 'Oakville, ON (Toronto area)',
  email: 'itsmisha101@gmail.com',
  linkedin: 'https://www.linkedin.com/in/misha-punj',
  github: 'https://github.com/itsMishh',
  resume: '/resume',
  resumePdf: '/Misha_Punj_Resume.pdf',
};

export const experience = [
  {
    title: 'Software Developer · IIMSWISS Corp.',
    when: 'Jun 2025 – Present',
    // `tags` name skills from `skills` below; clicking a skill chip highlights the
    // bullets and projects carrying that tag.
    bullets: [
      {
        text: 'Built the accounting module and its relational data model, implementing double-entry bookkeeping for purchasing, payments and sales tax.',
        tags: ['C#', 'ASP.NET MVC', 'SQL Server', 'Data Modelling', 'Accounting Systems'],
      },
      {
        text: 'Built a two-way QuickBooks integration syncing sales, purchasing and inventory data, with validation and error handling, saving clients 5–10 hours of manual entry every week.',
        tags: ['C#', '.NET', 'REST APIs', 'Accounting Systems'],
      },
      {
        text: 'Implemented role-based access control across internal applications and REST APIs, and review code for security issues.',
        tags: ['Role-Based Access Control', 'REST APIs', 'Code Review', 'C#'],
      },
      {
        text: 'Trace production issues to their root cause across code, APIs and SQL Server data, then ship the fix.',
        tags: ['Debugging', 'Production Support', 'SQL Server'],
      },
      {
        text: 'Write and optimize SQL Server queries and stored procedures behind the applications.',
        tags: ['T-SQL', 'SQL Server', 'Stored Procedures'],
      },
      {
        text: 'Built the in-house ticketing system, with real-time updates in SignalR and the REST APIs behind it.',
        tags: ['SignalR', 'REST APIs', 'C#', 'ASP.NET MVC'],
      },
      {
        text: 'Analyze existing systems and turn stakeholder requests into design specifications before any code is written.',
        tags: ['Systems Analysis', 'Design Specifications', 'Agile/Scrum'],
      },
      {
        text: 'Write tests first, use AI coding agents with every change reviewed for correctness, and ship through pull requests and CI/CD on Azure DevOps.',
        tags: ['Unit Testing', 'Code Review', 'CI/CD', 'Azure DevOps', 'Git/GitFlow', 'Claude Code', 'GitHub Copilot'],
      },
    ],
  },
];

export const skills: Record<string, string[]> = {
  'Languages': ['Java', 'C#', 'T-SQL', 'TypeScript', 'JavaScript'],
  'Frameworks & APIs': ['Spring Boot', 'Spring Security', 'REST APIs', '.NET', 'ASP.NET MVC', 'SignalR', 'React', 'Node.js/Express'],
  'Data': ['SQL Server', 'PostgreSQL', 'Stored Procedures', 'Data Modelling', 'Accounting Systems'],
  'Security': ['JWT', 'Role-Based Access Control', 'Data Isolation'],
  'Testing & Delivery': ['JUnit', 'Playwright', 'Unit Testing', 'CI/CD', 'GitHub Actions', 'Azure DevOps', 'Docker', 'Git/GitFlow'],
  'Practices': ['Systems Analysis', 'Design Specifications', 'Debugging', 'Production Support', 'Code Review', 'Agile/Scrum', 'Claude Code', 'GitHub Copilot'],
};

// Layers of the 3D model in the hero, top to bottom. The drawings in
// scripts/architecture/scene.ts follow this order; `skill` names a chip above.
export const architecture = [
  {
    label: 'Web apps',
    skill: 'ASP.NET MVC',
    caption: 'Accounting and ticketing applications in C# and ASP.NET MVC.',
  },
  {
    label: 'REST APIs',
    skill: 'REST APIs',
    caption: 'A two-way QuickBooks integration at work, and the Spring Boot API behind pennySO.',
  },
  {
    label: 'Access control',
    skill: 'Role-Based Access Control',
    caption: 'Role-based access control across internal applications and the APIs behind them.',
  },
  {
    label: 'Data model',
    skill: 'Data Modelling',
    caption: 'Double-entry bookkeeping in SQL Server, and budgets in PostgreSQL.',
  },
];

export const education = [
  {
    degree: 'Diploma, Computer Programming',
    school: 'Sheridan College',
    period: 'May 2023 – Dec 2024',
    note: 'GPA 3.89/4.0. Coursework in Java, object-oriented programming, data structures, algorithms, Linux, computer and network security, and cloud-enabled networks. Core team member of the Google Developer Student Club (Sep 2023 – Oct 2024).',
  },
  {
    degree: 'Introduction to Cybersecurity',
    school: 'Cisco',
    period: '2023',
    note: '',
  },
];

interface Project {
  slug: string;
  name: string;
  year: string;
  tagline: string;
  description: string;
  stack: string[];
  highlights: string[];
  features: string[];
  decisions: { title: string; body: string }[];
  status: string;
  tags: string[];
  image: string;
  imageAlt: string;
  /** Live URL; leave out when there is no public deployment. */
  href?: string;
  /** Public source code; leave out when the repo is private. */
  code?: string;
  /** Small print beside the project's link. */
  note: string;
}

export const projects: Project[] = [
  {
    slug: 'pennyso',
    name: 'pennySO',
    year: '2026',
    tagline: 'Personal finance and budgeting on a multi-tenant Spring Boot API.',
    description:
      'A full-stack budgeting app: log income and expenses in a spreadsheet-style table, set envelope budgets, and see where the money goes. The back end is a Java 21 and Spring Boot REST API on PostgreSQL, with JWT authentication and data kept separate for every user.',
    stack: ['Java 21', 'Spring Boot', 'PostgreSQL', 'Spring Security', 'TypeScript', 'Flyway', 'Docker', 'GitHub Actions'],
    highlights: [
      'Stateless JWT authentication with Spring Security. Passwords are hashed with BCrypt, and any route not explicitly allowed is denied.',
      'JUnit unit and integration tests run against a real PostgreSQL container, with Playwright covering the full journey in a browser.',
      'GitHub Actions type-checks the front end, runs every test suite and builds both Docker images on each pull request.',
    ],
    features: [
      'Income and expense tracking with daily, weekly and monthly views.',
      'Envelope budgets that warn at 75% and flag at 100% of the limit.',
      'Analytics for net savings, savings rate and spending by category.',
      'Excel export, and import that reports errors row by row.',
    ],
    decisions: [
      {
        title: 'Money is never a floating-point number',
        body: 'Amounts are BigDecimal in Java and NUMERIC(12, 2) in PostgreSQL, and the API rejects zero, negative and out-of-range values. Rounding drift is not acceptable in a ledger, however small.',
      },
      {
        title: 'Identity lives in its own database',
        body: 'Logins and password hashes sit in a separate database from transactions, each with its own Flyway migrations, so the two can change independently.',
      },
      {
        title: 'Every record belongs to a tenant, not just a user',
        body: 'Transactions carry a tenant id, and each read, update and delete checks it. Today that is one tenant per person, but shared household accounts would not need a data migration.',
      },
      {
        title: 'Schema changes are versioned',
        body: 'Flyway applies every schema change in order on startup, so a fresh database and an existing one end up identical, and no change depends on someone remembering to run a script.',
      },
    ],
    status: 'Built',
    tags: ['Java', 'Spring Boot', 'Spring Security', 'REST APIs', 'PostgreSQL', 'Data Modelling', 'JWT', 'Data Isolation', 'JUnit', 'Playwright', 'Unit Testing', 'CI/CD', 'GitHub Actions', 'Docker', 'TypeScript'],
    image: '/projects/pennyso.png',
    imageAlt: 'The pennySO dashboard with sample data: balance, income and expenses above a table of transactions.',
    code: 'https://github.com/itsMishh/pennySO',
    note: 'Screenshot shows sample data.',
  },
  {
    slug: 'le-langue-buddy',
    name: 'LeLangueBuddy',
    year: '2026',
    tagline: 'A French learning app with spaced-repetition flashcards, verb drills and a writing space.',
    description:
      'Full-stack app I built to practise French. A searchable phrase dictionary, flashcards and verb drills on a spaced-repetition schedule, a writing space with daily prompts, and a dashboard that tracks study streaks. Multi-user with sign-in, so every query is scoped to the signed-in account.',
    stack: ['React', 'Vite', 'Node.js', 'Express', 'PostgreSQL (Neon)', 'Neon Auth', 'Vercel'],
    highlights: [
      'REST API over Postgres with per-user data isolation on every route.',
      'End-to-end API tests run against a throwaway database branch, so real data is never touched.',
      'Migrated from local SQLite to hosted Postgres and deployed serverless on Vercel.',
    ],
    features: [
      'Flashcards and verb-form drills scheduled with the SM-2 spaced-repetition algorithm.',
      'Phrase dictionary with search, inline editing and French pronunciation through the browser speech API.',
      'Writing space with a daily prompt, live word count and Ctrl+S to save.',
      'Today dashboard pulling the phrase of the day, the current streak and a weekly tracker.',
      'Accounts with sign-in, password reset and email verification.',
    ],
    // Decisions worth defending in an interview, taken from the project's own log.
    decisions: [
      {
        title: 'SQLite first, Postgres once it had to be shared',
        body: 'It started on local SQLite because nothing needed a server. Going multi-user meant hosted Postgres, so I migrated the data with a one-time script and kept the old file as a backup.',
      },
      {
        title: 'Tests run against a real database branch',
        body: 'The end-to-end API tests run on a separate database branch, where each run creates its own accounts and removes them afterwards, with a guard that refuses to start if its connection string matches the real one. Real Postgres in tests means what passes is what ships.',
      },
      {
        title: 'The study day comes from the browser',
        body: 'The API runs in UTC, so a streak computed server-side would roll over at the wrong hour. The client sends its own local day instead, and the streak follows the person rather than the server.',
      },
      {
        title: 'Counting in the database, not the client',
        body: 'Pages were downloading every phrase and writing just to count them. Word counts became a generated column and the totals moved behind a stats endpoint.',
      },
    ],
    status: 'Live',
    tags: ['REST APIs', 'React', 'Node.js/Express', 'JavaScript', 'PostgreSQL', 'JWT', 'Data Isolation', 'Data Modelling', 'Unit Testing'],
    image: '/projects/le-langue-buddy.png',
    imageAlt: 'The LeLangueBuddy dashboard with sample data: daily prompt, phrase of the day and study streak.',
    href: 'https://le-langue-buddy.vercel.app',
    note: 'Free to sign up. Screenshot shows sample data.',
  },
];
