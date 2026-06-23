import { JobPosting, Candidate } from '../../types';

export const mockJobs: JobPosting[] = [
  {
    id: 'job-001',
    title: 'Senior Frontend Engineer',
    department: 'Engineering',
    location: 'Remote',
    employmentType: 'full-time',
    experienceYears: '5-7 years',
    salaryRange: '$120k - $150k',
    requirements: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS'],
    responsibilities: ['Architect scalable frontend solutions', 'Mentor junior developers'],
    status: 'open',
    postedDate: '2026-05-15',
    applicantCount: 45,
    shortlistedCount: 8,
    interviewingCount: 3
  },
  {
    id: 'job-002',
    title: 'Product Marketing Manager',
    department: 'Marketing',
    location: 'New York, US',
    employmentType: 'full-time',
    experienceYears: '3-5 years',
    salaryRange: '$90k - $120k',
    requirements: ['B2B Marketing', 'Product Launch', 'Copywriting'],
    responsibilities: ['Go-to-market strategy', 'Sales enablement materials'],
    status: 'open',
    postedDate: '2026-06-01',
    applicantCount: 112,
    shortlistedCount: 15,
    interviewingCount: 5
  }
];

export const mockCandidates: Candidate[] = [
  {
    id: 'cand-001',
    jobId: 'job-001',
    name: 'Alex Johnson',
    email: 'alex.j@example.com',
    phone: '+1 555-0192',
    skills: ['React', 'Next.js', 'Node.js', 'GraphQL'],
    experienceYears: 6,
    expectedSalary: '$140k',
    noticePeriodDays: 30,
    currentCompany: 'TechFlow Inc.',
    rating: 4.5,
    status: 'interview-scheduled',
    notes: 'Strong technical background, good cultural fit. Technical interview scheduled for next week.',
    appliedDate: '2026-06-05',
    interviewDate: '2026-06-25T14:00:00Z'
  },
  {
    id: 'cand-002',
    jobId: 'job-001',
    name: 'Samantha Lee',
    email: 's.lee@example.com',
    phone: '+1 555-0843',
    skills: ['Vue', 'React', 'TypeScript', 'Jest'],
    experienceYears: 5,
    expectedSalary: '$130k',
    noticePeriodDays: 15,
    currentCompany: 'WebSolutions LLC',
    rating: 4.0,
    status: 'shortlisted',
    notes: 'Great portfolio, but primary experience is in Vue rather than Next.js.',
    appliedDate: '2026-06-10'
  }
];