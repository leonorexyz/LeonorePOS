'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Coffee, Loader2, Eye, EyeOff } from 'lucide-react';
import { signUp } from '@/lib/auth-client';

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      setLoading(false);
      return;
    }

    try {
      const result = await signUp.email({
        name,
        email,
        password,
      });

      if (result.error) {
        setError(result.error.message || 'Registration failed');
      } else {
        router.push('/dashboard');
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='min-h-screen flex items-center justify-center px-4 relative overflow-hidden'>
      {/* Background */}
      <div className='absolute top-[-150px] right-[-150px] w-[400px] h-[400px] bg-accent/8 rounded-full blur-3xl' />
      <div className='absolute bottom-[-150px] left-[-150px] w-[400px] h-[400px] bg-primary/8 rounded-full blur-3xl' />

      <div className='relative z-10 w-full max-w-md'>
        {/* Header */}
        <div className='text-center mb-8'>
          <Link href='/' className='inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/20 border border-primary/30 mb-6 hover:scale-110 active:scale-95'>
            <Coffee className='w-8 h-8 text-primary' />
          </Link>
          <h1 className='text-3xl font-bold mb-2'>Create Account</h1>
          <p className='text-muted'>Get started with LeonorePOS</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className='glass rounded-2xl p-8 space-y-5'>
          {error && <div className='px-4 py-3 rounded-xl bg-danger/10 border border-danger/20 text-danger text-sm'>{error}</div>}

          <div className='space-y-2'>
            <label htmlFor='name' className='text-sm font-medium text-muted'>
              Full Name
            </label>
            <input
              id='name'
              type='text'
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder='John Doe'
              required
              className='w-full px-4 py-3 rounded-xl bg-surface border border-border text-foreground placeholder-muted/50 focus:border-primary'
            />
          </div>

          <div className='space-y-2'>
            <label htmlFor='email' className='text-sm font-medium text-muted'>
              Email
            </label>
            <input
              id='email'
              type='email'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder='you@example.com'
              required
              className='w-full px-4 py-3 rounded-xl bg-surface border border-border text-foreground placeholder-muted/50 focus:border-primary'
            />
          </div>

          <div className='space-y-2'>
            <label htmlFor='password' className='text-sm font-medium text-muted'>
              Password
            </label>
            <div className='relative'>
              <input
                id='password'
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder='Min. 8 characters'
                required
                className='w-full px-4 py-3 rounded-xl bg-surface border border-border text-foreground placeholder-muted/50 focus:border-primary pr-12'
              />
              <button type='button' onClick={() => setShowPassword(!showPassword)} className='absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-foreground'>
                {showPassword ? <EyeOff className='w-5 h-5' /> : <Eye className='w-5 h-5' />}
              </button>
            </div>
          </div>

          <button
            type='submit'
            disabled={loading}
            className='w-full py-3 rounded-xl bg-primary text-secondary font-semibold hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98]'>
            {loading ? (
              <>
                <Loader2 className='w-5 h-5 animate-spin' />
                Creating account...
              </>
            ) : (
              'Create Account'
            )}
          </button>

          <p className='text-center text-sm text-muted'>
            Already have an account?{' '}
            <Link href='/login' className='text-primary hover:text-primary-hover font-medium'>
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
