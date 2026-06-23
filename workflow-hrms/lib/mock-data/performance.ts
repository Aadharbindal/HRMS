import { Goal, PerformanceReview, Feedback } from '../../types';

export const mockGoals: Goal[] = [
  {
    id: 'g-001',
    employeeId: 'emp-001',
    title: 'Increase Code Coverage',
    description: 'Improve the overall unit test coverage across the main monorepo',
    category: 'departmental',
    type: 'quarterly',
    weight: 30,
    dueDate: '2026-09-30',
    status: 'in-progress',
    progress: 45,
    keyResults: [
      {
        id: 'kr-001',
        title: 'Write tests for Core HR modules',
        targetValue: 100,
        currentValue: 60,
        unit: '%',
        completed: false,
      },
      {
        id: 'kr-002',
        title: 'Setup E2E test pipeline',
        targetValue: 1,
        currentValue: 0,
        unit: 'setup',
        completed: false,
      }
    ]
  },
  {
    id: 'g-002',
    employeeId: 'emp-001',
    title: 'Ship Performance Module',
    description: 'Complete the development and release of the new Performance & Goals module',
    category: 'individual',
    type: 'project',
    weight: 50,
    dueDate: '2026-07-15',
    status: 'on-track',
    progress: 80,
    keyResults: [
      {
        id: 'kr-003',
        title: 'Backend API implementation',
        targetValue: 100,
        currentValue: 100,
        unit: '%',
        completed: true,
      },
      {
        id: 'kr-004',
        title: 'Frontend UI integration',
        targetValue: 100,
        currentValue: 60,
        unit: '%',
        completed: false,
      }
    ]
  },
  {
    id: 'g-003',
    employeeId: 'emp-001',
    title: 'Mentorship',
    description: 'Mentor 2 junior developers and help them onboard successfully',
    category: 'team',
    type: 'annual',
    weight: 20,
    dueDate: '2026-12-31',
    status: 'not-started',
    progress: 0,
    keyResults: [
      {
        id: 'kr-005',
        title: 'Weekly 1:1 sessions',
        targetValue: 40,
        currentValue: 0,
        unit: 'sessions',
        completed: false,
      }
    ]
  }
];

export const mockPerformanceReviews: PerformanceReview[] = [
  {
    id: 'pr-001',
    employeeId: 'emp-001',
    reviewType: 'quarterly',
    period: 'Q2 2026',
    overallRating: 4.2,
    categoryRatings: [
      { category: 'Technical Skills', rating: 4.5, maxRating: 5 },
      { category: 'Communication', rating: 4.0, maxRating: 5 },
      { category: 'Teamwork', rating: 4.5, maxRating: 5 },
      { category: 'Initiative', rating: 3.8, maxRating: 5 },
    ],
    strengths: ['Problem-solving', 'Technical Architecture', 'Code Quality'],
    areasOfImprovement: ['Proactive communication in large meetings', 'Delegating tasks'],
    goalsAchieved: 3,
    totalGoals: 4,
    recommendations: 'Continue taking technical leadership opportunities. Consider joining the public speaking guild to improve presentation skills.',
    employeeComment: 'I agree with this assessment and will focus on better delegation in Q3.',
    reviewerId: 'emp-002',
  }
];

export const mockFeedback: Feedback[] = [
  {
    id: 'fb-001',
    fromEmployeeId: 'emp-003',
    fromEmployeeName: 'Sarah Jenkins',
    toEmployeeId: 'emp-001',
    type: 'peer',
    content: 'Great job leading the frontend architecture discussion yesterday! It really clarified the direction for the team.',
    rating: 5,
    submittedAt: '2026-06-20T10:00:00Z'
  },
  {
    id: 'fb-002',
    fromEmployeeId: 'emp-002',
    fromEmployeeName: 'Michael Chen',
    toEmployeeId: 'emp-001',
    type: 'manager',
    content: 'Excellent progress on the HRMS project. Make sure to keep the design documentation updated as we move fast.',
    rating: 4,
    submittedAt: '2026-06-15T14:30:00Z'
  }
];