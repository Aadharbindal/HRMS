import { Recognition } from '../../types';

export const mockRecognitions: Recognition[] = [
  {
    id: 'rec-001',
    fromEmployeeId: 'emp-002',
    fromEmployeeName: 'Sarah Jenkins',
    toEmployeeId: 'emp-001',
    toEmployeeName: 'John Doe',
    category: 'excellence',
    message: 'Huge thanks to John for pulling together the Q3 presentation deck overnight. Your dedication to excellence really shines through!',
    visibility: 'public',
    likes: 14,
    comments: 3,
    createdAt: '2026-06-22T09:30:00Z',
    liked: true
  },
  {
    id: 'rec-002',
    fromEmployeeId: 'emp-003',
    fromEmployeeName: 'Michael Chen',
    toEmployeeId: 'emp-004',
    toEmployeeName: 'Emily Davis',
    category: 'team-player',
    message: 'Emily stepped in to help debug the payment gateway issue while the rest of the team was tied up. True team player!',
    visibility: 'public',
    likes: 8,
    comments: 1,
    createdAt: '2026-06-20T14:15:00Z',
    liked: false
  },
  {
    id: 'rec-003',
    fromEmployeeId: 'emp-001',
    fromEmployeeName: 'John Doe',
    toEmployeeId: 'emp-005',
    toEmployeeName: 'Robert Wilson',
    category: 'innovation',
    message: 'Brilliant new approach to the caching layer, Robert! It cut our load times in half.',
    visibility: 'public',
    likes: 22,
    comments: 5,
    createdAt: '2026-06-18T11:00:00Z',
    liked: false
  }
];