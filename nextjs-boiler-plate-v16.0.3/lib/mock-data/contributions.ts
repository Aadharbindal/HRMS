import { ValueContribution, ContributionItem, LeaderboardEntry } from '../../types';

export const mockContributions: ValueContribution[] = [
  {
    id: 'vc-001',
    employeeId: 'emp-001',
    employeeName: 'John Doe',
    title: 'Automate Onboarding Email Workflow',
    description: 'Created a zapier workflow to automatically send welcome emails and IT provisioning requests upon new hire creation in the HRMS.',
    type: 'self-initiated',
    category: 'process-improvement',
    suggestedPoints: 500,
    awardedPoints: 500,
    impactLevel: 'medium',
    tags: ['automation', 'onboarding'],
    status: 'completed',
    evidenceAttached: true,
    approvalFlow: [
      { role: 'Manager', status: 'approved', comment: 'Great initiative!' },
      { role: 'HR', status: 'approved', comment: 'Saves us 2 hours per hire.' }
    ]
  },
  {
    id: 'vc-002',
    employeeId: 'emp-001',
    employeeName: 'John Doe',
    title: 'Migrate to Serverless DB',
    description: 'Propose migrating the staging database to a serverless model to reduce cloud costs by an estimated 40%.',
    type: 'self-initiated',
    category: 'cost-saving',
    suggestedPoints: 1000,
    impactLevel: 'high',
    tags: ['infrastructure', 'cost-savings'],
    status: 'under-review',
    evidenceAttached: true,
    approvalFlow: [
      { role: 'Manager', status: 'approved' },
      { role: 'Finance', status: 'pending' }
    ]
  }
];

export const mockAvailableContributions: ContributionItem[] = [
  {
    id: 'ci-001',
    title: 'Update Technical Documentation',
    description: 'The core API documentation needs an overhaul for the V2 release.',
    category: 'process-improvement',
    suggestedPoints: 300,
    status: 'available'
  },
  {
    id: 'ci-002',
    title: 'Organize Team Building Event',
    description: 'Plan the upcoming quarterly virtual team building event.',
    category: 'team-building',
    suggestedPoints: 250,
    status: 'available'
  }
];

export const mockLeaderboard: LeaderboardEntry[] = [
  {
    rank: 1,
    employeeId: 'emp-002',
    employeeName: 'Sarah Jenkins',
    totalPoints: 14500,
    badges: ['Top Innovator', 'Cost Saver'],
    averageRating: 4.8
  },
  {
    rank: 2,
    employeeId: 'emp-003',
    employeeName: 'Michael Chen',
    totalPoints: 12200,
    badges: ['Process Master'],
    averageRating: 4.6
  },
  {
    rank: 3,
    employeeId: 'emp-001',
    employeeName: 'John Doe',
    totalPoints: 8500,
    badges: ['Rising Star'],
    averageRating: 4.9
  }
];