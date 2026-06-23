'use client';
import { useRole } from '@/context/RoleContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Clock, Calendar, CheckCircle, Users } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  const { role } = useRole();

  return (
    <div className="p-4 flex flex-col gap-4">
      <div className="mb-2">
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
          Good Morning
        </h1>
        <p className="text-slate-500 text-sm">Here's what's happening today.</p>
      </div>

      {role === 'employee' && (
        <>
          <Card className="bg-teal-600 text-white border-none">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-teal-100 text-sm font-medium">Current Status</p>
                <p className="text-xl font-bold mt-1 tracking-tight">Not Clocked In</p>
              </div>
              <Link href="/attendance" className={cn(buttonVariants({ variant: 'secondary' }), "bg-white text-teal-700 hover:bg-teal-50 shadow-sm")}>
                Clock In
              </Link>
            </CardContent>
          </Card>
          
          <div className="grid grid-cols-2 gap-4">
            <Card className="shadow-sm border-slate-100">
              <CardContent className="p-4 flex flex-col items-center justify-center text-center gap-2">
                <div className="bg-orange-100 p-2.5 rounded-full">
                  <Calendar className="h-6 w-6 text-orange-600" />
                </div>
                <div>
                  <p className="text-xl font-bold text-slate-800">12 Days</p>
                  <p className="text-xs text-slate-500 font-medium">Leave Balance</p>
                </div>
              </CardContent>
            </Card>
            <Card className="shadow-sm border-slate-100">
              <CardContent className="p-4 flex flex-col items-center justify-center text-center gap-2">
                <div className="bg-blue-100 p-2.5 rounded-full">
                  <CheckCircle className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-xl font-bold text-slate-800">3 Tasks</p>
                  <p className="text-xs text-slate-500 font-medium">Pending</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}

      {role === 'manager' && (
        <Card className="shadow-sm border-slate-100">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Team Overview</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
             <div className="flex flex-col">
               <span className="text-2xl font-bold text-slate-800">12</span>
               <span className="text-xs text-slate-500 font-medium">Present Today</span>
             </div>
             <div className="flex flex-col">
               <span className="text-2xl font-bold text-slate-800">3</span>
               <span className="text-xs text-slate-500 font-medium">Pending Approvals</span>
             </div>
          </CardContent>
        </Card>
      )}

      {(role === 'hr' || role === 'admin') && (
        <Card className="shadow-sm border-slate-100">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Company Pulse</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
             <div className="flex flex-col">
               <span className="text-2xl font-bold text-slate-800">142</span>
               <span className="text-xs text-slate-500 font-medium">Total Employees</span>
             </div>
             <div className="flex flex-col">
               <span className="text-2xl font-bold text-slate-800">5</span>
               <span className="text-xs text-slate-500 font-medium">Open Positions</span>
             </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
