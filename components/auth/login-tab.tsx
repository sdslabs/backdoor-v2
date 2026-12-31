'use client';
import { GoogleLogin } from './google-login';

import { useActionState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { AuthInput } from '@/components/ui/auth-input';
import { loginAction } from '@/lib/api/auth/login';
import { toast } from 'sonner';
import { redirect } from 'next/navigation';
import { useAuthStore } from '@/lib/stores/auth-store';
import { Spinner } from '@/components/ui/spinner';

export default function LoginTab() {
  const [loginState, action, isPending] = useActionState(loginAction, null);
  const { setIsLoggedIn, setRole } = useAuthStore();

  useEffect(() => {
    if (loginState?.success) {
      toast.success('Login successful!');
      setIsLoggedIn(true);
      setRole(loginState.role);
      const target = new URLSearchParams(location.search).get('continue');
      redirect(
        target &&
          [
            '/dashboard/challenge',
            '/dashboard/instances',
            '/dashboard/profile',
            '/dashboard/leaderboard',
            '/profile',
          ].includes(target)
          ? target
          : '/dashboard'
      );
    }
  }, [loginState, setIsLoggedIn, setRole]);

  return (
    <>
      <GoogleLogin>
        <form action={action} className="space-y-4 w-full">
          <AuthInput
            name="username"
            label="Username"
            error={loginState?.errors?.username}
            required
          />
          <AuthInput
            name="password"
            autoComplete="current-password"
            label="Password"
            type="password"
            error={loginState?.errors?.password}
            required
          />
          {loginState?.errors?.general && (
            <p role="alert" className="text-sm text-destructive">
              {loginState?.errors?.general}
            </p>
          )}
          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? 'Working…' : 'Login'}
          </Button>
        </form>
      </GoogleLogin>
    </>
  );
}
