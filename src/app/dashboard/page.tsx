'use client';

import { useEffect, useState } from 'react';
import { ShoppingBag, DollarSign, Coffee, TrendingUp } from 'lucide-react';

interface DashboardStats {
  todayOrders: number;
  todayRevenue: number;
  totalProducts: number;
  totalCategories: number;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    todayOrders: 0,
    todayRevenue: 0,
    totalProducts: 0,
    totalCategories: 0,
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/stats');
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch {
      // Stats endpoint might not exist yet
    }
  };

  const cards = [
    {
      label: "Today's Orders",
      value: stats.todayOrders,
      icon: ShoppingBag,
      color: 'text-primary',
      bg: 'bg-primary/15',
      border: 'border-primary/20',
    },
    {
      label: "Today's Revenue",
      value: `$${stats.todayRevenue.toFixed(2)}`,
      icon: DollarSign,
      color: 'text-success',
      bg: 'bg-success/15',
      border: 'border-success/20',
    },
    {
      label: 'Total Products',
      value: stats.totalProducts,
      icon: Coffee,
      color: 'text-accent',
      bg: 'bg-accent/15',
      border: 'border-accent/20',
    },
    {
      label: 'Categories',
      value: stats.totalCategories,
      icon: TrendingUp,
      color: 'text-blue-400',
      bg: 'bg-blue-400/15',
      border: 'border-blue-400/20',
    },
  ];

  return (
    <div>
      <div className='mb-8'>
        <h1 className='text-2xl font-bold mb-1'>Dashboard</h1>
        <p className='text-muted'>Overview of your cafe&apos;s performance</p>
      </div>

      {/* Stats Grid */}
      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8'>
        {cards.map((card) => (
          <div key={card.label} className={`glass rounded-2xl p-5 border ${card.border} hover:scale-[1.02] cursor-default`}>
            <div className='flex items-center justify-between mb-3'>
              <span className='text-sm text-muted'>{card.label}</span>
              <div className={`w-10 h-10 rounded-xl ${card.bg} flex items-center justify-center`}>
                <card.icon className={`w-5 h-5 ${card.color}`} />
              </div>
            </div>
            <p className='text-3xl font-bold'>{card.value}</p>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className='glass rounded-2xl p-6 border border-border'>
        <h3 className='text-lg font-semibold mb-4'>Quick Actions</h3>
        <div className='grid grid-cols-1 sm:grid-cols-3 gap-3'>
          <a href='/dashboard/pos' className='flex items-center gap-3 px-5 py-4 rounded-xl bg-primary/10 border border-primary/20 text-primary hover:bg-primary/20 hover:scale-[1.02] active:scale-[0.98]'>
            <ShoppingBag className='w-5 h-5' />
            <span className='font-medium'>New Order</span>
          </a>
          <a href='/dashboard/menu' className='flex items-center gap-3 px-5 py-4 rounded-xl bg-accent/10 border border-accent/20 text-accent hover:bg-accent/20 hover:scale-[1.02] active:scale-[0.98]'>
            <Coffee className='w-5 h-5' />
            <span className='font-medium'>Manage Menu</span>
          </a>
          <a href='/dashboard/orders' className='flex items-center gap-3 px-5 py-4 rounded-xl bg-success/10 border border-success/20 text-success hover:bg-success/20 hover:scale-[1.02] active:scale-[0.98]'>
            <TrendingUp className='w-5 h-5' />
            <span className='font-medium'>View Orders</span>
          </a>
        </div>
      </div>
    </div>
  );
}
