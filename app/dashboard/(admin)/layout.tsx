'use client';

import { useAuthStore } from '@/lib/stores/auth-store';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Spinner } from '@/components/ui/spinner';
import { useState, useEffect } from 'react';

const AdminRouteLayout = ({ children }: { children: React.ReactNode }) => {
  const { role, isLoggedIn } = useAuthStore();

  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const authorized = isLoggedIn && role === 'admin';

  // The first render uses the server snapshot before the persisted session is available.
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (mounted && !authorized) {
      toast.error('You are not authorized to access this page');
      router.replace('/dashboard');
    }
  }, [mounted, authorized, router]);

  if (!mounted || !authorized) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <Spinner className="m-auto size-8 bg-muted" />
      </div>
    );
  }

  return <>{children}</>;
};

export default AdminRouteLayout;
