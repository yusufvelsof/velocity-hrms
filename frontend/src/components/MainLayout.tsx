'use client';

import Sidebar from './Sidebar';
import { useAuth } from '@/context/AuthContext';
import { usePathname } from 'next/navigation';

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const pathname = usePathname();

  // Don't show sidebar on login page
  if (pathname === '/login') {
    return <>{children}</>;
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-white">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      
      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col transition-all duration-300 ease-in-out lg:ml-64 has-[aside.w-20]:lg:ml-20">
        
        {/* Top Header - Unified alignment */}
        <header className="h-16 border-b border-zinc-100 bg-white/80 backdrop-blur-md sticky top-0 z-30 flex items-center px-8">
          <div className="flex-1">
            <span className="text-sm font-medium text-zinc-500 italic">
              Welcome, <span className="text-zinc-900 font-bold not-italic">{user?.first_name || user?.username}!</span>
            </span>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-bold text-zinc-900 leading-none mb-0.5">{user?.first_name} {user?.last_name}</p>
              <p className="text-[10px] text-zinc-500">{user?.email}</p>
            </div>
            <div className="h-9 w-9 rounded-full bg-blue-600 flex items-center justify-center text-[11px] font-bold text-white uppercase shadow-sm border border-blue-500/50">
              {user?.first_name?.[0] || user?.username?.[0]}
            </div>
          </div>
        </header>

        {/* Content Area - Base padding for all pages */}
        <main className="flex-1 px-8">
          {children}
        </main>
      </div>
      
      <style jsx global>{`
        /* Dynamic margin based on sidebar state */
        aside.w-64 ~ div {
          margin-left: 256px !important;
        }
        aside.w-20 ~ div {
          margin-left: 80px !important;
        }
        @media (max-width: 1023px) {
          aside ~ div {
            margin-left: 0 !important;
          }
        }
      `}</style>
    </div>
  );
}
