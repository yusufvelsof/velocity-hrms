'use client';

import React, { useState, useEffect, ElementType } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { 
  Users, 
  Calendar, 
  Wallet, 
  FileText, 
  LayoutDashboard, 
  LogOut,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Settings,
  LifeBuoy,
  Receipt,
  FolderOpen,
  CheckSquare,
  BarChart3,
  Building,
  ChevronDown
} from 'lucide-react';

interface NavItemProps {
  item: {
    name: string;
    href: string;
    icon: ElementType;
  };
  isCollapsed: boolean;
  pathname: string;
  searchParams: URLSearchParams;
}

const NavItem = ({ item, isCollapsed, pathname, searchParams }: NavItemProps) => {
  const fullPath = item.href;
  const [pathOnly, queryOnly] = fullPath.split('?');
  
  const isRecruitment = pathOnly === '/recruitment';
  const activeView = searchParams.get('view') || 'jobs';
  const itemView = queryOnly?.split('=')[1] || 'jobs';
  
  const reallyActive = isRecruitment 
    ? (pathname === '/recruitment' && activeView === itemView)
    : (pathname === item.href);

  return (
    <Link 
      href={item.href} 
      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative
        ${reallyActive 
          ? 'bg-white text-blue-600 shadow-sm border border-zinc-200/50' 
          : 'text-zinc-500 hover:bg-white hover:text-zinc-900 hover:shadow-sm hover:border-zinc-200/50 transition-all'}`}
    >
      <item.icon size={18} className={`${reallyActive ? 'text-blue-600' : 'text-zinc-400 group-hover:text-zinc-900'} transition-colors`} />
      {!isCollapsed && <span className="text-sm font-medium">{item.name}</span>}
      {isCollapsed && (
        <div className="absolute left-14 invisible group-hover:visible bg-zinc-900 text-white text-[10px] px-2 py-1 rounded-md whitespace-nowrap z-50">
          {item.name}
        </div>
      )}
    </Link>
  );
};

const Sidebar = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [orgName, setOrgName] = useState('Velocity');
  const [expandedSections, setExpandedSections] = useState({
    hr: true,
    ops: true,
    rec: true
  });
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { user, logout } = useAuth();

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await api.get('/settings/');
        if (res.data.organization_name) {
          setOrgName(res.data.organization_name);
        }
      } catch (err) {
        console.error('Error fetching settings:', err);
      }
    };
    fetchSettings();
  }, []);

  const isAdmin = user?.profile?.role === 'ADMIN';

  const velHRItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, show: true },
    { name: 'Employees', href: '/employees', icon: Users, show: user?.profile?.can_view_employees },
    { name: 'Attendance', href: '/attendance', icon: Calendar, show: user?.profile?.can_view_attendance },
    { name: 'Leave', href: '/leave', icon: Calendar, show: user?.profile?.can_view_leave },
    { name: 'Payroll', href: '/payroll', icon: Wallet, show: user?.profile?.can_manage_payroll || isAdmin },
  ];

  const operationsItems = [
    { name: 'Helpdesk', href: '/helpdesk', icon: LifeBuoy, show: user?.profile?.can_view_helpdesk },
    { name: 'Expense', href: '/expense', icon: Receipt, show: user?.profile?.can_view_expense },
    { name: 'Files', href: '/files', icon: FolderOpen, show: user?.profile?.can_view_files },
    { name: 'Tasks', href: '/tasks', icon: CheckSquare, show: user?.profile?.can_view_tasks },
    { name: 'Reports', href: '/reports', icon: BarChart3, show: user?.profile?.can_view_reports },
  ];

  const velRecItems = [
    { name: 'Dashboard', href: '/recruitment/dashboard', icon: LayoutDashboard, show: true },
    { name: 'Job Openings', href: '/recruitment', icon: FileText, show: user?.profile?.can_view_jobs },
    { name: 'Candidates', href: '/recruitment?view=candidates', icon: Users, show: user?.profile?.can_view_candidates },
    { name: 'Interviews', href: '/recruitment/interviews', icon: Calendar, show: user?.profile?.can_schedule_interviews },
    { name: 'Departments', href: '/recruitment/departments', icon: Building, show: user?.profile?.can_view_departments },
  ];

  const toggleSidebar = () => setIsCollapsed(!isCollapsed);
  const toggleMobile = () => setIsMobileOpen(!isMobileOpen);

  return (
    <>
      <aside className={`fixed inset-y-0 left-0 z-40 bg-zinc-200 border-r border-zinc-300 transition-none
        ${isCollapsed ? 'w-20' : 'w-64'} ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>

        {/* Toggle Button */}
        <button 
          onClick={toggleSidebar} 
          className="hidden lg:flex items-center justify-center w-6 h-6 rounded-full border border-zinc-300 bg-white shadow-md text-zinc-500 hover:text-blue-600 absolute -right-3 top-8 -translate-y-1/2 z-50 transition-all hover:scale-110 active:scale-95"
        >
          {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>

        <div className="flex flex-col h-full overflow-hidden">
          {/* Logo Section */}
          <div className={`flex flex-col items-center py-6 border-b border-zinc-300/50 ${isCollapsed ? 'px-2' : 'px-6'}`}>
            {!isCollapsed ? (
              <>
                <Image 
                  src="/v-logo.png" 
                  alt={orgName} 
                  width={100} 
                  height={30} 
                  className="object-contain" 
                  priority 
                />
                <span className="mt-2 text-[10px] font-black text-blue-600 tracking-[0.3em] uppercase">VelHR</span>
              </>
            ) : (
              <div className="w-8 h-8 relative">
                <Image 
                  src="/v-logo.png" 
                  alt={orgName} 
                  fill 
                  className="object-contain" 
                />
              </div>
            )}
          </div>


          <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-8 scrollbar-none">
            <style jsx global>{`
              .scrollbar-none::-webkit-scrollbar {
                display: none;
              }
              .scrollbar-none {
                -ms-overflow-style: none;
                scrollbar-width: none;
              }
            `}</style>
            {/* HRMS Section */}
            <div className="space-y-2">
              {!isCollapsed ? (
                <button 
                  onClick={() => toggleSection('hr')}
                  className="w-full flex items-center justify-between px-3 text-[10px] font-bold text-zinc-400 uppercase tracking-[0.2em] group"
                >
                  <span>HRMS</span>
                  <div className="transition-transform duration-200" style={{ transform: expandedSections.hr ? 'rotate(0deg)' : 'rotate(-90deg)' }}>
                    <ChevronDown size={12} />
                  </div>
                </button>
              ) : (
                <div className="border-t border-zinc-300/50 mx-2 my-4" />
              )}
              <div className={`space-y-1 transition-all duration-300 ease-in-out overflow-hidden ${!isCollapsed && !expandedSections.hr ? 'max-h-0 opacity-0' : 'max-h-[500px] opacity-100'}`}>
                {velHRItems.filter(i => i.show).map((item) => (
                  <NavItem key={item.name} item={item} isCollapsed={isCollapsed} pathname={pathname} searchParams={searchParams} />
                ))}
              </div>
            </div>

            {/* Operations Section */}
            <div className="space-y-2">
              {!isCollapsed ? (
                <button 
                  onClick={() => toggleSection('ops')}
                  className="w-full flex items-center justify-between px-3 text-[10px] font-bold text-zinc-400 uppercase tracking-[0.2em] group"
                >
                  <span>Operations</span>
                  <div className="transition-transform duration-200" style={{ transform: expandedSections.ops ? 'rotate(0deg)' : 'rotate(-90deg)' }}>
                    <ChevronDown size={12} />
                  </div>
                </button>
              ) : (
                <div className="border-t border-zinc-300/50 mx-2 my-4" />
              )}
              <div className={`space-y-1 transition-all duration-300 ease-in-out overflow-hidden ${!isCollapsed && !expandedSections.ops ? 'max-h-0 opacity-0' : 'max-h-[500px] opacity-100'}`}>
                {operationsItems.filter(i => i.show).map((item) => (
                  <NavItem key={item.name} item={item} isCollapsed={isCollapsed} pathname={pathname} searchParams={searchParams} />
                ))}
              </div>
            </div>

            {/* Recruitment Section */}
            <div className="space-y-2">
              {!isCollapsed ? (
                <button 
                  onClick={() => toggleSection('rec')}
                  className="w-full flex items-center justify-between px-3 text-[10px] font-bold text-zinc-400 uppercase tracking-[0.2em] group"
                >
                  <span>Recruitment</span>
                  <div className="transition-transform duration-200" style={{ transform: expandedSections.rec ? 'rotate(0deg)' : 'rotate(-90deg)' }}>
                    <ChevronDown size={12} />
                  </div>
                </button>
              ) : (
                <div className="border-t border-zinc-300/50 mx-2 my-4" />
              )}
              <div className={`space-y-1 transition-all duration-300 ease-in-out overflow-hidden ${!isCollapsed && !expandedSections.rec ? 'max-h-0 opacity-0' : 'max-h-[500px] opacity-100'}`}>
                {velRecItems.filter(i => i.show).map((item) => (
                  <NavItem key={item.name} item={item} isCollapsed={isCollapsed} pathname={pathname} searchParams={searchParams} />
                ))}
              </div>
            </div>

            {isAdmin && (
              <div className="space-y-2 pt-4 border-t border-zinc-200/60">
                {!isCollapsed && <p className="px-3 text-[10px] font-bold text-zinc-400 uppercase tracking-[0.2em]">Settings</p>}
                <div className="space-y-1">
                  <NavItem item={{ name: 'Settings', href: '/settings/velhr', icon: Settings }} isCollapsed={isCollapsed} pathname={pathname} searchParams={searchParams} />
                </div>
              </div>
            )}
          </nav>

          {/* User Section at bottom - Only Sign Out */}
          <div className="p-4 border-t border-zinc-200/60">
            <button 
              onClick={logout} 
              className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-zinc-500 hover:bg-white hover:text-red-600 hover:shadow-sm hover:border-zinc-200/50 transition-all
                ${isCollapsed ? 'justify-center' : ''}`}
            >
              <LogOut size={18} />
              {!isCollapsed && <span className="text-sm font-medium">Sign Out</span>}
            </button>
          </div>
        </div>
      </aside>

      {isMobileOpen && <div className="fixed inset-0 bg-black/5 z-30 lg:hidden" onClick={toggleMobile} />}
    </>
  );
};

export default Sidebar;
