'use client';

import { useAuth } from '@/hooks/use-auth';
import { useSidebar } from '@/app/(dashboard)/layout';
import { Button } from '@/components/ui/button';
import { Menu, Bell, User } from 'lucide-react';

export function Header() {
  const { user } = useAuth();
  const { isCollapsed, toggleSidebar } = useSidebar();

  return (
    <div className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-x-4 border-b border-gray-200 bg-white px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8">
      {/* Mobile menu button */}
      <button 
        type="button" 
        className="p-2.5 text-gray-700 lg:hidden"
        onClick={toggleSidebar}
      >
        <span className="sr-only">Open sidebar</span>
        <Menu className="h-6 w-6" aria-hidden="true" />
      </button>

      <div className="h-6 w-px bg-gray-200 lg:hidden" aria-hidden="true" />

      <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
        <div className="relative flex flex-1"></div>
        <div className="flex items-center gap-x-4 lg:gap-x-6">
          <button type="button" className="p-2.5 text-gray-400 hover:text-gray-500">
            <span className="sr-only">View notifications</span>
            <Bell className="h-6 w-6" aria-hidden="true" />
          </button>

          <div className="hidden lg:block lg:h-6 lg:w-px lg:bg-gray-200" aria-hidden="true" />

          <div className="flex items-center gap-x-3">
            <div className="flex items-center gap-x-2">
              <User className="h-8 w-8 rounded-full bg-gray-100 p-1" />
              <div className="hidden lg:block">
                <p className="text-sm font-semibold text-gray-900">{user?.name}</p>
                <p className="text-xs text-gray-500">
                  {user?.role === 0 ? 'Admin' : 'Salesperson'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
