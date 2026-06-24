'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useRole } from '@/context/RoleContext';
import { fetchWithAuth } from '@/lib/auth/authService';
import { BarChart3, Users, TrendingDown, Clock, Activity, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AnalyticsPage() {
  const { role } = useRole();
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [myAttendance, setMyAttendance] = useState<any[]>([]);
  const [myAttendanceLoading, setMyAttendanceLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
        const res = await fetchWithAuth(`${baseUrl}/api/analytics`);
        if (res.ok) {
          setAnalyticsData(await res.json());
        }
      } catch (err) {
        console.error("Failed to fetch analytics data", err);
      } finally {
        setLoading(false);
      }
    };
    
    const fetchMyAttendance = async () => {
      try {
        const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
        const res = await fetchWithAuth(`${baseUrl}/api/attendance/history/0`);
        if (res.ok) {
          setMyAttendance(await res.json());
        }
      } catch (err) {
        console.error("Failed to fetch attendance history", err);
      } finally {
        setMyAttendanceLoading(false);
      }
    };

    if (role === 'employee') {
      fetchMyAttendance();
      setLoading(false);
    } else {
      fetchAnalytics();
    }
  }, [role]);

  if (role === 'employee') {
    // Compute personal stats from attendance history
    const totalDays = myAttendance.length;
    const presentDays = myAttendance.filter(r => r.status?.toLowerCase() === 'present').length;
    const absentDays = myAttendance.filter(r => r.status?.toLowerCase() === 'absent').length;
    const lateDays = myAttendance.filter(r => r.status?.toLowerCase() === 'late').length;
    const attendanceRate = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 0;
    const avgHours = totalDays > 0
      ? (myAttendance.reduce((sum, r) => {
          if (r.clockInTime && r.clockOutTime) {
            const diff = (new Date(r.clockOutTime).getTime() - new Date(r.clockInTime).getTime()) / 3600000;
            return sum + diff;
          }
          return sum;
        }, 0) / totalDays).toFixed(1)
      : 0;

    return (
      <div className="flex flex-col gap-4 p-4 max-w-[430px] mx-auto">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Analytics</h1>
          <p className="text-sm text-muted-foreground">Your personal attendance patterns.</p>
        </div>

        {myAttendanceLoading ? (
          <div className="flex flex-col gap-4 mt-2">
            <div className="h-24 bg-slate-100 rounded-xl animate-pulse"></div>
            <div className="h-48 bg-slate-100 rounded-xl animate-pulse"></div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3">
              <Card className="border-slate-200 bg-gradient-to-br from-teal-50 to-white">
                <CardContent className="p-4 flex flex-col items-center justify-center text-center">
                  <Activity className="h-5 w-5 text-teal-500 mb-2" />
                  <p className="text-2xl font-bold text-slate-800">{attendanceRate}%</p>
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider mt-1">Attendance Rate</p>
                </CardContent>
              </Card>
              <Card className="border-slate-200 bg-gradient-to-br from-indigo-50 to-white">
                <CardContent className="p-4 flex flex-col items-center justify-center text-center">
                  <Clock className="h-5 w-5 text-indigo-500 mb-2" />
                  <p className="text-2xl font-bold text-slate-800">{avgHours}h</p>
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider mt-1">Avg Daily Hours</p>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <Card className="border-slate-200">
                <CardContent className="p-3 flex flex-col items-center justify-center text-center">
                  <p className="text-xl font-bold text-teal-600">{presentDays}</p>
                  <p className="text-[10px] text-slate-400 font-medium mt-1">Present</p>
                </CardContent>
              </Card>
              <Card className="border-slate-200">
                <CardContent className="p-3 flex flex-col items-center justify-center text-center">
                  <p className="text-xl font-bold text-rose-500">{absentDays}</p>
                  <p className="text-[10px] text-slate-400 font-medium mt-1">Absent</p>
                </CardContent>
              </Card>
              <Card className="border-slate-200">
                <CardContent className="p-3 flex flex-col items-center justify-center text-center">
                  <p className="text-xl font-bold text-amber-500">{lateDays}</p>
                  <p className="text-[10px] text-slate-400 font-medium mt-1">Late</p>
                </CardContent>
              </Card>
            </div>

            <Card className="border-slate-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-bold">Recent Attendance Log</CardTitle>
                <CardDescription className="text-xs">Last {Math.min(totalDays, 10)} recorded days</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                {myAttendance.length === 0 ? (
                  <div className="p-6 text-center text-slate-400 text-xs">No attendance records found.</div>
                ) : (
                  <div className="flex flex-col divide-y divide-slate-100">
                    {myAttendance.slice(0, 10).map((record: any, i: number) => {
                      const hasOut = record.clockOutTime != null;
                      const clockIn = record.clockInTime ? new Date(record.clockInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--';
                      const clockOut = hasOut ? new Date(record.clockOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Active';
                      const date = new Date(record.date).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
                      const statusColor = record.status?.toLowerCase() === 'present' ? 'bg-teal-500' : 'bg-rose-500';
                      return (
                        <div key={i} className="px-4 py-3 flex items-center justify-between">
                          <div>
                            <p className="text-xs font-bold text-slate-800">{date}</p>
                            <p className="text-[10px] text-slate-400 font-medium mt-0.5">{clockIn} → {clockOut}</p>
                          </div>
                          <span className={`text-[9px] uppercase font-bold text-white px-2 py-0.5 rounded-full ${statusColor}`}>
                            {record.status || 'Present'}
                          </span>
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

  return (
    <div className="flex flex-col gap-4 p-4 max-w-[430px] mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
          <p className="text-sm text-muted-foreground">Company overview & metrics.</p>
        </div>
        <Button size="icon" variant="outline" className="h-8 w-8 rounded-full shadow-sm">
          <Download className="h-4 w-4 text-slate-600" />
        </Button>
      </div>

      {loading ? (
        <div className="flex flex-col gap-4 mt-2">
           <div className="h-24 bg-slate-100 rounded-xl animate-pulse"></div>
           <div className="h-48 bg-slate-100 rounded-xl animate-pulse"></div>
           <div className="h-32 bg-slate-100 rounded-xl animate-pulse"></div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 mt-2">
            <Card className="border-slate-200">
              <CardContent className="p-4 flex flex-col items-center justify-center text-center">
                <Users className="h-5 w-5 text-blue-500 mb-2" />
                <p className="text-2xl font-bold text-slate-800">{analyticsData?.headcount?.total ?? 0}</p>
                <p className="text-[10px] text-slate-500 uppercase tracking-wider mt-1">Total Employees</p>
                <span className="text-[10px] font-medium text-green-600 bg-green-50 px-1.5 rounded mt-2">{analyticsData?.headcount?.growth ?? 0} YTD</span>
              </CardContent>
            </Card>

            <Card className="border-slate-200">
              <CardContent className="p-4 flex flex-col items-center justify-center text-center">
                <TrendingDown className="h-5 w-5 text-indigo-500 mb-2" />
                <p className="text-2xl font-bold text-slate-800">{analyticsData?.attrition?.rate ?? '0%'}</p>
                <p className="text-[10px] text-slate-500 uppercase tracking-wider mt-1">Attrition Rate</p>
                <span className="text-[10px] font-medium text-green-600 bg-green-50 px-1.5 rounded mt-2">{analyticsData?.attrition?.trend ?? '0%'} MoM</span>
              </CardContent>
            </Card>
          </div>

          <Card className="border-slate-200 mt-2">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-slate-500" /> Headcount by Department
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-2 space-y-3">
              {(analyticsData?.headcount?.byDepartment ?? []).map((dept: any) => (
                <div key={dept.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">{dept.name}</span>
                    <span className="text-slate-500">{dept.count} ({analyticsData?.headcount?.total > 0 ? Math.round((dept.count / analyticsData.headcount.total) * 100) : 0}%)</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full" 
                      style={{ width: `${analyticsData?.headcount?.total > 0 ? (dept.count / analyticsData.headcount.total) * 100 : 0}%`, backgroundColor: dept.color }} 
                    />
                  </div>
                </div>
              ))}
              {(analyticsData?.headcount?.byDepartment?.length ?? 0) === 0 && (
                 <p className="text-xs text-slate-400 text-center py-2">No department data available</p>
              )}
            </CardContent>
          </Card>

          <Card className="border-slate-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Clock className="h-4 w-4 text-slate-500" /> Today's Attendance
              </CardTitle>
              <CardDescription className="text-xs">Daily summary across all locations</CardDescription>
            </CardHeader>
            <CardContent className="pt-2">
              <div className="flex gap-2">
                <div className="flex-1 bg-green-50 rounded-lg p-3 border border-green-100 text-center">
                  <p className="text-xl font-bold text-green-700">{analyticsData?.attendance?.today?.present ?? 0}</p>
                  <p className="text-[10px] text-green-600 uppercase tracking-wider mt-0.5">Present</p>
                </div>
                <div className="flex-1 bg-rose-50 rounded-lg p-3 border border-rose-100 text-center">
                  <p className="text-xl font-bold text-rose-700">{analyticsData?.attendance?.today?.absent ?? 0}</p>
                  <p className="text-[10px] text-rose-600 uppercase tracking-wider mt-0.5">Absent</p>
                </div>
                <div className="flex-1 bg-amber-50 rounded-lg p-3 border border-amber-100 text-center">
                  <p className="text-xl font-bold text-amber-700">{analyticsData?.attendance?.today?.onLeave ?? 0}</p>
                  <p className="text-[10px] text-amber-600 uppercase tracking-wider mt-0.5">Leave</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
