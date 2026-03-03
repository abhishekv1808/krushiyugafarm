'use client';

import { usePathname } from 'next/navigation';

const pageTitles: Record<string, { title: string; subtitle: string }> = {
  '/dashboard': { title: 'Dashboard', subtitle: 'Overview of your farm business' },
  '/products': { title: 'Products', subtitle: 'Manage your product catalog' },
  '/orders': { title: 'Orders', subtitle: 'Track and manage customer orders' },
  '/inventory': { title: 'Inventory', subtitle: 'Track deliveries and stock movement' },
  '/notifications': { title: 'Notifications', subtitle: 'Send push notifications to customers' },
  '/settings': { title: 'Settings', subtitle: 'Manage store configuration' },
};

export default function Topbar() {
  const pathname = usePathname();
  const page = Object.entries(pageTitles).find(([key]) => pathname.startsWith(key));
  const title = page ? page[1].title : 'Dashboard';
  const subtitle = page ? page[1].subtitle : '';

  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-8 ml-0 md:ml-64 sticky top-0 z-40">
      <div>
        <h2 className="text-lg font-bold text-gray-800">{title}</h2>
        {subtitle && <p className="text-xs text-gray-400 -mt-0.5">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-4">
        <span className="text-xs text-gray-400 hidden sm:block">{today}</span>
        <div className="h-6 w-px bg-gray-200 hidden sm:block" />
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold text-white" style={{ background: '#2e7d32' }}>
            A
          </div>
          <span className="text-sm font-semibold text-gray-700 hidden sm:block">Admin</span>
        </div>
      </div>
    </header>
  );
}
