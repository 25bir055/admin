'use client';
import { useState, useEffect, ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Sidebar from './Sidebar';
import Header from './Header';
import { getAuthToken, removeAuthToken, apiRequest } from '../lib/api';
import { User } from '../lib/types';

interface AdminLayoutProps {
  children: ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  const publicRoutes = ['/login', '/forgot-password', '/reset-password', '/2fa'];
  const isPublicRoute = publicRoutes.some((route) => pathname.startsWith(route));

  useEffect(() => {
    if (isPublicRoute) {
      setLoading(false);
      return;
    }

    const token = getAuthToken();
    if (!token) {
      setLoading(false);
      router.replace('/login');
      return;
    }

    async function fetchMe() {
      try {
        const res = await apiRequest<{ user: User }>('/auth/me');
        setUser(res.user);

        try {
          const notifRes = await apiRequest<{ unreadCount: number }>('/admin/notifications');
          setUnreadCount(notifRes.unreadCount || 0);
        } catch {
          // ignore notification error
        }
      } catch (err) {
        removeAuthToken();
        router.replace('/login');
      } finally {
        setLoading(false);
      }
    }

    fetchMe();
  }, [pathname, isPublicRoute, router]);

  function handleLogout() {
    removeAuthToken();
    router.replace('/login');
  }

  if (isPublicRoute) {
    return <div className="min-h-screen bg-ivory text-charcoal">{children}</div>;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-plum border-t-gold rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-xs font-bold text-plum tracking-wider">LOADING ADMIN PORTAL...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ivory flex">
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed(!collapsed)}
        onLogout={handleLogout}
        unreadCount={unreadCount}
      />

      <div className={`flex-1 flex flex-col transition-all duration-300 ${collapsed ? 'ml-20' : 'ml-64'}`}>
        <Header
          user={user}
          unreadCount={unreadCount}
          onLogout={handleLogout}
          onToggleSidebar={() => setCollapsed(!collapsed)}
        />

        <main className="flex-1 p-6 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
