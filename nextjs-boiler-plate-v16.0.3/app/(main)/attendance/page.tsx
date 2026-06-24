'use client';
import { useState, useEffect } from 'react';
import { useRole } from '@/context/RoleContext';
import { fetchWithAuth } from '@/lib/auth/authService';
import { mockAttendance } from '@/lib/mock-data/attendance';
import { mockEmployees } from '@/lib/mock-data/employees';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { 
  Clock, MapPin, Camera, CheckCircle2, AlertTriangle, Coffee, Sparkles, UserCheck2, RefreshCw, XCircle, ShieldCheck
} from 'lucide-react';
import { AttendanceRecord, Employee } from '@/types';

// Extend local type for requests
interface RegularizationRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string;
  requestedClockIn: string;
  requestedClockOut: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
}

export default function AttendancePage() {
  const { role } = useRole();
  const [currentTime, setCurrentTime] = useState('');
  const [currentDate, setCurrentDate] = useState('');
  
  // State for Employee Clock
  const [isClockedIn, setIsClockedIn] = useState(true);
  const [clockInTime, setClockInTime] = useState<string | null>('09:00 AM');
  const [clockOutTime, setClockOutTime] = useState<string | null>(null);
  const [clockMethod, setClockMethod] = useState<'selfie' | 'biometric' | 'manual' | 'ip'>('selfie');
  const [cameraActive, setCameraActive] = useState(false);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  
  // Attendance Regularization State
  const [regDate, setRegDate] = useState('');
  const [regClockIn, setRegClockIn] = useState('');
  const [regClockOut, setRegClockOut] = useState('');
  const [regReason, setRegReason] = useState('');
  const [isRegModalOpen, setIsRegModalOpen] = useState(false);

  // Mock Logs list (includes regularization requests and older checkins)
  const [logs, setLogs] = useState<AttendanceRecord[]>([]);
  const [teamAttendance, setTeamAttendance] = useState<any[]>([]);
  const [pendingRequests, setPendingRequests] = useState<RegularizationRequest[]>([]);

  // Live timer & Date setup
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    }, 1000);
    
    const now = new Date();
    setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    setCurrentDate(now.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }));
    
    return () => clearInterval(timer);
  }, []);

  // Fetch team attendance for Manager/HR
  useEffect(() => {
    if (role === 'employee') return;
    const fetchTeamAttendance = async () => {
      try {
        const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
        const res = await fetchWithAuth(`${baseUrl}/api/attendance/team`);
        if (res.ok) {
          setTeamAttendance(await res.json());
        }
      } catch (err) {
        console.error('Failed to load team attendance', err);
      }
    };
    fetchTeamAttendance();
  }, [role]);

  // Fetch / Generate default logs
  useEffect(() => {
    const fetchBackendAttendance = async () => {
      try {
        const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
        const res = await fetchWithAuth(`${baseUrl}/api/attendance/history/0`);
        if (res.ok) {
          const data = await res.json();
          const backendLogs: AttendanceRecord[] = data.map((log: any, index: number) => {
            const hasClockOut = log.clockOutTime !== null;
            const checkIn = new Date(log.clockInTime);
            let productiveHours = 0;
            
            if (hasClockOut) {
              const checkOut = new Date(log.clockOutTime);
              productiveHours = (checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60);
            }

            return {
              id: `ATT_BACKEND_${log.id}`,
              employeeId: log.employeeId.toString(),
              date: log.date.split('T')[0],
              clockIn: checkIn.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              clockOut: hasClockOut ? new Date(log.clockOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : null,
              productiveHours: Number(productiveHours.toFixed(1)),
              breakHours: 0,
              overtimeHours: 0,
              totalHours: Number(productiveHours.toFixed(1)),
              method: 'ip',
              locationVerified: true,
              ipValidated: true,
              status: log.status.toLowerCase(),
              shiftId: 'SHIFT001'
            };
          });
          
          setLogs(backendLogs);
          
          // Sync clock-in state
          const today = new Date().toISOString().split('T')[0];
          const todayLog = backendLogs.find(l => l.date === today);
          if (todayLog) {
            setClockInTime(todayLog.clockIn);
            if (todayLog.clockOut) {
              setClockOutTime(todayLog.clockOut);
              setIsClockedIn(false);
            } else {
              setIsClockedIn(true);
            }
          } else {
            setIsClockedIn(false);
            setClockInTime(null);
          }
          
          return;
        }
      } catch (err) {
        console.log("Backend not available, falling back to mock data");
      }
      
      // Fallback
      const history: AttendanceRecord[] = [
        {
          id: 'ATT001',
          employeeId: 'EMP001',
          date: '2026-06-23',
          clockIn: '09:00 AM',
          clockOut: null,
          productiveHours: 4.5,
          breakHours: 0.5,
          overtimeHours: 0,
          totalHours: 5.0,
          method: 'selfie',
          locationVerified: true,
          ipValidated: true,
          status: 'present',
          shiftId: 'SHIFT001'
        },
        {
          id: 'ATT002',
          employeeId: 'EMP001',
          date: '2026-06-19',
          clockIn: '08:55 AM',
          clockOut: '06:05 PM',
          productiveHours: 8.5,
          breakHours: 0.6,
          overtimeHours: 0.5,
          totalHours: 9.1,
          method: 'ip',
          locationVerified: true,
          ipValidated: true,
          status: 'present',
          shiftId: 'SHIFT001'
        }
      ];
      setLogs(history);
    };

    fetchBackendAttendance();
  }, []);

  const handleClockOut = async () => {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
      const res = await fetchWithAuth(`${baseUrl}/api/attendance/clock-out`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeId: 0,
          ipAddress: '192.168.1.10',
          location: 'HQ'
        })
      });

      if (res.ok) {
        const data = await res.json();
        const timeStr = new Date(data.clockOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        setClockOutTime(timeStr);
        setIsClockedIn(false);
        
        // Refresh full history
        const fetchBackendAttendance = async () => {
          const res = await fetchWithAuth(`${baseUrl}/api/attendance/history/0`);
          if (res.ok) {
            const history = await res.json();
            // ... re-map logic ... (We can just reload the page for now or re-trigger effect)
            window.location.reload();
          }
        };
        fetchBackendAttendance();
      } else {
        const err = await res.text();
        alert('Failed to clock out: ' + err);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const startClockInProcess = () => {
    if (clockMethod === 'selfie') {
      setCameraActive(true);
      setCapturedPhoto(null);
    } else {
      performClockIn();
    }
  };

  const performClockIn = async () => {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
      const res = await fetchWithAuth(`${baseUrl}/api/attendance/clock-in`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeId: 0,
          ipAddress: '192.168.1.10',
          location: 'HQ'
        })
      });

      if (res.ok) {
        const data = await res.json();
        const timeStr = new Date(data.clockInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        setClockInTime(timeStr);
        setClockOutTime(null);
        setIsClockedIn(true);
        setCameraActive(false);

        // Quick UI Update
        window.location.reload();
      } else {
        const err = await res.text();
        alert('Failed to clock in: ' + err);
        setCameraActive(false);
      }
    } catch (err) {
      console.error(err);
      setCameraActive(false);
    }
  };

  const capturePhoto = () => {
    // Mock capturing a photo
    setCapturedPhoto('https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150&h=150');
  };

  const submitRegularization = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regDate || !regClockIn || !regClockOut || !regReason) return;
    
    const newReq: RegularizationRequest = {
      id: `REG${Date.now()}`,
      employeeId: 'EMP001',
      employeeName: 'Alice Johnson',
      date: regDate,
      requestedClockIn: regClockIn,
      requestedClockOut: regClockOut,
      reason: regReason,
      status: 'pending'
    };
    
    setPendingRequests(prev => [...prev, newReq]);
    setIsRegModalOpen(false);
    
    // Clear Form
    setRegDate('');
    setRegClockIn('');
    setRegClockOut('');
    setRegReason('');
  };

  const handleRequestDecision = (id: string, status: 'approved' | 'rejected') => {
    setPendingRequests(prev => prev.map(req => req.id === id ? { ...req, status } : req));
    
    if (status === 'approved') {
      const targetReq = pendingRequests.find(r => r.id === id);
      if (targetReq) {
        // Add a regularized attendance log record
        const regLog: AttendanceRecord = {
          id: `ATT_REG_${targetReq.id}`,
          employeeId: targetReq.employeeId,
          date: targetReq.date,
          clockIn: targetReq.requestedClockIn,
          clockOut: targetReq.requestedClockOut,
          productiveHours: 8.0,
          breakHours: 1.0,
          overtimeHours: 0.0,
          totalHours: 9.0,
          method: 'manual',
          locationVerified: true,
          ipValidated: true,
          status: 'present',
          shiftId: 'SHIFT001'
        };
        setLogs(prev => [regLog, ...prev.filter(l => l.date !== regLog.date)]);
      }
    }
  };

  const getProductiveHours = () => {
    if (!clockInTime) return '--';
    try {
      const today = new Date();
      const [time, modifier] = clockInTime.split(' ');
      let [hours, minutes] = time.split(':');
      let hrs = parseInt(hours, 10);
      if (hrs === 12) hrs = 0;
      if (modifier === 'PM') hrs += 12;
      
      const clockInD = new Date(today.getFullYear(), today.getMonth(), today.getDate(), hrs, parseInt(minutes, 10), 0);
      
      let endD = new Date(); // now
      if (clockOutTime) {
        const [outTime, outModifier] = clockOutTime.split(' ');
        let [outHours, outMinutes] = outTime.split(':');
        let outHrs = parseInt(outHours, 10);
        if (outHrs === 12) outHrs = 0;
        if (outModifier === 'PM') outHrs += 12;
        endD = new Date(today.getFullYear(), today.getMonth(), today.getDate(), outHrs, parseInt(outMinutes, 10), 0);
      }
      
      const diffMs = endD.getTime() - clockInD.getTime();
      const diffHrs = diffMs / (1000 * 60 * 60);
      return Math.max(0, diffHrs).toFixed(1) + 'h';
    } catch {
      return '--';
    }
  };

  return (
    <div className="p-4 flex flex-col gap-4">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Attendance</h1>
        <p className="text-slate-500 text-sm">Track shifts, geofenced clock-ins, and requests.</p>
      </div>

      {role === 'employee' ? (
        <>
          {/* Employee Clock In/Out Screen */}
          <Card className="shadow-sm border-slate-100 overflow-hidden">
            <CardHeader className="bg-slate-50/50 pb-4 border-b border-slate-100">
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle className="text-sm font-semibold text-slate-800">Geofenced Shifts</CardTitle>
                  <CardDescription className="text-xs">Shift: 09:00 AM - 06:00 PM</CardDescription>
                </div>
                <Badge variant={isClockedIn ? 'default' : 'secondary'} className={isClockedIn ? 'bg-teal-500 hover:bg-teal-600' : 'bg-slate-200 text-slate-600 hover:bg-slate-200'}>
                  {isClockedIn ? 'Active Duty' : 'Off Duty'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-6 flex flex-col items-center justify-center gap-6">
              {/* Digital Clock */}
              <div className="text-center">
                <p className="text-3xl font-extrabold text-slate-800 tracking-tight tabular-nums">{currentTime}</p>
                <p className="text-xs text-slate-500 mt-1 font-medium">{currentDate}</p>
              </div>

              {cameraActive ? (
                /* Selfie Camera Simulation Panel */
                <div className="w-full max-w-[280px] bg-slate-900 rounded-2xl p-4 flex flex-col items-center justify-center gap-4 text-white shadow-lg relative border-4 border-slate-800">
                  <div className="w-40 h-40 rounded-full border-4 border-dashed border-teal-400 flex items-center justify-center relative overflow-hidden bg-slate-800">
                    {capturedPhoto ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={capturedPhoto} alt="Selfie" className="w-full h-full object-cover" />
                    ) : (
                      <Camera className="h-10 w-10 text-teal-400 animate-pulse" />
                    )}
                  </div>
                  <div className="text-center px-2">
                    <p className="text-xs font-semibold">Verification System</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">Please fit your face inside the circle tracker.</p>
                  </div>
                  <div className="flex gap-2 w-full mt-2">
                    {!capturedPhoto ? (
                      <Button onClick={capturePhoto} className="flex-1 bg-teal-500 hover:bg-teal-600 text-xs h-9">
                        Capture Photo
                      </Button>
                    ) : (
                      <>
                        <Button onClick={() => setCapturedPhoto(null)} variant="outline" className="flex-1 border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs h-9 text-white">
                          Retake
                        </Button>
                        <Button onClick={performClockIn} className="flex-1 bg-teal-500 hover:bg-teal-600 text-xs h-9">
                          Confirm Checkin
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              ) : (
                /* Clock In Button Group */
                <div className="flex flex-col items-center gap-4 w-full">
                  <div className="relative">
                    <Button 
                      onClick={isClockedIn ? handleClockOut : startClockInProcess}
                      className={`h-36 w-36 rounded-full border-8 font-bold text-lg flex flex-col items-center justify-center gap-1 shadow-md transition-all duration-300 ${
                        isClockedIn 
                          ? 'bg-rose-50 border-rose-100 hover:bg-rose-100/50 text-rose-600 hover:border-rose-200' 
                          : 'bg-teal-50 border-teal-100 hover:bg-teal-100/50 text-teal-700 hover:border-teal-200'
                      }`}
                    >
                      <Clock className="h-6 w-6 mb-1" />
                      <span>{isClockedIn ? 'Clock Out' : 'Clock In'}</span>
                    </Button>
                  </div>

                  {/* Verification Status list */}
                  <div className="flex gap-3 text-xs w-full max-w-[320px] justify-center mt-2 border-t pt-4">
                    <div className="flex items-center gap-1 text-slate-600 font-medium">
                      <MapPin className="h-4 w-4 text-teal-600" />
                      <span>HQ Geofence Verified</span>
                    </div>
                    <div className="flex items-center gap-1 text-slate-600 font-medium">
                      <ShieldCheck className="h-4 w-4 text-teal-600" />
                      <span>IP Verified</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Method Selector */}
              {!cameraActive && (
                <div className="w-full border-t border-slate-100 pt-4">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                    Check-in Verification Method
                  </label>
                  <Select value={clockMethod} onValueChange={(val: any) => setClockMethod(val)} disabled={isClockedIn}>
                    <SelectTrigger className="w-full text-xs">
                      <SelectValue placeholder="Select Method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="selfie" className="text-xs">Selfie Biometrics Match</SelectItem>
                      <SelectItem value="ip" className="text-xs">Corporate Office IP Range</SelectItem>
                      <SelectItem value="biometric" className="text-xs">Fingerprint Device</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Today's Log Card */}
          <div className="grid grid-cols-3 gap-3">
            <Card className="shadow-sm border-slate-100 text-center">
              <CardContent className="p-3">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Clock In</p>
                <p className="text-sm font-bold text-slate-800 mt-1">{clockInTime || '--'}</p>
              </CardContent>
            </Card>
            <Card className="shadow-sm border-slate-100 text-center">
              <CardContent className="p-3">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Clock Out</p>
                <p className="text-sm font-bold text-slate-800 mt-1">{clockOutTime || '--'}</p>
              </CardContent>
            </Card>
            <Card className="shadow-sm border-slate-100 text-center">
              <CardContent className="p-3">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Productive</p>
                <p className="text-sm font-bold text-slate-800 mt-1">{getProductiveHours()}</p>
              </CardContent>
            </Card>
          </div>

          {/* Attendance History Section */}
          <Card className="shadow-sm border-slate-100">
            <CardHeader className="flex flex-row items-center justify-between pb-3 border-b">
              <div>
                <CardTitle className="text-sm font-bold">Attendance Log</CardTitle>
                <CardDescription className="text-[10px]">Your check-ins for the current period</CardDescription>
              </div>
              
              {/* Regularization Dialog */}
              <Dialog open={isRegModalOpen} onOpenChange={setIsRegModalOpen}>
                <DialogTrigger render={<Button variant="outline" size="sm" className="text-xs h-8 border-slate-200" />}>
                  Fix Missing
                </DialogTrigger>
                <DialogContent className="max-w-md w-[92%] rounded-[24px] border-white/40 bg-white/80 backdrop-blur-2xl shadow-2xl p-6 sm:p-8">
                  <DialogHeader className="mb-2">
                    <DialogTitle className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
                      <RefreshCw className="h-5 w-5 text-indigo-600" />
                      Attendance Regularization
                    </DialogTitle>
                    <DialogDescription className="text-slate-500 text-sm">
                      Submit missing check-in logs for approval.
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={submitRegularization} className="flex flex-col gap-5 mt-2">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">Date</label>
                      <Input type="date" value={regDate} onChange={e => setRegDate(e.target.value)} required className="text-sm h-11 bg-white/60 border-slate-200 focus-visible:ring-indigo-500/30 focus-visible:border-indigo-500 transition-all rounded-xl shadow-sm px-3" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">Clock In</label>
                        <Input type="time" value={regClockIn} onChange={e => setRegClockIn(e.target.value)} required className="text-sm h-11 bg-white/60 border-slate-200 focus-visible:ring-indigo-500/30 focus-visible:border-indigo-500 transition-all rounded-xl shadow-sm px-3" />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">Clock Out</label>
                        <Input type="time" value={regClockOut} onChange={e => setRegClockOut(e.target.value)} required className="text-sm h-11 bg-white/60 border-slate-200 focus-visible:ring-indigo-500/30 focus-visible:border-indigo-500 transition-all rounded-xl shadow-sm px-3" />
                      </div>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">Reason</label>
                      <Textarea value={regReason} onChange={e => setRegReason(e.target.value)} required placeholder="Provide reason for adjustment" className="text-sm min-h-[100px] bg-white/60 border-slate-200 focus-visible:ring-indigo-500/30 focus-visible:border-indigo-500 transition-all rounded-xl shadow-sm resize-none" />
                    </div>
                    <div className="flex gap-3 mt-2 w-full">
                      <Button type="button" variant="outline" onClick={() => setIsRegModalOpen(false)} className="flex-1 text-sm font-semibold h-11 rounded-xl shadow-sm transition-all active:scale-[0.98]">
                        Cancel
                      </Button>
                      <Button type="submit" className="flex-1 text-sm font-semibold h-11 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white rounded-xl shadow-md transition-all active:scale-[0.98]">
                        Submit Claim
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent className="p-0">
              <div className="flex flex-col divider-y divide-slate-100">
                {logs.map((log) => (
                  <div key={log.id} className="p-3.5 flex items-center justify-between border-b last:border-b-0">
                    <div className="flex flex-col gap-0.5">
                      <p className="text-xs font-bold text-slate-800">
                        {new Date(log.date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                      <p className="text-[10px] text-slate-500 font-medium">
                        {log.clockIn} - {log.clockOut || 'Active'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="capitalize text-[10px] text-slate-500 font-medium">
                        {log.method}
                      </Badge>
                      <Badge variant={log.status === 'present' ? 'default' : 'destructive'} className={`text-[10px] uppercase font-bold tracking-wider ${log.status === 'present' ? 'bg-teal-500' : ''}`}>
                        {log.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      ) : (
        <>
          {/* Manager / HR / Admin Attendance Overview panel */}
          <Card className="shadow-sm border-slate-100">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Active Shifts Summary</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <p className="text-2xl font-bold text-slate-800">
                  {teamAttendance.filter(m => m.status === 'Present').length} / {teamAttendance.length}
                </p>
                <p className="text-xs text-slate-500 font-medium">Employees Clocked In</p>
              </div>
              <div className="flex flex-col gap-1">
                <p className="text-2xl font-bold text-slate-800">
                  {teamAttendance.filter(m => m.status === 'Absent').length}
                </p>
                <p className="text-xs text-slate-500 font-medium">Not Present Today</p>
              </div>
            </CardContent>
          </Card>

          {/* Pending Requests Approvals */}
          <Card className="shadow-sm border-slate-100">
            <CardHeader className="pb-3 border-b">
              <CardTitle className="text-sm font-bold">Pending Adjustments</CardTitle>
              <CardDescription className="text-xs">Regularization requests from employees</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {pendingRequests.filter(r => r.status === 'pending').length === 0 ? (
                <div className="p-6 text-center text-slate-400 text-xs font-medium">
                  No adjustments require action.
                </div>
              ) : (
                <div className="flex flex-col divide-y divide-slate-100">
                  {pendingRequests.filter(r => r.status === 'pending').map((req) => (
                    <div key={req.id} className="p-4 flex flex-col gap-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-xs font-bold text-slate-800">{req.employeeName}</p>
                          <p className="text-[10px] text-slate-500 mt-0.5">
                            Date: {new Date(req.date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                          </p>
                        </div>
                        <p className="text-[10px] text-slate-600 font-semibold bg-slate-100 px-2 py-0.5 rounded-full">
                          {req.requestedClockIn} - {req.requestedClockOut}
                        </p>
                      </div>
                      <p className="text-xs text-slate-600 bg-slate-50 p-2 rounded border border-slate-100 italic">
                        &quot;{req.reason}&quot;
                      </p>
                      <div className="flex gap-2 justify-end mt-1">
                        <Button 
                          onClick={() => handleRequestDecision(req.id, 'rejected')} 
                          variant="ghost" 
                          size="sm" 
                          className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 text-xs h-8 px-3"
                        >
                          Reject
                        </Button>
                        <Button 
                          onClick={() => handleRequestDecision(req.id, 'approved')} 
                          size="sm" 
                          className="bg-teal-600 hover:bg-teal-700 text-white text-xs h-8 px-3"
                        >
                          Approve
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Active Employees Attendance Status List — Real-time from DB */}
          <Card className="shadow-sm border-slate-100">
            <CardHeader className="pb-3 border-b">
              <CardTitle className="text-sm font-bold">Team Log Status</CardTitle>
              <p className="text-[10px] text-slate-400 font-medium mt-0.5">Live attendance for today</p>
            </CardHeader>
            <CardContent className="p-0">
              {teamAttendance.length === 0 ? (
                <div className="p-6 text-center text-slate-400 text-xs font-medium">Loading team data...</div>
              ) : (
                <div className="flex flex-col divide-y divide-slate-100">
                  {teamAttendance.map((member: any) => {
                    const initials = member.name.split(' ').map((n: string) => n[0]).join('').toUpperCase();
                    const statusColor = member.status === 'Present' ? 'bg-teal-500' : member.status === 'On Leave' ? 'bg-amber-500' : 'bg-slate-300';
                    const badgeClass = member.status === 'Present' ? 'bg-teal-500 text-white hover:bg-teal-500' : member.status === 'On Leave' ? 'bg-amber-500 text-white hover:bg-amber-500' : '';
                    return (
                      <div key={member.id} className="p-3.5 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`h-8 w-8 rounded-full overflow-hidden flex items-center justify-center font-bold text-xs text-white border border-slate-300 ${statusColor}`}>
                            {initials}
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-800">{member.name}</p>
                            <p className="text-[10px] text-slate-500 font-medium">
                              {member.status === 'Present'
                                ? `Clocked in at ${member.clockInTime}${member.clockOutTime ? ` · Out: ${member.clockOutTime}` : ''}`
                                : member.status === 'On Leave' ? 'On approved leave today' : 'Not clocked in'}
                            </p>
                          </div>
                        </div>
                        <Badge className={`text-[10px] uppercase font-bold ${badgeClass}`} variant={member.status === 'Absent' ? 'outline' : 'default'}>
                          {member.status}
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
