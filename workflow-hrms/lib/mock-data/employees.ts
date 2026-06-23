import { Employee } from '@/types';

export const mockEmployees: Employee[] = [
  {
    id: 'EMP001',
    name: 'Alice Johnson',
    email: 'alice@workflow.app',
    designation: 'Software Engineer',
    department: 'Engineering',
    location: 'New York',
    managerId: 'MGR001',
    reportingManagerId: 'MGR001',
    joinDate: '2022-01-15',
    status: 'active',
    country: 'US',
    avatar: 'https://i.pravatar.cc/150?u=EMP001'
  },
  {
    id: 'MGR001',
    name: 'Bob Smith',
    email: 'bob@workflow.app',
    designation: 'Engineering Manager',
    department: 'Engineering',
    location: 'New York',
    managerId: 'HR001',
    reportingManagerId: 'HR001',
    joinDate: '2020-05-10',
    status: 'active',
    country: 'US',
    avatar: 'https://i.pravatar.cc/150?u=MGR001'
  }
];
