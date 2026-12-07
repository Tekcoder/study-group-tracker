// Safe to import from both server and client code (no Node APIs here).
export const TOPICS = [
  'Linux',
  'Bash',
  'SQL',
  'Python',
  'Git',
  'Networking',
  'Docker',
  'Cloud',
  'PowerShell',
  'Kubernetes',
];

// One colour per topic, used for calendar chips and badges.
export const TOPIC_COLORS = {
  Linux: '#2F6FED',
  Bash: '#1F9D6B',
  SQL: '#C2410C',
  Python: '#7C3AED',
  Git: '#DB2777',
  Networking: '#0E7490',
  Docker: '#2563EB',
  Cloud: '#A16207',
  PowerShell: '#475569',
  Kubernetes: '#65A30D',
};

export const FILES = {
  users: 'users.json',
  groups: 'groups.json',
  sessions: 'sessions.json',
  students: 'students.json',
};

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
