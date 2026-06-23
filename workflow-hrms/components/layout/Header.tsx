'use client';
import { useRole } from '@/context/RoleContext';
import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export function Header() {
  const { role, setRole } = useRole();

  return (
    <header className="sticky top-0 z-50 flex h-16 w-full items-center justify-between border-b bg-white px-4 shadow-sm">
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-teal-600 text-white font-bold text-lg">
          W
        </div>
        <span className="text-lg font-bold text-slate-800 tracking-tight">WorkFlow</span>
      </div>
      
      <div className="flex items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger render={
            <Button variant="outline" size="sm" className="capitalize text-xs h-8">
              {role}
            </Button>
          } />
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setRole('employee')}>Employee</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setRole('manager')}>Manager</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setRole('hr')}>HR</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setRole('admin')}>Admin</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button variant="ghost" size="icon" className="h-8 w-8">
          <Bell className="h-5 w-5 text-slate-600" />
        </Button>
      </div>
    </header>
  );
}
