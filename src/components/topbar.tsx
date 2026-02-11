'use client';

import { useRouter } from 'next/navigation';
import { LogOut, User } from 'lucide-react';
import { useSession, signOut } from '@/lib/auth-client';

export function Topbar() {
  const router = useRouter();
  const { data: session } = useSession();

  const handleSignOut = async () => {
    await signOut();
    router.push('/login');
  };

  return (
    <header className='h-16 border-b border-border bg-surface/80 backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-30'>
      <div>
        <h2 className='text-lg font-semibold'>Welcome back{session?.user?.name ? `, ${session.user.name}` : ''}</h2>
      </div>

      <div className='flex items-center gap-3'>
        {/* User info */}
        <div className='flex items-center gap-2 px-3 py-2 rounded-xl bg-surface-light border border-border'>
          <div className='w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center'>
            <User className='w-4 h-4 text-primary' />
          </div>
          <div className='hidden sm:block'>
            <p className='text-sm font-medium leading-tight'>{session?.user?.name || 'User'}</p>
            <p className='text-xs text-muted leading-tight'>{session?.user?.email || ''}</p>
          </div>
        </div>

        {/* Logout */}
        <button onClick={handleSignOut} className='flex items-center gap-2 px-3 py-2 rounded-xl text-muted hover:text-danger hover:bg-danger/10 border border-transparent hover:border-danger/20' title='Sign Out'>
          <LogOut className='w-4 h-4' />
          <span className='hidden sm:inline text-sm'>Sign Out</span>
        </button>
      </div>
    </header>
  );
}
