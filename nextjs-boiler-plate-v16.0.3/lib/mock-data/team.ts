import { Employee } from '../../types';

export const mockTeamMembers: Employee[] = [
  {
    id: 'emp-002',
    name: 'Sarah Jenkins',
    email: 'sarah.j@example.com',
    designation: 'Senior Frontend Engineer',
    department: 'Engineering',
    location: 'New York, US',
    managerId: 'emp-001',
    reportingManagerId: 'emp-001',
    joinDate: '2024-03-15',
    status: 'active',
    country: 'US',
    avatar: 'SJ'
  },
  {
    id: 'emp-003',
    name: 'Michael Chen',
    email: 'michael.c@example.com',
    designation: 'Backend Developer',
    department: 'Engineering',
    location: 'San Francisco, US',
    managerId: 'emp-001',
    reportingManagerId: 'emp-001',
    joinDate: '2025-01-10',
    status: 'active',
    country: 'US',
    avatar: 'MC'
  },
  {
    id: 'emp-004',
    name: 'Emily Davis',
    email: 'emily.d@example.com',
    designation: 'UX Designer',
    department: 'Design',
    location: 'London, UK',
    managerId: 'emp-001',
    reportingManagerId: 'emp-001',
    joinDate: '2025-06-20',
    status: 'on-leave',
    country: 'US', // default for mock
    avatar: 'ED'
  },
  {
    id: 'emp-005',
    name: 'Robert Wilson',
    email: 'robert.w@example.com',
    designation: 'DevOps Engineer',
    department: 'Engineering',
    location: 'Austin, US',
    managerId: 'emp-001',
    reportingManagerId: 'emp-001',
    joinDate: '2023-11-05',
    status: 'active',
    country: 'US',
    avatar: 'RW'
  }
];
