'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Warehouse,
  Bell,
  Settings,
  LogOut,
  ChevronLeft,
  Leaf,
} from 'lucide-react';
import { useState } from 'react';

const navItems = [
  { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
  { name: 'Products', href: '/admin/products', icon: Package },
  { name: 'Orders', href: '/admin/orders', icon: ShoppingCart },
  { name: 'Inventory', href: '/admin/inventory', icon: Warehouse },
  { name: 'Notifications', href: '/admin/notifications', icon: Bell },
  { name: 'Settings', href: '/admin/settings', icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    router.push('/admin/login');
  };

  return (
    <TooltipProvider delayDuration={0}>
      <aside
        className={cn(
          'hidden md:flex flex-col h-screen fixed left-0 top-0 z-50 transition-all duration-300 border-r border-white/[0.06]',
          collapsed ? 'w-[68px]' : 'w-64'
        )}
        style={{ background: '#1a3a2a' }}
      >
        {/* Logo */}
        <div className={cn('h-16 flex items-center border-b border-white/[0.06]', collapsed ? 'px-4 justify-center' : 'px-5')}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-[#2e7d32] shadow-lg shadow-[#2e7d32]/20">
              <Leaf className="w-5 h-5 text-white" />
            </div>
            {!collapsed && (
              <div className="overflow-hidden">
                <span className="text-white font-bold text-sm tracking-wide block">KRUSHIYUGA</span>
                <span className="text-[10px] tracking-wider text-white/40 block">FARM ADMIN</span>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <ScrollArea className="flex-1 py-4">
          <div className={cn('space-y-1', collapsed ? 'px-2' : 'px-3')}>
            {!collapsed && (
              <p className="px-3 pt-1 pb-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-white/30">
                Menu
              </p>
            )}
            {navItems.map((item) => {
              const isActive = pathname.startsWith(item.href);
              const Icon = item.icon;

              const linkContent = (
                <Link
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 rounded-lg text-sm font-medium transition-all duration-200 group',
                    collapsed ? 'w-10 h-10 justify-center' : 'px-3 py-2.5',
                    isActive
                      ? 'bg-[#2e7d32] text-white shadow-md shadow-[#2e7d32]/25'
                      : 'text-white/50 hover:text-white/80 hover:bg-white/[0.06]'
                  )}
                >
                  <Icon className={cn('shrink-0', collapsed ? 'w-5 h-5' : 'w-[18px] h-[18px]')} />
                  {!collapsed && <span>{item.name}</span>}
                </Link>
              );

              if (collapsed) {
                return (
                  <Tooltip key={item.name}>
                    <TooltipTrigger asChild>
                      {linkContent}
                    </TooltipTrigger>
                    <TooltipContent side="right" className="font-medium">
                      {item.name}
                    </TooltipContent>
                  </Tooltip>
                );
              }

              return <div key={item.name}>{linkContent}</div>;
            })}
          </div>
        </ScrollArea>

        {/* Footer */}
        <div className={cn('border-t border-white/[0.06]', collapsed ? 'p-2' : 'p-3')}>
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={() => setCollapsed(!collapsed)}
                className={cn(
                  'flex items-center gap-3 rounded-lg text-sm font-medium transition-all duration-200 text-white/40 hover:text-white/70 hover:bg-white/[0.06] mb-1',
                  collapsed ? 'w-10 h-10 justify-center' : 'px-3 py-2.5 w-full'
                )}
              >
                <ChevronLeft className={cn('w-[18px] h-[18px] transition-transform duration-300', collapsed && 'rotate-180')} />
                {!collapsed && <span>Collapse</span>}
              </button>
            </TooltipTrigger>
            {collapsed && (
              <TooltipContent side="right" className="font-medium">
                Expand
              </TooltipContent>
            )}
          </Tooltip>

          <Separator className="bg-white/[0.06] my-1" />

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={handleLogout}
                className={cn(
                  'flex items-center gap-3 rounded-lg text-sm font-medium transition-all duration-200 text-white/40 hover:text-red-300 hover:bg-red-500/10',
                  collapsed ? 'w-10 h-10 justify-center' : 'px-3 py-2.5 w-full'
                )}
              >
                <LogOut className="w-[18px] h-[18px]" />
                {!collapsed && <span>Logout</span>}
              </button>
            </TooltipTrigger>
            {collapsed && (
              <TooltipContent side="right" className="font-medium">
                Logout
              </TooltipContent>
            )}
          </Tooltip>
        </div>
      </aside>
    </TooltipProvider>
  );
}
