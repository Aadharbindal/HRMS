import { Reimbursement } from '@/types';

export const mockExpenses: Reimbursement[] = [
  {
    id: 'EXP001',
    employeeId: 'EMP001',
    employeeName: 'Alice Johnson',
    category: 'travel',
    amount: 150,
    currency: 'USD',
    description: 'Client meeting taxi fare',
    date: '2026-06-15',
    receiptAttached: true,
    taxable: false,
    status: 'pending-approval',
    policyCompliant: true,
    submittedAt: '2026-06-16'
  },
  {
    id: 'EXP002',
    employeeId: 'EMP001',
    employeeName: 'Alice Johnson',
    category: 'food',
    amount: 45,
    currency: 'USD',
    description: 'Working lunch with client',
    date: '2026-06-10',
    receiptAttached: true,
    taxable: false,
    status: 'approved',
    policyCompliant: true,
    submittedAt: '2026-06-11',
    approvedAt: '2026-06-12'
  },
  {
    id: 'EXP003',
    employeeId: 'EMP001',
    employeeName: 'Alice Johnson',
    category: 'communication',
    amount: 60,
    currency: 'USD',
    description: 'Monthly internet allowance',
    date: '2026-06-01',
    receiptAttached: false,
    taxable: true,
    status: 'paid',
    policyCompliant: true,
    submittedAt: '2026-06-02',
    approvedAt: '2026-06-03',
    paidAt: '2026-06-15'
  }
];