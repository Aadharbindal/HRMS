import { PayrollRecord } from '@/types';

export const mockPayrollRecords: PayrollRecord[] = [
  {
    id: 'PAY001',
    employeeId: 'EMP001',
    payPeriod: 'June 2026',
    payDate: '2026-06-30',
    country: 'US',
    status: 'draft',
    earnings: [
      { label: 'Basic Salary', amount: 8000 },
      { label: 'HRA', amount: 2000 },
      { label: 'Special Allowance', amount: 1500 },
      { label: 'Performance Bonus', amount: 500 }
    ],
    deductions: [
      { label: 'Federal Income Tax', amount: 1200, taxable: true },
      { label: 'State Tax', amount: 400, taxable: true },
      { label: 'Health Insurance', amount: 250, taxable: false },
      { label: '401(k) Contribution', amount: 480, taxable: false }
    ],
    employerContributions: [
      { label: '401(k) Match', amount: 480 },
      { label: 'Employer Health Share', amount: 750 }
    ],
    grossPay: 12000,
    totalDeductions: 2330,
    netPay: 9670
  },
  {
    id: 'PAY002',
    employeeId: 'EMP001',
    payPeriod: 'May 2026',
    payDate: '2026-05-31',
    country: 'US',
    status: 'paid',
    earnings: [
      { label: 'Basic Salary', amount: 8000 },
      { label: 'HRA', amount: 2000 },
      { label: 'Special Allowance', amount: 1500 }
    ],
    deductions: [
      { label: 'Federal Income Tax', amount: 1150, taxable: true },
      { label: 'State Tax', amount: 380, taxable: true },
      { label: 'Health Insurance', amount: 250, taxable: false },
      { label: '401(k) Contribution', amount: 460, taxable: false }
    ],
    employerContributions: [
      { label: '401(k) Match', amount: 460 },
      { label: 'Employer Health Share', amount: 750 }
    ],
    grossPay: 11500,
    totalDeductions: 2240,
    netPay: 9260
  }
];