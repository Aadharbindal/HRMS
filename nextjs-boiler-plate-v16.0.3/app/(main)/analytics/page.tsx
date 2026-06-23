'use client';

import { mockAnalytics } from '../../../lib/mock-data/analytics';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../../components/ui/card';
import { useRole } from '../../../context/RoleContext';
import { BarChart3, Users, TrendingDown, Clock, Activity, Download } from 'lucide-react';
import { Button } from '../../../components/ui/button';

export default function AnalyticsPage() {
  const { role } = useRole();

  if (role === 'employee') {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center h-[70vh]">
        <Activity className="h-12 w-12 text-slate-300 mb-4" />
        <h2 className="text-lg font-semibold text-slate-700">Access Denied</h2>
        <p className="text-sm text-slate-500 max-w-[250px] mt-2">
          You do not have permission to view company analytics. Please contact HR if you need specific reports.
        </p>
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

      <div className="grid grid-cols-2 gap-3 mt-2">
        <Card className="border-slate-200">
          <CardContent className="p-4 flex flex-col items-center justify-center text-center">
            <Users className="h-5 w-5 text-blue-500 mb-2" />
            <p className="text-2xl font-bold text-slate-800">{mockAnalytics.headcount.total}</p>
            <p className="text-[10px] text-slate-500 uppercase tracking-wider mt-1">Total Employees</p>
            <span className="text-[10px] font-medium text-green-600 bg-green-50 px-1.5 rounded mt-2">{mockAnalytics.headcount.growth} YTD</span>
          </CardContent>
        </Card>

        <Card className="border-slate-200">
          <CardContent className="p-4 flex flex-col items-center justify-center text-center">
            <TrendingDown className="h-5 w-5 text-indigo-500 mb-2" />
            <p className="text-2xl font-bold text-slate-800">{mockAnalytics.attrition.rate}</p>
            <p className="text-[10px] text-slate-500 uppercase tracking-wider mt-1">Attrition Rate</p>
            <span className="text-[10px] font-medium text-green-600 bg-green-50 px-1.5 rounded mt-2">{mockAnalytics.attrition.trend} MoM</span>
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
          {mockAnalytics.headcount.byDepartment.map((dept) => (
            <div key={dept.name} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700">{dept.name}</span>
                <span className="text-slate-500">{dept.count} ({Math.round((dept.count / mockAnalytics.headcount.total) * 100)}%)</span>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className="h-full rounded-full" 
                  style={{ width: `${(dept.count / mockAnalytics.headcount.total) * 100}%`, backgroundColor: dept.color }} 
                />
              </div>
            </div>
          ))}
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
              <p className="text-xl font-bold text-green-700">{mockAnalytics.attendance.today.present}</p>
              <p className="text-[10px] text-green-600 uppercase tracking-wider mt-0.5">Present</p>
            </div>
            <div className="flex-1 bg-rose-50 rounded-lg p-3 border border-rose-100 text-center">
              <p className="text-xl font-bold text-rose-700">{mockAnalytics.attendance.today.absent}</p>
              <p className="text-[10px] text-rose-600 uppercase tracking-wider mt-0.5">Absent</p>
            </div>
            <div className="flex-1 bg-amber-50 rounded-lg p-3 border border-amber-100 text-center">
              <p className="text-xl font-bold text-amber-700">{mockAnalytics.attendance.today.onLeave}</p>
              <p className="text-[10px] text-amber-600 uppercase tracking-wider mt-0.5">Leave</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
