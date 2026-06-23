import { EmployeeDocument } from '@/types';

export const mockDocuments: EmployeeDocument[] = [
  {
    id: 'DOC001',
    employeeId: 'EMP001',
    name: 'Passport_Alice.pdf',
    category: 'identity',
    status: 'verified',
    uploadedAt: '2026-01-20',
    verifiedAt: '2026-01-22',
    expiryDate: '2031-01-19',
    fileSize: '2.4 MB',
    fileType: 'pdf'
  },
  {
    id: 'DOC002',
    employeeId: 'EMP001',
    name: 'W4_Tax_Form.pdf',
    category: 'tax',
    status: 'uploaded',
    uploadedAt: '2026-06-01',
    fileSize: '512 KB',
    fileType: 'pdf'
  },
  {
    id: 'DOC003',
    employeeId: 'EMP001',
    name: 'Offer_Letter.pdf',
    category: 'employment',
    status: 'verified',
    uploadedAt: '2026-01-15',
    verifiedAt: '2026-01-16',
    fileSize: '1.1 MB',
    fileType: 'pdf'
  }
];
