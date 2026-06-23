'use client';
import { useRole } from '@/context/RoleContext';
import { Home, Clock, Target, BookOpen, Star, Users, Calendar, Briefcase, BarChart, Megaphone } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';

export function BottomNav() {
  const { role } = useRole();
  const pathname = usePathname();

  const NAV_ITEMS = {
    employee: [
      { label: 'Home', href: '/', icon: Home },
      { label: 'Attendance', href: '/attendance', icon: Clock },
      { label: 'Onboarding', href: '/onboarding', icon: Target },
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
    <div className="fixed bottom-6 left-0 right-0 z-50 flex justify-center w-full max-w-[430px] mx-auto px-6 pointer-events-none">
      <nav className="flex h-[72px] w-full items-center justify-around bg-background/80 backdrop-blur-xl rounded-[2rem] shadow-xl border border-border/60 pointer-events-auto px-2 relative">
        {items.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className="relative flex flex-col items-center justify-center w-16 h-full gap-1 outline-none group"
            >
              {isActive && (
                <motion.div
                  layoutId="activeNavBubble"
                  className="absolute inset-0 my-auto h-12 w-12 rounded-2xl bg-secondary -z-10 shadow-glass-inner"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <motion.div
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.9 }}
                className="flex items-center justify-center w-full h-full"
              >
                <Icon 
                  className={`h-6 w-6 transition-all duration-300 ${isActive ? 'text-primary fill-primary/10' : 'text-muted-foreground group-hover:text-primary/70'}`} 
                  strokeWidth={isActive ? 2.5 : 2} 
                />
              </motion.div>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
