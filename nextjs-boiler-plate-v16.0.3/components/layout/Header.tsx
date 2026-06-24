'use client';
import { useRouter } from 'next/navigation';
import { useSession } from '@/context/SessionContext';
import { useRole } from '@/context/RoleContext';
import { Bell, LogOut, User, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CopilotButton } from '../copilot/CopilotButton';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export function Header() {
  const { role } = useRole();
  const { user, logout } = useSession();
  const router = useRouter();

  const handleSignOut = async () => {
    await logout();
    router.push('/login');
  };

  return (
    <header className="sticky top-0 z-50 flex h-16 w-full items-center justify-between bg-transparent px-6 pt-4">
      <div className="flex items-center gap-2">
        <span className="text-3xl font-extrabold text-primary tracking-tighter" style={{ fontFamily: 'var(--font-serif)' }}>Sync.</span>
      </div>
      
      <div className="flex items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger className="inline-flex items-center justify-center whitespace-nowrap rounded-md font-medium transition-colors focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 hover:bg-accent hover:text-accent-foreground capitalize text-xs h-8 px-3 text-muted-foreground hover:text-foreground outline-none">
            <User className="mr-2 h-4 w-4" />
            {user?.name || role}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48 bg-[var(--background)] border border-[var(--color-border)] shadow-md rounded-xl">
            <div className="px-2 py-1.5 text-sm font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">{user?.name || 'Guest'}</p>
                <p className="text-xs leading-none text-muted-foreground">
                  {user?.email || role}
                </p>
              </div>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => router.push('/documents')} className="cursor-pointer">
              <FileText className="mr-2 h-4 w-4" />
              <span>{role === 'employee' ? 'My Documents' : 'Document Approvals'}</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleSignOut} className="text-red-600 focus:text-red-600 cursor-pointer">
              <LogOut className="mr-2 h-4 w-4" />
              <span>Sign out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <CopilotButton />

        <Button variant="ghost" size="icon" className="h-8 w-8">
          <Bell className="h-5 w-5 text-muted-foreground hover:text-foreground transition-colors" />
        </Button>
      </div>
    </header>
  );
}
