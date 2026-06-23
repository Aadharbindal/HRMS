import { LeaveRequest, LeaveBalance } from '@/types';

export const mockLeaveBalances: Record<string, LeaveBalance[]> = {
  EMP001: [
    { type: 'casual', label: 'Casual Leave', total: 12, used: 4, pending: 1, available: 7, carriedForward: 0, encashed: 0 },
    { type: 'sick', label: 'Sick Leave', total: 8, used: 2, pending: 0, available: 6, carriedForward: 0, encashed: 0 },
    { type: 'personal', label: 'Personal Leave', total: 5, used: 1, pending: 0, available: 4, carriedForward: 0, encashed: 0 },
    { type: 'comp-off', label: 'Comp Off', total: 3, used: 1, pending: 0, available: 2, carriedForward: 0, encashed: 0 },
  ],
  MGR001: [
    { type: 'casual', label: 'Casual Leave', total: 12, used: 3, pending: 0, available: 9, carriedForward: 0, encashed: 0 },
    { type: 'sick', label: 'Sick Leave', total: 8, used: 1, pending: 0, available: 7, carriedForward: 0, encashed: 0 },
    { type: 'personal', label: 'Personal Leave', total: 5, used: 2, pending: 0, available: 3, carriedForward: 0, encashed: 0 },
  ]
};

export const mockLeaveRequests: LeaveRequest[] = [
  {
    id: 'LV001',
    employeeId: 'EMP001',
    employeeName: 'Alice Johnson',
    type: 'casual',
    startDate: '2026-07-10',
    endDate: '2026-07-12',
    totalDays: 3,
    reason: 'Family trip',
    status: 'pending',
    appliedDate: '2026-06-20',
    approvalFlow: [
      {
        level: 1,
        role: 'manager',
        approverId: 'MGR001',
        approverName: 'Bob Smith',
        status: 'pending'
      }
    ]
  },
  {
    id: 'LV002',
    employeeId: 'EMP001',
    employeeName: 'Alice Johnson',
    type: 'sick',
    startDate: '2026-05-15',
    endDate: '2026-05-16',
    totalDays: 2,
    reason: 'Flu symptoms',
    status: 'approved',
    appliedDate: '2026-05-14',
    approvalFlow: [
      {
        level: 1,
        role: 'manager',
        approverId: 'MGR001',
        approverName: 'Bob Smith',
        status: 'approved',
        comment: 'Get well soon!',
        actionDate: '2026-05-14'
      }
    ]
  }
];