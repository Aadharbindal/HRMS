import { AttendanceRecord } from '@/types';

export const mockAttendance: AttendanceRecord[] = [
  {
    id: 'ATT001',
    employeeId: 'EMP001',
    date: new Date().toISOString().split('T')[0],
    clockIn: '09:00:00',
    clockOut: null,
    productiveHours: 4.5,
    breakHours: 0.5,
    overtimeHours: 0,
    totalHours: 5,
    method: 'selfie',
    locationVerified: true,
    ipValidated: true,
    status: 'present',
    shiftId: 'SHIFT001'
  }
];
