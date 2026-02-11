import Link from 'next/link';
import { Coffee, ArrowRight, ShoppingBag, BarChart3, Zap } from 'lucide-react';

export default function HomePage() {
  return (
    <div className='min-h-screen flex flex-col items-center justify-center px-4 relative overflow-hidden'>
      {/* Background decorations */}
      <div className='absolute top-[-200px] right-[-200px] w-[500px] h-[500px] bg-primary/10 rounded-full blur-3xl' />
      <div className='absolute bottom-[-200px] left-[-200px] w-[500px] h-[500px] bg-accent/10 rounded-full blur-3xl' />

      <div className='relative z-10 text-center max-w-2xl'>
        {/* Logo */}
        <div className='inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-primary/20 border border-primary/30 mb-8'>
          <Coffee className='w-10 h-10 text-primary' />
        </div>

        <h1 className='text-5xl font-bold mb-4 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent'>LeonorePOS</h1>
        <p className='text-muted text-lg mb-10 leading-relaxed'>
          A modern, elegant point-of-sale system crafted for your cafe.
          <br />
          Manage menus, take orders, and track sales — all in one place.
        </p>

        {/* Feature pills */}
        <div className='flex flex-wrap justify-center gap-3 mb-10'>
          <div className='flex items-center gap-2 px-4 py-2 rounded-full glass text-sm text-muted'>
            <ShoppingBag className='w-4 h-4 text-primary' />
            Quick Orders
          </div>
          <div className='flex items-center gap-2 px-4 py-2 rounded-full glass text-sm text-muted'>
            <BarChart3 className='w-4 h-4 text-accent' />
            Sales Analytics
          </div>
          <div className='flex items-center gap-2 px-4 py-2 rounded-full glass text-sm text-muted'>
            <Zap className='w-4 h-4 text-success' />
            Fast & Simple
          </div>
        </div>

        {/* CTA */}
        <div className='flex gap-4 justify-center'>
          <Link href='/login' className='inline-flex items-center gap-2 px-8 py-3 rounded-xl bg-primary text-secondary font-semibold hover:bg-primary-hover hover:scale-105 active:scale-95'>
            Get Started
            <ArrowRight className='w-4 h-4' />
          </Link>
          <Link href='/register' className='inline-flex items-center gap-2 px-8 py-3 rounded-xl border border-border text-foreground font-semibold hover:bg-surface-light hover:scale-105 active:scale-95'>
            Create Account
          </Link>
        </div>
      </div>
    </div>
  );
}
