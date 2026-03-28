'use client';

import { usePathname, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Separator } from '@/components/ui/separator';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Calendar, LogOut, User } from 'lucide-react';

const pageTitles: Record<string, { title: string; subtitle: string }> = {
  '/admin/dashboard':     { title: 'Dashboard',     subtitle: 'Overview of your farm business' },
  '/admin/products':      { title: 'Products',      subtitle: 'Manage your product catalog' },
  '/admin/orders':        { title: 'Orders',        subtitle: 'Track and manage customer orders' },
  '/admin/inventory':     { title: 'Inventory',     subtitle: 'Track deliveries and stock movement' },
  '/admin/notifications': { title: 'Notifications', subtitle: 'Send push notifications to customers' },
  '/admin/settings':      { title: 'Settings',      subtitle: 'Manage store configuration' },
};

export default function Topbar() {
  const pathname = usePathname();
  const router = useRouter();
  const page = Object.entries(pageTitles).find(([key]) => pathname.startsWith(key));
  const title = page ? page[1].title : 'Dashboard';
  const subtitle = page ? page[1].subtitle : '';

  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    router.push('/admin/login');
  };

  return (
    <header className="bg-white border-b border-gray-200/80 h-16 flex items-center justify-between px-6 md:px-8 ml-0 md:ml-64 sticky top-0 z-40 backdrop-blur-sm bg-white/95">
      <div>
        <h2 className="text-lg font-bold text-gray-900 font-heading">{title}</h2>
        {subtitle && <p className="text-xs text-gray-400 -mt-0.5">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-2">
        {/* Date */}
        <div className="hidden sm:flex items-center gap-1.5 text-xs text-gray-400 bg-gray-50 rounded-lg px-3 py-1.5">
          <Calendar className="w-3.5 h-3.5" />
          {today}
        </div>

        <Separator orientation="vertical" className="h-6 hidden sm:block" />

        {/* User Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="flex items-center gap-2.5 hover:bg-gray-50 px-2">
              <div className="h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold text-white bg-[#2e7d32] shadow-sm">
                A
              </div>
              <span className="text-sm font-semibold text-gray-700 hidden sm:block">Admin</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium">Admin</p>
                <p className="text-xs text-gray-500">Farm Administrator</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => router.push('/admin/settings')} className="cursor-pointer">
              <User className="mr-2 h-4 w-4" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-red-600 focus:text-red-600 focus:bg-red-50">
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
