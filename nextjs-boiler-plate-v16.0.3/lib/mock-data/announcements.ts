import { Announcement } from '../../types';

export const mockAnnouncements: Announcement[] = [
  {
    id: 'ann-001',
    title: 'New Remote Work Policy Guidelines',
    content: 'We are updating our remote work policy effective next month. Please review the attached document for details on home office equipment stipends and core hours.',
    category: 'policy',
    priority: 'high',
    scope: 'global',
    authorId: 'emp-101',
    authorName: 'HR Department',
    views: 450,
    likes: 120,
    acknowledgments: 300,
    comments: 15,
    acknowledged: false,
    publishedAt: '2026-06-20T08:00:00Z',
    attachmentUrl: '/docs/remote-policy-2026.pdf'
  },
  {
    id: 'ann-002',
    title: 'Annual Summer Retreat 2026',
    content: 'Get ready for our annual summer retreat! This year we are heading to the mountains. RSVP by the end of the week to secure your spot and select your dietary preferences.',
    category: 'event',
    priority: 'medium',
    scope: 'global',
    authorId: 'emp-102',
    authorName: 'Culture Team',
    views: 380,
    likes: 210,
    acknowledgments: 0,
    comments: 42,
    acknowledged: true,
    publishedAt: '2026-06-18T10:30:00Z'
  },
  {
    id: 'ann-003',
    title: 'Q2 All-Hands Meeting Recording',
    content: 'If you missed yesterday\'s All-Hands meeting, the recording and slides are now available. We covered Q2 financials and the updated product roadmap.',
    category: 'general',
    priority: 'low',
    scope: 'global',
    authorId: 'emp-103',
    authorName: 'Internal Comms',
    views: 210,
    likes: 45,
    acknowledgments: 0,
    comments: 3,
    acknowledged: false,
    publishedAt: '2026-06-15T14:00:00Z'
  }
];