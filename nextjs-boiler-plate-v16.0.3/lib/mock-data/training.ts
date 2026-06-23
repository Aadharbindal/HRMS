import { TrainingModule } from '../../types';

export const mockTrainingModules: TrainingModule[] = [
  {
    id: 'tr-001',
    title: 'Data Security & Privacy 2026',
    description: 'Annual mandatory training on data security, privacy policies, and GDPR compliance.',
    category: 'compliance',
    durationMinutes: 45,
    dueDate: '2026-07-15',
    mandatory: true,
    certificateEligible: true,
    status: 'in-progress',
    progress: 40,
    contents: [
      { id: 'c-001', title: 'Phishing Awareness', type: 'video', durationMinutes: 15, completed: true },
      { id: 'c-002', title: 'Data Handling Policies', type: 'document', durationMinutes: 15, completed: false },
      { id: 'c-003', title: 'Final Assessment', type: 'quiz', durationMinutes: 15, completed: false }
    ]
  },
  {
    id: 'tr-002',
    title: 'Advanced React Patterns',
    description: 'Learn modern React patterns including Server Components, Suspense, and Concurrent Mode.',
    category: 'technical',
    durationMinutes: 120,
    dueDate: '2026-12-31',
    mandatory: false,
    certificateEligible: true,
    status: 'completed',
    progress: 100,
    completedAt: '2026-06-10',
    contents: [
      { id: 'c-004', title: 'Server Components Deep Dive', type: 'video', durationMinutes: 60, completed: true },
      { id: 'c-005', title: 'Practical Examples', type: 'interactive', durationMinutes: 60, completed: true }
    ]
  },
  {
    id: 'tr-003',
    title: 'Effective Communication',
    description: 'Improve your active listening and presentation skills for remote environments.',
    category: 'soft-skills',
    durationMinutes: 60,
    dueDate: '2026-08-01',
    mandatory: false,
    certificateEligible: false,
    status: 'not-started',
    progress: 0,
    contents: [
      { id: 'c-006', title: 'Active Listening', type: 'video', durationMinutes: 30, completed: false },
      { id: 'c-007', title: 'Presentation Skills', type: 'video', durationMinutes: 30, completed: false }
    ]
  }
];