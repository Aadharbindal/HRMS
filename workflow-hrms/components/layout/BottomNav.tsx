'use client';
import { useRole } from '@/context/RoleContext';
import { Home, Clock, Target, BookOpen, Star, Users, Calendar, Briefcase, BarChart, Megaphone } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function BottomNav() {
  const { role } = useRole();
  const pathname = usePathname();

  const NAV_ITEMS = {
    employee: [
      { label: 'Home', href: '/', icon: Home },
      { label: 'Attendance', href: '/attendance', icon: Clock },
      { label: 'Performance', href: '/performance', icon: Target },
      { label: 'Training', href: '/training', icon: BookOpen },
      { label: 'Contributions', href: '/contributions', icon: Star },
    ],
    manager: [
      { label: 'Home', href: '/', icon: Home },
      { label: 'Team', href: '/team', icon: Users },
      { label: 'Leave', href: '/leave', icon: Calendar },
      { label: 'Performance', href: '/performance', icon: Target },
      { label: 'Training', href: '/training', icon: BookOpen },
    ],
    hr: [
      { label: 'Home', href: '/', icon: Home },
      { label: 'Recruitment', href: '/recruitment', icon: Briefcase },
      { label: 'Analytics', href: '/analytics', icon: BarChart },
      { label: 'Training', href: '/training', icon: BookOpen },
      { label: 'Announcements', href: '/announcements', icon: Megaphone },
    ],
    admin: [
      { label: 'Home', href: '/', icon: Home },
      { label: 'Analytics', href: '/analytics', icon: BarChart },
      { label: 'Team', href: '/team', icon: Users },
      { label: 'Training', href: '/training', icon: BookOpen },
      { label: 'Announcements', href: '/announcements', icon: Megaphone },
    ],
  };

  const items = NAV_ITEMS[role] || NAV_ITEMS.employee;

  return (
    <nav className="fixed bottom-0 z-50 flex h-16 w-full max-w-[430px] border-t bg-white pb-safe shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
      {items.map((item) => {
        const isActive = pathname === item.href;
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-1 flex-col items-center justify-center gap-1 transition-colors ${isActive ? 'text-teal-600' : 'text-slate-500 hover:text-slate-800'}`}
          >
            <Icon className={`h-5 w-5 ${isActive ? 'fill-teal-50 stroke-teal-600' : 'stroke-slate-500'}`} />
            <span className="text-[10px] font-medium">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
