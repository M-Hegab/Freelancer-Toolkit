export const ROUTES = {
  LOGIN: '/login',
  SIGNUP: '/signup',
  DASHBOARD: '/',
  PROFILE: '/profile',
  PROPOSAL: '/tools/proposal',
  COLD_EMAIL: '/tools/cold-email',
  CV_MATCH: '/tools/cv-match',
  N8N: '/tools/n8n',
  MEETING: '/tools/meeting-notes',
};

export const TOOLS = [
  {
    id: 'proposal',
    name: 'Proposal Writer',
    description: 'Paste a job post — get a personalized Upwork/Freelance proposal using your profile.',
    path: ROUTES.PROPOSAL,
    icon: '✍️',
    usesProfile: true,
  },
  {
    id: 'coldEmail',
    name: 'Cold Email',
    description: 'Enter a company or prospect — get a personalized cold outreach email, sendable via EmailJS.',
    path: ROUTES.COLD_EMAIL,
    icon: '📧',
    usesProfile: true,
  },
  {
    id: 'cvMatch',
    name: 'CV vs Job Matcher',
    description: 'Paste a job description — see match %, highlights, gaps, and interview tips.',
    path: ROUTES.CV_MATCH,
    icon: '🎯',
    usesProfile: true,
  },
  {
    id: 'n8n',
    name: 'n8n Workflow',
    description: 'Describe an automation — get a ready-to-import n8n workflow JSON.',
    path: ROUTES.N8N,
    icon: '⚙️',
    usesProfile: false,
  },
  {
    id: 'meetingNotes',
    name: 'Meeting Notes',
    description: 'Paste notes or transcript — get a summary, action items, and a follow-up email.',
    path: ROUTES.MEETING,
    icon: '📝',
    usesProfile: false,
  },
];
