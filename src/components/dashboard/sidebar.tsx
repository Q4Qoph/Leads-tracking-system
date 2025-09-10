'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth';
import { useSidebar } from '@/app/(dashboard)/layout';
import { Role } from '@/lib/types';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Users,
  Target,
  BarChart3,
  Plus,
  Kanban,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

const adminNavigation = [
  { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { name: 'Users', href: '/admin/users', icon: Users },
  { name: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
  { name: 'Settings', href: '/admin/settings', icon: Settings },
];

const salesNavigation = [
  { name: 'Dashboard', href: '/sales', icon: LayoutDashboard },
  { name: 'Leads', href: '/sales/leads', icon: Target },
  { name: 'Kanban Board', href: '/sales/kanban', icon: Kanban },
  { name: 'Add Lead', href: '/sales/leads/new', icon: Plus },
  { name: 'Facebook', href: '/sales/facebook', icon: Users },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { isCollapsed, toggleSidebar } = useSidebar();
  
  const navigation = user?.role === Role.Admin ? adminNavigation : salesNavigation;

  return (
    <>
      {/* Mobile backdrop */}
      {!isCollapsed && (
        <div className="fixed inset-0 z-40 lg:hidden" onClick={toggleSidebar} />
      )}
      
      {/* Sidebar */}
      <div className={cn(
        "fixed inset-y-0 left-0 z-50 flex flex-col transition-all duration-300 ease-in-out bg-white border-r border-gray-200 shadow-lg",
        isCollapsed ? "w-16" : "w-64"
      )}>
        {/* Header */}
        <div className={cn(
          "flex items-center justify-between h-16 px-4 border-b border-gray-200",
          isCollapsed && "px-2"
        )}>
          {!isCollapsed && (
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-white font-bold">L</span>
              </div>
              <span className="text-xl font-bold text-gray-900">Lead Tracker</span>
            </div>
          )}
          
          {isCollapsed && (
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center mx-auto">
              <span className="text-white font-bold">L</span>
            </div>
          )}
          
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleSidebar}
            className={cn(
              "p-1.5 h-8 w-8",
              isCollapsed && "mx-auto mt-2"
            )}
          >
            {isCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </Button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 flex flex-col py-4">
          <ul className="flex-1 px-2 space-y-1">
            {navigation.map((item) => (
              <li key={item.name}>
                <Link
                  href={item.href}
                  className={cn(
                    "group flex items-center rounded-md text-sm font-medium transition-colors",
                    pathname === item.href
                      ? 'bg-primary text-white'
                      : 'text-gray-700 hover:text-primary hover:bg-gray-50',
                    isCollapsed ? "p-2 justify-center" : "px-2 py-2"
                  )}
                  title={isCollapsed ? item.name : undefined}
                >
                  <item.icon 
                    className={cn(
                      "shrink-0",
                      isCollapsed ? "h-5 w-5" : "h-5 w-5 mr-3"
                    )} 
                    aria-hidden="true" 
                  />
                  {!isCollapsed && (
                    <span className="truncate">{item.name}</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
          
          {/* User section */}
          <div className="px-2">
            {!isCollapsed && (
              <div className="mb-3 px-2 py-2 bg-gray-50 rounded-lg">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {user?.name}
                </p>
                <p className="text-xs text-gray-500">
                  {user?.role === Role.Admin ? 'Admin' : 'Salesperson'}
                </p>
              </div>
            )}
            
            <button
              onClick={logout}
              className={cn(
                "group flex items-center rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-primary w-full transition-colors",
                isCollapsed ? "p-2 justify-center" : "px-2 py-2"
              )}
              title={isCollapsed ? "Sign out" : undefined}
            >
              <LogOut 
                className={cn(
                  "shrink-0",
                  isCollapsed ? "h-5 w-5" : "h-5 w-5 mr-3"
                )} 
                aria-hidden="true" 
              />
              {!isCollapsed && "Sign out"}
            </button>
          </div>
        </nav>
      </div>
    </>
  );
}