'use client';
import { createContext, useContext, ReactNode } from 'react';
import { Role } from '@/types';
import { useSession } from './SessionContext';

interface RoleContextValue {
  role: Role;
  setRole: (role: Role) => void;
}

const RoleContext = createContext<RoleContextValue>({
  role: 'employee',
  setRole: () => {},
});

export function RoleProvider({ children }: { children: ReactNode }) {
  const { user } = useSession();
  const role = (user?.role as Role) || 'employee';

  return (
    <RoleContext.Provider value={{ role, setRole: () => {} }}>
      {children}
    </RoleContext.Provider>
  );
}

export const useRole = () => useContext(RoleContext);
