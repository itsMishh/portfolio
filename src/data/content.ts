export const profile = {
  name: 'Misha Punj',
  eyebrow: 'Software Developer (.NET) · Oakville, ON (Toronto area)',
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
        text: 'Develop and maintain enterprise applications using C#, .NET, ASP.NET MVC and Microsoft SQL Server, delivering features end to end from requirements gathering through development, testing and production release.',
        tags: ['C#', '.NET', 'ASP.NET MVC', 'Microsoft SQL Server', 'SDLC', 'Requirements Gathering'],
      },
      {
        text: 'Design and develop REST APIs and third-party integrations connecting internal enterprise systems with external financial and accounting platforms.',
        tags: ['REST APIs', 'Web Services', '.NET', 'C#'],
      },
      {
        text: 'Modernize and enhance legacy applications using Clean Architecture and software design principles to improve maintainability and scalability and reduce technical debt.',
        tags: ['Clean Architecture', 'Software Design', 'C#', '.NET'],
      },
      {
        text: 'Perform production support, incident analysis and troubleshooting, identifying root causes across application code, APIs and SQL Server data.',
        tags: ['Production Support', 'Debugging', 'Root Cause Analysis', 'Microsoft SQL Server'],
      },
      {
        text: 'Develop, optimize and maintain SQL Server queries, stored procedures and relational database components to support application functionality and performance.',
        tags: ['Microsoft SQL Server', 'T-SQL', 'SQL (T-SQL)', 'Stored Procedures', 'Relational Database Design'],
      },
      {
        text: 'Write unit tests and use AI coding tools (Claude Code, OpenAI Codex, GitHub Copilot) to accelerate development, debugging and code reviews.',
        tags: ['Unit Testing', 'Claude Code', 'OpenAI Codex', 'GitHub Copilot', 'Debugging'],
      },
      {
        text: 'Collaborate in an Agile/Scrum environment using Git and GitFlow, including pull requests and code reviews.',
        tags: ['Agile/Scrum', 'Git', 'GitFlow'],
      },
      {
        text: 'Create and maintain technical documentation for application features, APIs, integrations and implementation processes.',
        tags: ['Technical Documentation', 'REST APIs'],
      },
    ],
  },
];

export const skills: Record<string, string[]> = {
  Languages: ['C#', 'SQL (T-SQL)'],
  'Frameworks & APIs': ['.NET', 'ASP.NET MVC', 'REST APIs', 'Web Services'],
  Databases: ['Microsoft SQL Server', 'T-SQL', 'Stored Procedures', 'Relational Database Design'],
  'DevOps & Version Control': ['Git', 'GitFlow', 'Azure DevOps Server (TFS)', 'NuGet', 'Microsoft Azure'],
  'Testing & Tools': ['Unit Testing', 'Debugging', 'Root Cause Analysis', 'Claude Code', 'OpenAI Codex', 'GitHub Copilot'],
  Practices: ['Agile/Scrum', 'SDLC', 'Clean Architecture', 'Software Design', 'Requirements Gathering', 'Technical Documentation', 'Production Support'],
};

// Layers of the 3D model in the hero, top to bottom. The drawings in
// scripts/architecture/scene.ts follow this order; `skill` names a chip above.
export const architecture = [
  {
    label: 'ASP.NET MVC',
    skill: 'ASP.NET MVC',
    caption: 'Enterprise web applications, taken from requirements to production release.',
  },
  {
    label: 'REST APIs',
    skill: 'REST APIs',
    caption: 'Integrations that connect internal systems with financial and accounting platforms.',
  },
  {
    label: 'Clean Architecture',
    skill: 'Clean Architecture',
    caption: 'Modernizing legacy C# applications so they are easier to maintain and scale.',
  },
  {
    label: 'SQL Server',
    skill: 'Microsoft SQL Server',
    caption: 'Queries, stored procedures and relational design, written and tuned.',
  },
];

export const education = [
  {
    degree: 'Diploma, Computer Programming',
    school: 'Sheridan College',
    period: 'May 2023 – Dec 2024',
    note: 'Coursework in data structures, algorithms, Linux, computer and network security, and cloud-enabled networks. Core team member of the Google Developer Student Club (Sep 2023 – Oct 2024).',
  },
  {
    degree: 'Introduction to Cybersecurity',
    school: 'Cisco',
    period: '2023',
    note: '',
  },
];

export const projects = [
  {
    slug: 'le-langue-buddy',
    name: 'LeLangueBuddy',
    year: '2026',
    tagline: 'A personal French learning app: phrase dictionary, writing space, and a study streak.',
    description:
      'Full-stack app I built to practise French. A searchable phrase dictionary with browser speech pronunciation, a writing space with word counts and prompts, and a daily dashboard that tracks study streaks. Multi-user with sign-in, so every query is scoped to the signed-in account.',
    stack: ['React', 'Vite', 'Node.js', 'Express', 'PostgreSQL (Neon)', 'Neon Auth', 'Vercel'],
    highlights: [
      'REST API over Postgres with per-user data isolation on every route.',
      'End-to-end API tests run against a throwaway database branch, so real data is never touched.',
      'Migrated from local SQLite to hosted Postgres and deployed serverless on Vercel.',
    ],
    features: [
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
        body: 'The end-to-end API tests run on a separate database branch that is emptied each run, with a guard that refuses to start if its connection string matches the real one. Real Postgres in tests means what passes is what ships.',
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
    tags: ['REST APIs', 'Relational Database Design', 'Unit Testing', 'Git'],
    // Drop a screenshot at public/projects/ and set the path here to replace the drawn preview
    image: '',
    imageAlt: 'The LeLangueBuddy dashboard: daily prompt, phrase of the day and study streak.',
    href: 'https://le-langue-buddy.vercel.app',
    hrefLabel: 'Live site',
  },
];
