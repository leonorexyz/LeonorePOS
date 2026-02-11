'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Coffee, LayoutDashboard, ShoppingCart, UtensilsCrossed, ClipboardList } from 'lucide-react';

const navItems = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    label: 'POS Terminal',
    href: '/dashboard/pos',
    icon: ShoppingCart,
  },
  {
    label: 'Menu',
    href: '/dashboard/menu',
    icon: UtensilsCrossed,
  },
  {
    label: 'Orders',
    href: '/dashboard/orders',
    icon: ClipboardList,
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className='fixed left-0 top-0 bottom-0 w-64 bg-surface border-r border-border flex flex-col z-40'>
      {/* Logo */}
      <div className='h-16 flex items-center gap-3 px-6 border-b border-border'>
        <div className='w-9 h-9 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center'>
          <Coffee className='w-5 h-5 text-primary' />
        </div>
        <span className='text-lg font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent'>LeonorePOS</span>
      </div>

      {/* Navigation */}
      <nav className='flex-1 px-3 py-4 space-y-1'>
        {navItems.map((item) => {
          const isActive = item.href === '/dashboard' ? pathname === '/dashboard' : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${isActive ? 'bg-primary/15 text-primary border border-primary/20' : 'text-muted hover:bg-surface-hover hover:text-foreground'}`}>
              <item.icon className={`w-5 h-5 ${isActive ? 'text-primary' : ''}`} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className='px-4 py-4 border-t border-border'>
        <p className='text-xs text-muted/60 text-center'>LeonorePOS v1.0</p>
      </div>
    </aside>
  );
}
